import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { captureFromBatchGet, type CaptureDateStats, type CaptureMismatchLocation, sharedSheetCaptureRanges, sharedSheetPlateLinkRanges, supplierEnteredFromErp5, withSupplements, SHEETS_GRID_META_FIELDS, SHEETS_PLATE_LINK_FIELDS,
  type SheetsBatchGet, type SheetsGridMeta, type SheetsPlateLinkGrid } from '../adapters/shared-sheet-capture.js';
import type { SupplierEnteredRecord, SheetCorrection } from '../adapters/shared-sheet-source.js';
import { readSheetsBatchGet, readSheetsGridFields, readSheetsMetadata } from '../infra/shared-sheet-capture-reader.js';
import { assertCurrentSharedSheetSource, buildSharedSheetBatch, sharedSheetCaptureDigest } from '../adapters/shared-sheet-source.js';
import { captureVehicleMasterSnapshotReadOnly } from './data-access-runtime.js';
import { writePrivateArtifact } from './ingest-shared-sheet-canonical.js';

/** Existing read-only transport, shared by the CLI and the source-engine adapter. */
export async function captureSharedSheetReadOnly(id: string, stats: CaptureDateStats = { datesFromSerial: 0 }) {
  const ranges = sharedSheetCaptureRanges();
  // 날짜 칸은 표시 형식이 연도를 숨길 수 있어(입고일자 mm-dd) 실제 값도 읽는다 — 원문 기록에서 연도를 잃지 않는다.
  // 실제 값 → 표시값 → 실제 값 순서로 읽고 앞뒤 실제 값이 같아야 쓴다(그 사이 누가 고쳤으면 멈춤). 사람이 고치는 중이거나
  // 시트 읽기가 일시로 실패하면(시간 초과·429·5xx) 30초 뒤 다시 읽되 세 번까지만, 그래도 안 되면 멈춘다
  // (쓰기 전이라 프리패스 데이터에는 아무것도 쓰이지 않는다).
  const retryable = /^(SHARED_SHEET_CAPTURE_CHANGED_DURING_READ|SHARED_SHEET_CAPTURE_SERIALS_MISMATCH|SHARED_SHEET_READ_UNKNOWN|SHARED_SHEET_GWS_TIMEOUT|SHARED_SHEET_GWS_EXIT_[0-9]+|SHARED_SHEET_RESPONSE_INVALID|SHARED_SHEET_HTTP_(429|500|502|503|504))$/;
  for (let attempt = 1; ; attempt++) {
    try {
      const readTime = new Date().toISOString();
      const meta = await readSheetsMetadata(id, SHEETS_GRID_META_FIELDS) as SheetsGridMeta;
      const before = await readSheetsBatchGet(id, ranges, {}, 'SERIAL') as SheetsBatchGet;
      const shown = await readSheetsBatchGet(id, ranges) as SheetsBatchGet;
      // 차량번호 칸 링크(사진 폴더): 앞뒤 실제 값 읽기 사이에서 한 번(차량번호 열만·최소 필드). 실패해도 수집은 계속한다(링크 없이) — 사진은 보조 정보다.
      const links = await Promise.resolve().then(() => readSheetsGridFields(id, sharedSheetPlateLinkRanges(), SHEETS_PLATE_LINK_FIELDS))
        .then(x => x as SheetsPlateLinkGrid, () => null);
      const after = await readSheetsBatchGet(id, ranges, {}, 'SERIAL') as SheetsBatchGet;
      stats.datesFromSerial = 0; delete stats.plateLinks; delete stats.plateLinksDropped; delete stats.plateLinksUnavailable;
      if (links === null) stats.plateLinksUnavailable = true;
      return captureFromBatchGet(id, shown, meta, readTime, before, after, stats, links ?? { spreadsheetId: id });
    } catch (e) {
      // 원인 칸 위치(탭·줄·열 머리글·종류, 시트 값 없음)를 표준 오류로 남긴다 — 표준 출력(개수만)·에러 코드 문자열·재시도 규칙은 그대로.
      const where = (e as { location?: { kind?: string; tab?: string; row?: number; column?: string } } | null)?.location;
      if (where) console.error(`SHARED_SHEET_CAPTURE_SERIALS_MISMATCH_AT kind=${where.kind ?? '-'} tab=${where.tab ?? '-'} row=${where.row ?? '-'} column=${where.column ?? '-'} attempt=${attempt}`);
      if (attempt >= 3 || !(e instanceof Error) || !retryable.test(e.message)) throw e;
      await new Promise(r => setTimeout(r, 30_000));
    }
  }
}

/** Capture the 15-tab shared input sheet into a private capture v1 file. stdout carries counts only (no plates/fees). */
export async function main(args = process.argv.slice(2)) {
  const get = (k: string) => { const i = args.indexOf(k); const v = i >= 0 ? args[i + 1] : undefined; return v && !v.startsWith('--') ? v : undefined; };
  const known = new Set(['--spreadsheet', '--out', '--from-batchget', '--from-batchget-serials', '--from-batchget-serials-after', '--grid-meta', '--read-time', '--erp5-capture', '--supplement', '--plate-links', '--diagnose-mismatch']);
  for (let i = 0; i < args.length; i += 2) if (!known.has(args[i]!) || !get(args[i]!)) throw new Error('INVALID_ARGUMENT');
  const id = get('--spreadsheet'), out = get('--out');
  // 읽기 전용 진단(--diagnose-mismatch 1): 시트를 읽기만 하고 «보이는 값/실제 값» 불일치 칸을 전부 모아 탭·줄·열 머리글·종류로 출력한다.
  // 파일·프리패스 데이터·시트에 쓰지 않고 잠금도 잡지 않는다(--out 불필요). 시트 값은 출력하지 않는다.
  if (get('--diagnose-mismatch') === '1') {
    if (!id || args.some(a => a === '--out' || a === '--from-batchget')) throw new Error('DIAGNOSE_MISMATCH_READS_ONLY_ONLINE');
    const found: CaptureMismatchLocation[] = [];
    // 칸 불일치를 다 모은 뒤에도 캡처 구조 검증(머리글·탭 수·줄 수 등)이 따로 걸릴 수 있다 — 실제 운영 읽기는 칸 불일치에서 먼저 멈춰 이 단계에 닿지 않았다.
    // 그래서 구조 검증이 던진 오류도 잡아, 어느 탭·어느 검증 항목인지(시트 값 없이)를 같이 출력한다.
    let structure: unknown = null, failure: string | null = null;
    try { await captureSharedSheetReadOnly(id, { datesFromSerial: 0, mismatches: found }); }
    catch (e) {
      failure = e instanceof Error && /^[A-Z][A-Z0-9_]{2,63}$/.test(e.message) ? e.message : 'UNKNOWN';
      structure = (e as { structure?: unknown }).structure ?? null;
      process.exitCode = 1;
    }
    const byKind: Record<string, number> = {};
    for (const m of found) byKind[m.kind] = (byKind[m.kind] ?? 0) + 1;
    console.log(JSON.stringify({ schema: 'freepass-data.shared-sheet-capture-mismatch-diagnosis/v1', mismatchCount: found.length, capped: found.length >= 500, byKind, failure, structure,
      cells: found.map(m => ({ kind: m.kind, tab: m.tab ?? null, row: m.row ?? null, column: m.column ?? null })) }));
    return;
  }
  if (!id || !out) throw new Error('SPREADSHEET_AND_OUT_REQUIRED');
  const local = get('--from-batchget');
  if (local && (!get('--read-time') || !get('--grid-meta'))) throw new Error('READ_TIME_AND_GRID_META_REQUIRED_FOR_LOCAL_BATCHGET');
  if (local && (!get('--from-batchget-serials') || !get('--from-batchget-serials-after'))) throw new Error('SHARED_SHEET_CAPTURE_SERIALS_REQUIRED');
  const json = async (k: string) => (get(k) ? JSON.parse(await readFile(get(k)!, 'utf8')) : undefined);
  const stats: CaptureDateStats = { datesFromSerial: 0 };
  const capture = local
    ? captureFromBatchGet(id, await json('--from-batchget'), await json('--grid-meta'), get('--read-time')!,
      await json('--from-batchget-serials'), await json('--from-batchget-serials-after'), stats, await json('--plate-links'))
    : await captureSharedSheetReadOnly(id, stats);
  // Layer ②: products.원문 from an existing ERP5 capture, plus a reviewed supplement (sheet backup rows · correction history).
  const erp5 = get('--erp5-capture'), supplementPath = get('--supplement');
  const supplement = supplementPath ? JSON.parse(await readFile(supplementPath, 'utf8')) as { supplierEntered?: SupplierEnteredRecord[]; corrections?: SheetCorrection[] } : {};
  const fromErp5 = erp5 ? supplierEnteredFromErp5(JSON.parse(await readFile(erp5, 'utf8'))) : [];
  const covered = new Set(fromErp5.map(x => `${x.supplierCode}|${x.plate}`));
  const sealed = erp5 || supplementPath ? withSupplements(capture,
    [...fromErp5, ...(supplement.supplierEntered ?? []).filter(x => !covered.has(`${x.supplierCode}|${x.plate}`))], supplement.corrections ?? []) : capture;
  // Offline captures must never quietly reach live Firestore. They remain master-HOLD until supplied by the existing gateway.
  if (!local) {
    sealed.vehicleMasterSnapshot = await captureVehicleMasterSnapshotReadOnly();
    sealed.digest = sharedSheetCaptureDigest(sealed);
  }
  const batch = buildSharedSheetBatch(sealed);
  await writePrivateArtifact(out, sealed);
  console.log(JSON.stringify({ schema: sealed.schema, tabs: sealed.tabs.length, records: batch.records.length,
    supplierEntered: sealed.supplierEntered?.length ?? 0, corrections: sealed.corrections?.length ?? 0,
    datesFromSerial: stats.datesFromSerial, plateLinks: sealed.plateLinks?.length ?? 0,
    ...(stats.plateLinksDropped ? { plateLinksDropped: stats.plateLinksDropped } : {}), ...(stats.plateLinksUnavailable ? { plateLinksUnavailable: true } : {}),
    readTime: sealed.readTime, digest: sealed.digest }, null, 2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  Promise.resolve().then(() => {
    // The explicit local evidence importer does not contact legacy supplier sheets.
    if (!process.argv.includes('--from-batchget')) {
      const position = process.argv.indexOf('--spreadsheet');
      assertCurrentSharedSheetSource(position < 0 ? undefined : process.argv[position + 1]);
    }
    return main();
  }).catch(e => { console.error(`SHARED_SHEET_CAPTURE_HOLD ${e instanceof Error && /^[A-Z0-9_]+$/.test(e.message) ? e.message : ''}`.trim()); process.exitCode = 1; });
}
