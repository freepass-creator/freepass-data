import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm, readFile, readdir, writeFile, utimes } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { planSourceCycle, applySourceCycle, deepEqual, emptyCycleState,
  type CycleProduct, type CycleCommands, type CycleControl, type CycleEvidence, type CycleConfig } from '../src/application/source-cycle.js';
import { sourceCyclePlugin, sharedSheetCyclePlugin, iancarCyclePlugin, AICA_SCOPES, type CycleCapture, type CycleSourceKind } from '../src/adapters/source-cycle-plugins.js';
import { sharedSheetChannels, sharedSheetHeaders, type SharedSheetCapture, type SheetCell } from '../src/adapters/shared-sheet-source.js';
import { IancarOneApiError, type IancarOneListCapture } from '../src/adapters/iancar-one-api.js';
import { fileCycleControl, sourceRunCycleHeartbeat, STALE_LOCK_MS } from '../src/adapters/source-cycle-control.js';
import { runSourceCycle, sourceCycleCli } from '../src/jobs/source-cycle.js';
import { stableDigest } from '../src/shared/stable-digest.js';
import { validateSourceRecord, sourceSaleAvailable, salePriceMap, compactRaw, type SourceProductRecord } from '../src/domain/source-engine.js';
import type { SourceClockDiagnostic } from '../src/ports/source-cycle.js';
import { nativeCycleFields, firestoreCycleCommands, encodeFields, decodeFields } from '../src/infra/source-cycle-firestore.js';
import type { SourceIngestionStore } from '../src/ports/source-store.js';

const time = '2026-10-12T00:00:00.000Z', now = Date.parse(time);
const config: CycleConfig = { sourceId: 'SYNTHETIC', family: 'OTHER', maxDowngradeRatio: 0.5 };
const record = (uid: string, status = '게시'): SourceProductRecord => ({ sourceId: config.sourceId, uid, plate: null,
  vehicleText: '합성 차종', status: { raw: status, saleAvailable: true }, observedAt: time, raw: { price: { a: 1, b: 2 } }, vehicleHold: [],
  terms: [{ months: 12, monthlyRent: { state: 'KNOWN', value: 100 }, deposit: { state: 'ZERO', value: 0 }, mileage: '20000km', raw: {} }] });
const product = (uid: string, listable = true): CycleProduct => ({ record: record(uid), listable, locked_by_contract: false,
  publication_withdrawal: null, publication_withdrawal_prior: null });
const evidence = (records: SourceProductRecord[], complete = true): CycleEvidence => ({ records, complete, observedAt: time, heldCount: 0 });

describe('supplier-scoped catalog reads retain fresh enrollment collision checks', () => {
  const base = 'projects/synthetic-test/databases/(default)/documents';
  const doc = (uid: string, fields: Record<string, unknown>) => ({ name: `${base}/products/${uid}`, updateTime: time, fields: encodeFields(fields) });
  const own = (uid: string) => doc(uid, nativeCycleFields(product(uid)));
  function reader(scoped: boolean, docs: ReturnType<typeof doc>[], transform?: (rows: unknown[], batch: boolean) => unknown[]) {
    const calls: { kind: string; docs: number; body: any }[] = [];
    const fetcher = (async (input, init) => {
      const url = new URL(String(input)), body = init?.body ? JSON.parse(String(init.body)) : null;
      if (url.pathname.endsWith(':runQuery')) {
        expect(body.structuredQuery.where.fieldFilter).toEqual({ field: { fieldPath: 'provider_company_code' }, op: 'EQUAL', value: { stringValue: config.sourceId } });
        expect(body.structuredQuery.select.fields).toContainEqual({ fieldPath: 'source_cycle_record' });
        const selected = docs.filter(d => decodeFields(d.fields).provider_company_code === config.sourceId);
        const rows = selected.length ? selected.map(document => ({ document, readTime: time })) : [{ readTime: time }];
        calls.push({ kind: 'query', docs: selected.length, body });
        return Response.json(transform ? transform(rows, false) : rows);
      }
      if (url.pathname.endsWith(':batchGet')) {
        expect(body.mask.fieldPaths).toEqual(['provider_company_code']);
        const rows = body.documents.map((name: string) => { const found = docs.find(d => d.name === name); return found ? { found } : { missing: name }; });
        calls.push({ kind: 'batch', docs: rows.length, body });
        return Response.json(transform ? transform(rows, true) : rows);
      }
      if (url.pathname.endsWith('/products')) { calls.push({ kind: 'scan', docs: docs.length, body }); return Response.json({ documents: docs }); }
      throw new Error('UNEXPECTED_TEST_REQUEST');
    }) as typeof fetch;
    return { calls, commands: firestoreCycleCommands({ env: { FIREBASE_PROJECT_ID: 'synthetic-test' }, directory: 'unused-test-backup', token: async () => 'synthetic', fetcher, scopedProductReads: scoped }) };
  }
  it('reads own full set and only missing incoming IDs; same plan, absent downgrades and foreign/null-owner holds', async () => {
    const docs = [own('existing'), own('absent'), doc('collision', { provider_company_code: 'OTHER' }), doc('unowned', {})];
    for (let i = 0; i < 100; i++) docs.push(doc(`unrelated-${i}`, { provider_company_code: 'OTHER', photo_cache: { large: 'x'.repeat(1000) } }));
    const records = ['existing', 'new', 'collision', 'unowned'].map(uid => record(uid));
    const legacy = reader(false, docs), scoped = reader(true, docs);
    const all = await legacy.commands.list(config.sourceId);
    const bounded = await scoped.commands.list(config.sourceId, records.map(r => r.uid));
    expect(planSourceCycle(config, evidence(records), bounded, now)).toEqual(planSourceCycle(config, evidence(records), all, now));
    expect(bounded.products.map(p => p.record.uid)).toEqual(['existing', 'absent']);
    expect(bounded.foreignUids).toEqual(['collision', 'unowned']);
    expect(scoped.calls.map(c => c.kind)).toEqual(['query', 'batch']);
    expect(scoped.calls.reduce((n, c) => n + c.docs, 0)).toBe(5);
    expect(legacy.calls[0]!.docs).toBe(104);
    expect(scoped.commands.readMetrics()).toMatchObject({ fullListRequests: 0, supplierQueries: 1, candidateBatches: 1, documents: 4, missing: 1 });
    expect(legacy.commands.readMetrics()).toMatchObject({ fullListRequests: 1, documents: 104 });
    expect(scoped.commands.readMetrics().jsonBytes).toBeLessThan(legacy.commands.readMetrics().jsonBytes);
    await scoped.commands.list(config.sourceId, []);
    expect(scoped.calls.filter(c => c.kind === 'query')).toHaveLength(2); // no stale cross-call cache
  });
  it.each(['missing-result', 'duplicate-result', 'error-result', 'new-own'])('fails closed on incomplete/conflicting candidate read: %s', async mode => {
    const docs = [own('existing'), doc('collision', { provider_company_code: 'OTHER' })];
    const scoped = reader(true, docs, (rows, batch) => !batch ? rows : mode === 'missing-result' ? [] : mode === 'duplicate-result' ? [...rows, ...rows]
      : mode === 'error-result' ? [{ error: { code: 503 } }] : [{ found: own('collision') }]);
    await expect(scoped.commands.list(config.sourceId, ['collision'])).rejects.toThrow('CATALOG_INCOMPLETE');
  });
  it('accepts confirmed empty supplier query, but rejects query errors', async () => {
    expect((await reader(true, []).commands.list(config.sourceId, [])).products).toEqual([]);
    await expect(reader(true, [], () => [{ error: { code: 503 } }]).commands.list(config.sourceId, [])).rejects.toThrow('CATALOG_INCOMPLETE');
  });
});
function memory(initial: CycleProduct[] = []) {
  const data = new Map(initial.map(p => [p.record.uid, structuredClone(p)]));
  const backups = new Map<string, CycleProduct | null>();
  const order: string[] = [];
  const commands: CycleCommands = {
    async list() { return { complete: true, products: structuredClone([...data.values()]) }; },
    async read(_source, uid) { return structuredClone(data.get(uid) ?? null); },
    async backup(key, value) { order.push('backup'); backups.set(key, structuredClone(value)); },
    async readBackup(key) { if (!backups.has(key)) throw Error('BACKUP_MISSING'); return structuredClone(backups.get(key)!); },
    async compareAndApply(digest, after) {
      if (stableDigest(data.get(after.record.uid) ?? null) !== digest) throw Error('CAS_CONFLICT');
      order.push('write'); data.set(after.record.uid, structuredClone(after));
    },
  };
  return { commands, data, backups, order };
}
function control() {
  let state = emptyCycleState(), busy = false;
  const alerts: string[] = [];
  const ctrl: CycleControl = {
    async acquire() { if (busy) return null; busy = true; return async () => { busy = false; }; },
    async load() { return structuredClone(state); }, async save(_id, s) { state = structuredClone(s); },
    heartbeat: vi.fn(async () => {}), async alert(_id, reason) { alerts.push(reason); },
  };
  return { ctrl, alerts };
}
function capture(rows: SourceProductRecord[], scopes = ['inventory']): CycleCapture {
  return { observedAt: time, complete: true, completedScopes: scopes, visibilityComplete: true, heldCount: 0,
    rows: rows.map(r => ({ scope: scopes[0]!, record: r })) };
}
const plugin = (read: () => Promise<CycleCapture>, kind: CycleSourceKind = 'IRON') => sourceCyclePlugin(
  { sourceId: config.sourceId, kind, scopes: kind === 'AICA' ? [...AICA_SCOPES] : ['inventory'], maxDowngradeRatio: 0.5 }, read, () => time);

describe('IANCAR clock diagnostics use the existing state/heartbeat path only', () => {
  const diagnostic: SourceClockDiagnostic = { kind: 'IANCAR_DETAIL_CLOCK', stage: 'DRIFT_LIMIT', listSyncedAt: time,
    checkedAt: time, listedVehicles: 10, rereadVehicles: 10, cachedVehicles: 0, heldVehicles: 3, clockHeldVehicles: 3,
    driftLimit: 2, reasonEnvelopeCounts: { INVALID_SYNC: 0, NOT_FRESH_FLAG: 0, EXPIRED: 0, FUTURE: 0, BEHIND_LIST: 6 }, examples: [] };

  it('a timing HOLD preserves the last complete read and failure count, emits diagnostics, and never reaches RAW or product writes', async () => {
    const { ctrl } = control(), m = memory();
    const previousComplete = '2026-10-11T23:50:00.000Z';
    await ctrl.save('RP031', { ...emptyCycleState(), failures: 2, lastCompleteAt: previousComplete, lastSyncedAt: previousComplete });
    const list = vi.spyOn(m.commands, 'list'), storeRaw = vi.fn(async () => ({ stored: 0, absentMarked: 0 }));
    m.commands.storeRaw = storeRaw;
    const p = iancarCyclePlugin(0.5, async () => {
      throw new IancarOneApiError('IANCAR_ONE_DETAIL_SOURCE_DRIFT', undefined, undefined, undefined, diagnostic);
    }, () => time);
    const result = await runSourceCycle(p, m.commands, ctrl, { now: () => now });
    expect(result).toMatchObject({ status: 'HOLD', writes: 0 });
    expect(await ctrl.load('RP031')).toMatchObject({ error: 'IANCAR_ONE_DETAIL_SOURCE_DRIFT', failures: 2, stopped: false,
      lastCompleteAt: previousComplete, lastSyncedAt: previousComplete, lastReadClockDiagnostic: diagnostic });
    expect(ctrl.heartbeat).toHaveBeenCalledWith('RP031', expect.objectContaining({ lastReadClockDiagnostic: diagnostic }), null);
    expect(list).not.toHaveBeenCalled();
    expect(storeRaw).not.toHaveBeenCalled();
    expect(m.order).toEqual([]);
    const nextTime = new Date(now + 60_000).toISOString();
    p.read = async () => ({ raw: { ...capture([], ['ONE_FULL_FACTS']), observedAt: nextTime },
      complete: true, attemptedAt: nextTime, observedAt: nextTime, error: null });
    await runSourceCycle(p, m.commands, ctrl, { now: () => now + 60_000 });
    expect(await ctrl.load('RP031')).toMatchObject({ lastReadClockDiagnostic: diagnostic, error: null,
      lastCompleteAt: nextTime, failures: 0 });
    expect((await ctrl.load('RP031')).lastReadClockDiagnostic!.checkedAt).toBe(time);
  });

  it('an arbitrary error cannot inject a raw body into diagnostic state', async () => {
    const p = iancarCyclePlugin(0.5, async () => {
      throw Object.assign(new Error('IANCAR_ONE_DETAIL_SOURCE_DRIFT'), { clockDiagnostic: { raw: 'DO_NOT_LOG' } });
    }, () => time);
    const read = await p.read();
    expect(read.detail).toBe('IANCAR_ONE_DETAIL_SOURCE_DRIFT');
    expect(read.clockDiagnostic).toBeUndefined();
  });
});
async function apply(commands: CycleCommands, plan: ReturnType<typeof planSourceCycle>) {
  return applySourceCycle(commands, plan.plan, { apply: true, digest: plan.digest, approval: plan.digest, now });
}

describe('source cycle planning/application', () => {
  it('source 3/catalog 5: two withdrawals, one source-built enrollment, conditions update and idempotent replay', async () => {
    const m = memory(['a', 'b', 'absent1', 'absent2'].map(id => product(id)).concat(product('historical', false)));
    const rows = [record('a'), record('b'), record('new')]; rows[0]!.terms[0]!.monthlyRent = { state: 'KNOWN', value: 200 };
    rows[2]!.vehicleHold = ['VEHICLE_MASTER_REVIEW_REQUIRED'];
    const build = () => planSourceCycle(config, evidence(rows), { products: [...m.data.values()], complete: true }, now);
    const built = build();
    expect(built.plan.entries.map(e => e.kind).sort()).toEqual(['DOWNGRADE', 'DOWNGRADE', 'ENROLL', 'UPDATE']);
    expect((await applySourceCycle(m.commands, built.plan, { now })).writes).toBe(0);
    expect(m.order).toEqual([]);
    expect(await apply(m.commands, built)).toMatchObject({ status: 'APPLIED', writes: 4, verified: 4 });
    expect(m.order.slice(0, 4)).toEqual(['backup', 'backup', 'backup', 'backup']);
    expect(m.data.size).toBe(6);
    expect(m.data.get('new')!.record.vehicleHold).toHaveLength(1);
    expect(m.data.get('absent1')).toMatchObject({ listable: false, publication_withdrawal: { reason: 'SOURCE_ABSENT', deleteAuthorized: false }, publication_withdrawal_prior: { listable: true } });
    expect(m.data.get('absent1')!.record.raw).toEqual(compactRaw(product('absent1').record.raw));   // 하향 문서도 압축 레코드 형태로 남는다(raw 는 digest)
    expect(build().plan.entries).toEqual([]);
    rows.forEach(r => { r.observedAt = new Date(now + 1000).toISOString(); });
    expect(planSourceCycle(config, { ...evidence(rows), observedAt: rows[0]!.observedAt }, { complete: true, products: [...m.data.values()] }, now + 1000).plan.entries).toEqual([]);
  });
  it('partial read and row identity HOLD never infer absence', () => {
    const snapshot = { products: [product('missing')], complete: true };
    expect(planSourceCycle(config, evidence([], false), snapshot, now).plan.entries).toHaveLength(0);
    expect(planSourceCycle(config, { ...evidence([]), heldCount: 1 }, snapshot, now).plan.entries).toHaveLength(0);
    expect(planSourceCycle(config, evidence([record('x'), record('x')]), snapshot, now).plan.entries).toHaveLength(0);
  });
  it('an unconfirmed price row never withdraws a previously verified sellable car', () => {
    const prior=product('a');const observed=record('a');
    observed.terms.push({...structuredClone(observed.terms[0]!),months:72,monthlyRent:{state:'UNKNOWN',value:null}});
    const result=planSourceCycle(config,evidence([observed]),{products:[prior],complete:true},now);
    expect(result.plan.entries).toHaveLength(0);
    expect(result.heldReasons.TERMS_HOLD).toBe(1);
    const sold=structuredClone(observed);sold.status.saleAvailable=false;
    expect(planSourceCycle(config,evidence([sold]),{products:[prior],complete:true},now).plan.entries[0]!.kind).toBe('DOWNGRADE');
  });
  it('a price-less car A (identified) does not stop the absence downgrade of car B; an unidentified hold still does', () => {
    const a = record('a'); a.terms[0]!.monthlyRent = { state: 'UNKNOWN', value: null };
    const snapshot = { products: [product('a'), product('b')], complete: true };
    // A 는 읽혔지만 가격이 비어 값 보류(TERMS_HOLD)로 세어졌다: 보류 1건 모두 값 계열 → B 는 부재로 하향, A 는 그대로(읽힌 차)
    const plan = planSourceCycle(config, { ...evidence([a]), heldCount: 1, benignHeldCount: 1 }, snapshot, now).plan;
    const absent = plan.entries.filter(e => e.kind === 'DOWNGRADE' && e.after.publication_withdrawal?.reason === 'SOURCE_ABSENT');
    expect(absent.map(e => e.after.record.uid)).toEqual(['b']);   // A 는 가격이 비어 검증 보류로 내려가는 별개 경로(SOURCE_VALIDATION_HOLD)
    expect(plan.warnings).not.toContain('ABSENCE_DOWNGRADE_SKIPPED');
    // 번호 불명 보류(UID_REQUIRED 계열)가 하나 더 있으면 부재 판정을 하지 않는다
    const unsafe = planSourceCycle(config, { ...evidence([a]), heldCount: 2, benignHeldCount: 1 }, snapshot, now).plan;
    expect(unsafe.entries.filter(e => e.after.publication_withdrawal?.reason === 'SOURCE_ABSENT')).toHaveLength(0);
    expect(unsafe.warnings).toContain('ABSENCE_DOWNGRADE_SKIPPED');
  });
  it('enrolls a sellable new car whose price is missing as a non-exposed document (대수 우선), and later exposes it when the price arrives', () => {
    const noPrice = record('n1'); noPrice.terms[0]!.monthlyRent = { state: 'UNKNOWN', value: null };
    const first = planSourceCycle(config, evidence([noPrice]), { products: [], complete: true }, now).plan;
    expect(first.entries.map(e => e.kind)).toEqual(['ENROLL']);
    expect(first.entries[0]!.after).toMatchObject({ listable: false, publication_withdrawal: { reason: 'INFO_INCOMPLETE', deleteAuthorized: false } });
    expect(first.warnings).toContain('ENROLLED_INFO_INCOMPLETE:1');
    expect(first.sourceCount).toBe(1);
    // 가격이 채워지면 같은 문서가 노출로 승격(REEXPOSE)
    const stored = first.entries[0]!.after;
    const later = planSourceCycle(config, evidence([record('n1')]), { products: [stored], complete: true }, now).plan;
    expect(later.entries.map(e => e.kind)).toEqual(['REEXPOSE']);
    // «1차 무조건 갖고 온다»(대표 10-14): 판매 불가·상태 불명 새 차도 식별자만 있으면 편입하되 노출하지 않는다(사유로 구분)
    const stopped = record('n2'); stopped.status.saleAvailable = false; stopped.terms[0]!.monthlyRent = { state: 'UNKNOWN', value: null };
    const stoppedPlan = planSourceCycle(config, evidence([stopped]), { products: [], complete: true }, now).plan;
    expect(stoppedPlan.entries.map(e => [e.kind, e.after.listable, e.after.publication_withdrawal?.reason])).toEqual([['ENROLL', false, 'SOURCE_NOT_SELLABLE']]);
    expect(stoppedPlan.warnings).toContain('ENROLLED_NOT_SELLABLE:1');
    expect(stoppedPlan.sourceCount).toBe(0);                       // 판매 가능 대수에는 세지 않는다
    const unknownStatus = record('n3', ''); unknownStatus.status.saleAvailable = null;
    const unknownPlan = planSourceCycle(config, evidence([unknownStatus]), { products: [], complete: true }, now).plan;
    expect(unknownPlan.entries.map(e => [e.kind, e.after.listable, e.after.publication_withdrawal?.reason])).toEqual([['ENROLL', false, 'INFO_INCOMPLETE']]);
    // 이미 문서가 있는 차의 상태 불명은 기존 노출을 바꾸지 않고 보류한다
    const existing = planSourceCycle(config, evidence([unknownStatus]), { products: [product('n3')], complete: true }, now).plan;
    expect(existing.entries).toHaveLength(0);
  });
  it('caps new enrollments per cycle at max(100, 50% of existing exposed documents) and carries the rest over', () => {
    const rows = Array.from({ length: 5 }, (_, i) => record(`c${i}`));
    const capped = planSourceCycle({ ...config, maxEnrollPerCycle: 3 }, evidence(rows), { products: [], complete: true }, now).plan;
    expect(capped.entries).toHaveLength(3);
    expect(capped.warnings.some(w => w.startsWith('ENROLL_CAP_DEFERRED:2'))).toBe(true);
    // 설정은 상한을 줄이기만 한다: minEnrollPerCycle 이 아무리 커도 확정 상한(여기서는 100) 위로 올리지 못한다
    const many130 = Array.from({ length: 130 }, (_, i) => record(`z${i}`));
    expect(planSourceCycle({ ...config, minEnrollPerCycle: 1000 }, evidence(many130), { products: [], complete: true }, now).plan.entries).toHaveLength(100);
    expect(planSourceCycle({ ...config, maxEnrollPerCycle: 1000 }, evidence(many130), { products: [], complete: true }, now).plan.entries).toHaveLength(100);
    expect(planSourceCycle(config, evidence(rows), { products: [], complete: true }, now).plan.entries).toHaveLength(5);   // 기본 상한 100
    const many = Array.from({ length: 130 }, (_, i) => record(`m${i}`));
    const base = planSourceCycle(config, evidence(many), { products: [], complete: true }, now).plan;
    expect(base.entries).toHaveLength(100);                                                                              // 기존 노출 0 → 하한 100
    expect(base.warnings.some(w => w.startsWith('ENROLL_CAP_DEFERRED:30:cap100'))).toBe(true);
    const exposed = Array.from({ length: 300 }, (_, i) => product(`e${i}`));
    const wide = planSourceCycle(config, evidence([...exposed.map(p => p.record), ...many]), { products: exposed, complete: true }, now).plan;
    expect(wide.entries.filter(e => e.kind === 'ENROLL')).toHaveLength(130);                                             // 기존 노출 300 → 상한 150
  });
  it('identical-copy holds (DUPLICATE_UID_SUSPECT) do not hide other cars, unidentified holds still do', () => {
    const snapshot = { products: [product('missing')], complete: true };
    // 동일 복사본 보류만 있으면 부재 판정을 막지 않는다 → 부재 차는 하향
    const benign = planSourceCycle(config, { ...evidence([]), heldCount: 1, benignHeldCount: 1 }, snapshot, now).plan;
    expect(benign.entries.map(e => e.kind)).toEqual(['DOWNGRADE']);
    expect(benign.warnings).not.toContain('ABSENCE_DOWNGRADE_SKIPPED');
    // 식별되지 않은 보류가 하나라도 섞이면 기존대로 건너뜀
    const mixed = planSourceCycle(config, { ...evidence([]), heldCount: 2, benignHeldCount: 1 }, snapshot, now).plan;
    expect(mixed.entries).toHaveLength(0);
    expect(mixed.warnings).toContain('ABSENCE_DOWNGRADE_SKIPPED');
  });
  it('SPEC3C incomplete transport blocks apply before backup or product writes', async () => {
    const m = memory([]);
    const built = planSourceCycle(config, evidence([record('new')], false), await m.commands.list(config.sourceId), now);
    expect(built.plan.blockers).toContain('SOURCE_INCOMPLETE');
    await expect(apply(m.commands, built)).rejects.toThrow('CYCLE_BLOCKED');
    expect(m.order).toEqual([]);
  });
  it('blocks over-ratio before even backups; exact cap is allowed', async () => {
    const m = memory([product('a'), product('b')]);
    const built = planSourceCycle(config, evidence([]), await m.commands.list(config.sourceId), now);
    expect(built.plan.blockers).toContain('DOWNGRADE_RATIO_EXCEEDED');
    await expect(apply(m.commands, built)).rejects.toThrow('CYCLE_BLOCKED'); expect(m.order).toEqual([]);
    expect(planSourceCycle(config, evidence([record('a')]), await m.commands.list(config.sourceId), now).plan.blockers).toEqual([]);
  });
  it('contract lock (locked_by_contract) preserves every field including price', async () => {
    const p = product('a'); p.locked_by_contract = true;
    const r = record('a'); r.terms[0]!.monthlyRent = { state: 'KNOWN', value: 200 };
    expect(planSourceCycle(config, evidence([r]), { complete: true, products: [p] }, now).plan.entries).toEqual([]);
    expect(planSourceCycle(config, evidence([]), { complete: true, products: [p] }, now).plan.entries).toEqual([]);
  });
  it('a stored 계약중 source status alone is not a lock: the repository decides (engine-written 계약중 stays engine-managed, ERP-set contract arrives as locked_by_contract)', async () => {
    const p = product('a'); p.record.status.raw = '계약중';   // 엔진이 원천 계약중을 쓴 문서(저장소 envelope 가 locked 로 보지 않음)
    const r = record('a'); r.terms[0]!.monthlyRent = { state: 'KNOWN', value: 200 };
    expect(planSourceCycle(config, evidence([r]), { complete: true, products: [p] }, now).plan.entries.map(e => e.kind)).toEqual(['UPDATE']);
  });
  it('reactivates solely from current source, retaining prior withdrawal audit', async () => {
    const p = product('a', false); p.record.status.saleAvailable = false;
    p.publication_withdrawal = { reason: 'SOURCE_ABSENT', source: config.sourceId, observedAt: time, deleteAuthorized: false };
    p.publication_withdrawal_prior = { listable: true, status: record('a').status };
    const m = memory([p]), built = planSourceCycle(config, evidence([record('a')]), await m.commands.list(config.sourceId), now);
    expect(built.plan.entries[0]!.kind).toBe('REEXPOSE'); await apply(m.commands, built);
    expect(m.data.get('a')!.publication_withdrawal).toBeNull();
    expect(m.data.get('a')!.publication_withdrawal_prior).toEqual(p.publication_withdrawal_prior);
  });
  it('readback compares deep maps without key-order sensitivity', async () => {
    const m = memory(), built = planSourceCycle(config, evidence([record('a')]), await m.commands.list(config.sourceId), now);
    // 저장 레코드의 raw 는 압축(digest)이므로 키 순서만 다른 중첩 맵은 타입 있는 칸(금액)으로 확인한다.
    m.commands.read = async (_id, uid) => { const p = structuredClone(m.data.get(uid)!);
      const rent = p.record.terms[0]!.monthlyRent; p.record.terms[0]!.monthlyRent = { value: rent.value, state: rent.state } as typeof rent; return p; };
    expect(deepEqual({ x: [{ b: 2, a: 1 }] }, { x: [{ a: 1, b: 2 }] })).toBe(true);
    expect(deepEqual([1, 2], [2, 1])).toBe(false);
    expect((await apply(m.commands, built)).verified).toBe(1);
  });
  it('readback outage after commit is uncertain and stops further writes', async () => {
    const m = memory(), built = planSourceCycle(config, evidence([record('a'), record('b')]), await m.commands.list(config.sourceId), now);
    m.commands.read = async () => { throw Error('READ_TIMEOUT'); };
    expect(await apply(m.commands, built)).toMatchObject({ status: 'APPLY_UNCERTAIN', writes: 1, verified: 0 });
    expect(m.data.size).toBe(1);
  });
  it('requires approval, rejects tampered plan and verifies backups before write', async () => {
    const m = memory(), built = planSourceCycle(config, evidence([record('a')]), await m.commands.list(config.sourceId), now);
    await expect(applySourceCycle(m.commands, built.plan, { apply: true, now })).rejects.toThrow('APPROVED_DIGEST');
    const forged = structuredClone(built); forged.plan.entries[0]!.after.record.uid = 'forged'; forged.digest = stableDigest(forged.plan);
    await expect(apply(m.commands, forged)).rejects.toThrow('REPLAN');
    m.commands.readBackup = async () => product('wrong');
    await expect(apply(m.commands, built)).rejects.toThrow('BACKUP_MISMATCH'); expect(m.data.size).toBe(0);
  });
  it('catalog/lock changes after plan reject replay; CAS fences changes after backup', async () => {
    const m = memory([product('a')]), r = record('a'); r.terms[0]!.monthlyRent = { state: 'KNOWN', value: 200 };
    const built = planSourceCycle(config, evidence([r]), await m.commands.list(config.sourceId), now);
    m.data.get('a')!.locked_by_contract = true;
    await expect(apply(m.commands, built)).rejects.toThrow('REPLAN');
    m.data.get('a')!.locked_by_contract = false;
    const backup = m.commands.backup;
    m.commands.backup = async (key, p) => { await backup(key, p); m.data.get('a')!.locked_by_contract = true; };
    expect((await apply(m.commands, built)).status).toBe('APPLY_UNCERTAIN');
    expect(m.data.get('a')!.record.terms[0]!.monthlyRent.value).toBe(100);
  });
  it('rejects stale evidence, incomplete catalog, invalid ratio and expired apply', async () => {
    expect(() => planSourceCycle({ ...config, maxDowngradeRatio: NaN }, evidence([]), { complete: true, products: [] }, now)).toThrow();
    expect(planSourceCycle(config, evidence([]), { complete: false, products: [] }, now).plan.blockers).toContain('CATALOG_INCOMPLETE');
    const m = memory(), built = planSourceCycle(config, evidence([record('a')]), await m.commands.list(config.sourceId), now);
    await expect(applySourceCycle(m.commands, built.plan, { apply: true, digest: built.digest, approval: built.digest, now: now + 3600000 })).rejects.toThrow('REPLAN');
  });
  it('observation clocks in RAW do not churn unchanged prices or conditions', () => {
    const p = product('a'), r = record('a');
    p.record.raw.synced_at = time; r.raw.synced_at = new Date(now + 1000).toISOString();
    expect(planSourceCycle(config, evidence([r]), { complete: true, products: [p] }, now).plan.entries).toHaveLength(0);
    r.terms[0]!.raw.contract_conditions = { version: 'changed' };
    expect(planSourceCycle(config, evidence([r]), { complete: true, products: [p] }, now).plan.entries).toHaveLength(1);
  });
  it('condition updates preserve unrelated existing envelope fields', () => {
    const p = { ...product('a'), humanNote: 'synthetic-preserve' }, r = record('a');
    r.terms[0]!.monthlyRent = { state: 'KNOWN', value: 200 };
    const built = planSourceCycle(config, evidence([r]), { complete: true, products: [p] }, now);
    expect(built.plan.entries[0]!.after).toHaveProperty('humanNote', 'synthetic-preserve');
  });
});

describe('source plugins', () => {
  it.each([['IANCAR', 'PREPARING', true], ['IANCAR', 'UNAVAILABLE', false], ['IANCAR', 'RESERVED', true],
    ['AICA', '배차문의', true], ['AICA', '수리중', true], ['IRON', '판매완료', false], ['F05', '출고불가', false], ['F05', '출고협의', true],
    ['SONOGONG', '출고가능', true], ['AUTOPLUS', '출고가능', true],
    // 대표 2026-10-14 «계약중은 연동해서 계약중으로, 출고불가만 안 올린다»: 계약 계열은 판매 가능(선점 표시), 아이언 홈피 상세 판정값은 그대로
    ['F05', '예약', true], ['AICA', '상담중', true], ['F05', '출고대기', null], ['IRON', '출고가능', true], ['IRON', '출고불가', false], ['IRON', '게시', true]] as const)('%s %s = %s', async (kind, status, expected) => {
    const p = plugin(async () => capture([record('a', status)], kind === 'AICA' ? [...AICA_SCOPES] : ['inventory']), kind);
    const read = await p.read(); expect(read.complete).toBe(true); expect(p.toRecords(read).records[0]!.status.saleAvailable).toBe(expected);
  });
  it('every contracted spelling becomes raw «계약중» (engine-written contracted readback) and keeps the supplier spelling', async () => {
    for (const [kind, provided] of [['IANCAR', 'RESERVED'], ['F05', '선점'], ['AICA', '계약대기']] as const) {
      const p = plugin(async () => capture([record('a', provided)], kind === 'AICA' ? [...AICA_SCOPES] : ['inventory']), kind);
      const r = p.toRecords(await p.read()).records[0]!;
      expect(r.status).toMatchObject({ raw: '계약중', saleAvailable: true });
      expect(r.raw.provider_status).toBe(provided);
    }
  });
  it('F05 excludes hidden tabs, hidden rows and filters; missing visibility is incomplete/unknown', async () => {
    const raw = capture([record('a'), record('b'), record('c')]);
    raw.rows[0]!.hiddenTab = true; raw.rows[1]!.hiddenByUser = true; raw.rows[2]!.hiddenByFilter = true;
    const p = plugin(async () => raw, 'F05');
    expect(p.toRecords(await p.read()).records.every(r => !r.status.saleAvailable)).toBe(true);
    raw.visibilityComplete = false;
    expect((await p.read()).complete).toBe(false);
    expect(p.toRecords(await p.read()).records.every(r => r.status.saleAvailable === null)).toBe(true);
  });
  it('requires all four AICA segments', async () => {
    const p = plugin(async () => capture([record('a')], [AICA_SCOPES[0]]), 'AICA');
    expect((await p.read()).complete).toBe(false);
  });
  it('F05 reuses actual phase-one UID/term conversion and visibility metadata', async () => {
    const channel = sharedSheetChannels[0]!, headers = [...sharedSheetHeaders, 'UID'];
    const values: Record<string, SheetCell> = { 회사명: channel.companyName, 차량번호: '신차', 차량상태: '출고가능',
      상품구분: '중고렌트', '12개월': 500000, 단기보증: '무보증', 장기보증: '무보증', 연주행: '20000km', '차명 원문': '합성', UID: 'synthetic-new' };
    const captured: SharedSheetCapture = { schema: 'shared-sheet-capture/v1', spreadsheetId: 'synthetic-only',
      layoutVersion: '2026-11-19-screening-first', readTime: time, revision: 'synthetic',
      tabs: [...new Set(sharedSheetChannels.map(c => c.tab))].map(title => {
        const rows = [headers, ...(title === channel.tab ? [headers.map(h => values[h] ?? '')] : [])];
        return { title, readTime: time, complete: true, rowCount: rows.length, values: rows };
      }) };
    const p = sharedSheetCyclePlugin(channel.code, 0.5, async () => ({ capture: captured,
      visibility: { complete: true, tabs: captured.tabs.map(t => ({ title: t.title, hidden: false, coveredRows: t.rowCount, hiddenRows: [] })) } }), () => time);
    const read = await p.read(); expect(read.complete).toBe(true);
    const rows = p.toRecords(read).records; expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ uid: 'synthetic-new', plate: null, terms: [{ deposit: { state: 'ZERO', value: 0 } }] });
  });
  it('ONE full-facts maps supplier UID, PREPARING, period rates and ZERO deposit', async () => {
    const c: IancarOneListCapture = { version: 'iancar-one-api/1', capturedAt: time, origin: 'synthetic', syncedAt: time,
      stale: false, total: 1, pages: 1, sourceDigest: 'synthetic', issues: [], readyForRawIngest: true, factScope: 'FULL_FACTS',
      records: [{ vehicleId: 'synthetic-one', fingerprint: 'synthetic', payload: { inventory_status: 'PREPARING', plate_number: 'synthetic',
        detail: { data: { name: '합성' } }, rates: { data: [{ rental_period: 12, monthly_rate: 100, deposit: 0,
          currency: 'KRW', vat_included: true, contracted_mileage: 20000, mileage_period: 'year' }] } } }] };
    const p = iancarCyclePlugin(0.5, async () => c, () => time);
    const read = await p.read(); expect(read.complete).toBe(true);
    expect(p.toRecords(read).records[0]).toMatchObject({ uid: 'synthetic-one', status: { saleAvailable: true },
      terms: [{ months: 12, deposit: { state: 'ZERO', value: 0 }, mileage: '20000km/year' }] });
    c.factScope = 'PHASE_ONE_FACTS'; expect((await p.read()).complete).toBe(false);
  });
  it('ONE rates with three contracted-mileage options per month stay valid and sellable (이안카 검증 보류 96/96 사고)', async () => {
    const options: Array<[number, number]> = [[40000, 648000], [20000, 555000], [30000, 602000]];
    const rates = [12, 24].flatMap(months => options.map(([km, rent]) => ({
      rental_period: months, monthly_rate: rent, deposit: 0, currency: 'KRW', vat_included: true, contracted_mileage: km, mileage_period: 'year' })));
    const c: IancarOneListCapture = { version: 'iancar-one-api/1', capturedAt: time, origin: 'synthetic', syncedAt: time,
      stale: false, total: 1, pages: 1, sourceDigest: 'synthetic', issues: [], readyForRawIngest: true, factScope: 'FULL_FACTS',
      records: [{ vehicleId: 'synthetic-one', fingerprint: 'synthetic', payload: { inventory_status: 'AVAILABLE', plate_number: 'synthetic',
        detail: { data: { name: '합성' } }, rates: { data: rates } } }] };
    const p = iancarCyclePlugin(0.5, async () => c, () => time);
    const record = p.toRecords(await p.read()).records[0]!;
    expect(record.terms).toHaveLength(6);                                  // 원천 기록에는 옵션 전부 남는다
    expect(validateSourceRecord(record)).toEqual([]);
    expect(sourceSaleAvailable(record, 'IANCAR', now)).toBe(true);
    const price = nativeCycleFields({ record, listable: true, locked_by_contract: false, publication_withdrawal: null,
      publication_withdrawal_prior: null }).price as Record<string, unknown>;
    // 개월 키에는 대표 항, 같은 개월의 약정거리 옵션은 소비처가 읽는 «{개월}_연{N}km» 키로 원천 값 그대로
    expect(price).toEqual({
      '12': { rent: 555000, deposit: 0, mileage: '20000km/year' }, '24': { rent: 555000, deposit: 0, mileage: '20000km/year' },
      '12_연20000km': { rent: 555000, deposit: 0 }, '12_연30000km': { rent: 602000, deposit: 0 }, '12_연40000km': { rent: 648000, deposit: 0 },
      '24_연20000km': { rent: 555000, deposit: 0 }, '24_연30000km': { rent: 602000, deposit: 0 }, '24_연40000km': { rent: 648000, deposit: 0 },
    });
  });
  it('monthly-unit options use the 월 key, and single-term suppliers never get option keys', () => {
    const t = (months: number, mileage: string | null, rent: number): SourceProductRecord['terms'][number] => ({ months, mileage, raw: {},
      monthlyRent: { state: 'KNOWN', value: rent }, deposit: { state: 'ZERO', value: 0 } });
    expect(Object.keys(salePriceMap([t(1, '2000km/month', 900), t(1, '3000km/month', 950), t(1, '4000km/month', 1000)])).sort())
      .toEqual(['1', '1_월2000km', '1_월3000km', '1_월4000km']);
    expect(Object.keys(salePriceMap([t(12, '20000km', 100), t(24, '20000km', 90)]))).toEqual(['12', '24']);
  });
  it.each(['429', '403', 'partial'])('read error %s is never complete', async reason => {
    const p = plugin(async () => { throw Error(reason); }); expect((await p.read()).complete).toBe(false);
  });
  it('rejects malformed capture HOLD counts before conversion loops', async () => {
    const raw = capture([]); raw.heldCount = Infinity;
    expect((await plugin(async () => raw).read()).error).toBe('SCHEMA_INVALID');
  });
});

describe('runner safety and heartbeat', () => {
  it('stores the raw layer with zero gates (even incomplete reads) and a store failure never blocks the cycle', async () => {
    const { ctrl, alerts } = control(), m = memory([product('a')]);
    const stored: Array<{ records: number; complete: boolean }> = [];
    m.commands.storeRaw = async input => { stored.push({ records: input.records.length, complete: input.complete }); return { stored: input.records.length, absentMarked: 0 }; };
    await runSourceCycle(plugin(async () => capture([record('a'), record('b')])), m.commands, ctrl, { now: () => now });
    expect(stored).toEqual([{ records: 2, complete: true }]);
    m.commands.storeRaw = async () => { throw new Error('FIRESTORE_REQUEST_FAILED'); };
    const after = await runSourceCycle(plugin(async () => capture([record('a'), record('b')])), m.commands, ctrl, { now: () => now });
    expect(alerts).toContain('RAW_STORE_FAILED');
    expect(['STOPPED', 'LOCKED']).not.toContain(after.status);
  });
  it('persists three failures, alerts and stops before a fourth source read', async () => {
    const { ctrl, alerts } = control(), m = memory(), read = vi.fn(async () => { throw Error('429'); }), p = plugin(read);
    for (let i = 0; i < 3; i++) await runSourceCycle(p, m.commands, ctrl, { now: () => now });
    expect((await runSourceCycle(p, m.commands, ctrl, { now: () => now })).status).toBe('STOPPED');
    expect(read).toHaveBeenCalledTimes(3); expect(alerts).toHaveLength(3); expect(alerts[2]).toContain('STOPPED');
    expect((await ctrl.load(config.sourceId)).lastCompleteAt).toBeNull(); expect(m.order).toEqual([]);
  });
  it('a manual plan-only run never counts its failures toward the unattended stop (2026-10-16: manual plans polluted failures 3 / stopped)', async () => {
    const { ctrl, alerts } = control(), m = memory(), read = vi.fn(async () => { throw Error('429'); }), p = plugin(read);
    for (let i = 0; i < 5; i++) {
      const result = await runSourceCycle(p, m.commands, ctrl, { now: () => now, manualPlan: true });
      expect(result.status).toBe('HOLD');
      expect(result.summary).toContain('연속 실패 수 변경 없음');
    }
    expect(await ctrl.load(config.sourceId)).toMatchObject({ failures: 0, stopped: false });
    expect(alerts).toEqual([]);
    // 무인 회차의 실패는 그대로 센다
    await runSourceCycle(p, m.commands, ctrl, { now: () => now });
    expect(await ctrl.load(config.sourceId)).toMatchObject({ failures: 1, stopped: false });
  });
  it('a stopped source retries once after the cooldown and stops again if it still fails (auto-recovery, not a manual-only stop)', async () => {
    const { ctrl, alerts } = control(), m = memory(), read = vi.fn(async () => { throw Error('429'); }), p = plugin(read);
    for (let i = 0; i < 3; i++) await runSourceCycle(p, m.commands, ctrl, { now: () => now });
    // 냉각 전: 읽지 않는다
    expect((await runSourceCycle(p, m.commands, ctrl, { now: () => now + 10 * 60_000 })).status).toBe('STOPPED');
    expect(read).toHaveBeenCalledTimes(3);
    // 냉각 후: 한 번 더 시도하고, 계속 실패하면 다시 정지
    const after = await runSourceCycle(p, m.commands, ctrl, { now: () => now + 61 * 60_000 });
    expect(read).toHaveBeenCalledTimes(4);
    expect(after.status).toBe('STOPPED');
    expect(alerts).toContain('AUTO_RECOVER_AFTER_COOLDOWN');
  });
  it('a stopped state with a missing, broken or future attempt time cannot stay stopped forever', async () => {
    for (const bad of [null, 'not-a-date', new Date(now + 3 * 3600_000).toISOString()]) {
      const { ctrl } = control(), m = memory(), read = vi.fn(async () => { throw Error('429'); }), p = plugin(read);
      for (let i = 0; i < 3; i++) await runSourceCycle(p, m.commands, ctrl, { now: () => now });
      const st = await ctrl.load(config.sourceId); st.lastAttemptAt = bad as never; await ctrl.save(config.sourceId, st);
      await runSourceCycle(p, m.commands, ctrl, { now: () => now + 61 * 60_000 });
      expect(read).toHaveBeenCalledTimes(4);
    }
  });
  it('ratio guard alerts before writes and success resets the failure streak', async () => {
    const { ctrl, alerts } = control(), m = memory([product('a')]);
    await runSourceCycle(plugin(async () => capture([])), m.commands, ctrl, { now: () => now });
    expect(alerts).toContain('DOWNGRADE_RATIO_EXCEEDED'); expect(m.order).toEqual([]);
    const result = await runSourceCycle(plugin(async () => capture([record('a')])), m.commands, ctrl, { now: () => now });
    expect(result.status).toBe('DRY_RUN'); expect((await ctrl.load(config.sourceId)).failures).toBe(0);
    expect(ctrl.heartbeat).toHaveBeenCalledTimes(2);
  });
  it('overlap is skipped and a failure releases the lock', async () => {
    const { ctrl } = control(), m = memory(), release = await ctrl.acquire(config.sourceId), p = plugin(async () => capture([]));
    expect((await runSourceCycle(p, m.commands, ctrl)).status).toBe('LOCKED'); await release!();
    expect((await runSourceCycle(p, m.commands, ctrl, { now: () => now })).status).toBe('DRY_RUN');
  });
  it('heartbeat outage cannot suppress the durable three-failure stop alert', async () => {
    const { ctrl, alerts } = control(), m = memory(), p = plugin(async () => capture([]));
    ctrl.heartbeat = async () => { throw Error('HEARTBEAT_DOWN'); };
    for (let i = 0; i < 3; i++) await runSourceCycle(p, m.commands, ctrl, { now: () => now });
    expect((await ctrl.load(config.sourceId)).stopped).toBe(true);
    expect(alerts).toContain('STOPPED:HEARTBEAT_DOWN');
  });
  it('synced_at skip uses only successful applied state; dry-run never consumes the token', async () => {
    const { ctrl } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const p = sourceCyclePlugin({ sourceId: config.sourceId, kind: 'IANCAR', scopes: ['inventory'], maxDowngradeRatio: 0.5 }, read, () => time, async () => time);
    expect((await runSourceCycle(p, m.commands, ctrl, { onlyWhenSynced: true, now: () => now })).status).toBe('DRY_RUN');
    expect((await ctrl.load(config.sourceId)).lastSyncedAt).toBeNull();
    const state = await ctrl.load(config.sourceId); state.lastSyncedAt = time; await ctrl.save(config.sourceId, state);
    expect((await runSourceCycle(p, m.commands, ctrl, { onlyWhenSynced: true, now: () => now })).status).toBe('UNCHANGED_SYNC');
    expect(read).toHaveBeenCalledTimes(1);
  });
  it('only-when-synced skips a sync older than 10 minutes (the detail read cannot finish inside the 15-minute freshness window) without reading', async () => {
    const { ctrl } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const old = new Date(Date.parse(time) - 11 * 60_000).toISOString();
    const p = sourceCyclePlugin({ sourceId: config.sourceId, kind: 'IANCAR', scopes: ['inventory'], maxDowngradeRatio: 0.5 }, read, () => time, async () => old);
    const r = await runSourceCycle(p, m.commands, ctrl, { onlyWhenSynced: true, now: () => Date.parse(time) });
    expect(r.status).toBe('UNCHANGED_SYNC'); expect(r.summary).toContain('10분 초과');
    expect(read).not.toHaveBeenCalled();
    expect((await ctrl.load(config.sourceId))).toMatchObject({ failures: 0, stopped: false, lastSyncedAt: null });   // 토큰을 소비하지 않는다
  });
  it('sync watch (opt-in): polls synced_at until a fresh update appears, then reads immediately regardless of the run start time', async () => {
    const { ctrl } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const stale = new Date(Date.parse(time) - 30 * 60_000).toISOString();
    let synced = stale;
    const p = sourceCyclePlugin({ sourceId: config.sourceId, kind: 'IANCAR', scopes: ['inventory'], maxDowngradeRatio: 0.5 }, read, () => time, async () => synced);
    const sleeps: number[] = [];
    const sleepMs = async (ms: number) => { sleeps.push(ms); if (sleeps.length === 3) synced = time; };
    const r = await runSourceCycle(p, m.commands, ctrl, { onlyWhenSynced: true, now: () => Date.parse(time), sleepMs, syncWatch: { windowMs: 20 * 60_000, pollMs: 120_000 } });
    expect(r.status).toBe('DRY_RUN');
    expect(sleeps).toEqual([120_000, 120_000, 120_000]);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('sync watch: no update inside the window → UNCHANGED_SYNC, and a synced_at unchanged for 2h+ raises UPSTREAM_STALLED (not our failure, no read)', async () => {
    const { ctrl, alerts } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const old = new Date(Date.parse(time) - 3 * 60 * 60_000).toISOString();
    const p = sourceCyclePlugin({ sourceId: config.sourceId, kind: 'IANCAR', scopes: ['inventory'], maxDowngradeRatio: 0.5 }, read, () => time, async () => old);
    const sleeps: number[] = [];
    const r = await runSourceCycle(p, m.commands, ctrl, { onlyWhenSynced: true, now: () => Date.parse(time), sleepMs: async ms => { sleeps.push(ms); }, syncWatch: { windowMs: 6 * 60_000, pollMs: 120_000 } });
    expect(r.status).toBe('UNCHANGED_SYNC');
    expect(r.summary).toContain('정지 의심');
    expect(alerts).toContain('UPSTREAM_STALLED');
    expect(sleeps).toHaveLength(3);
    expect(read).not.toHaveBeenCalled();
    expect(await ctrl.load(config.sourceId)).toMatchObject({ failures: 0, stopped: false, error: 'UPSTREAM_STALLED' });
  });

  it('sync watch: a transient 503 on read is retried with backoff inside the freshness window instead of failing the run', async () => {
    const { ctrl } = control(), m = memory();
    let calls = 0;
    const read = vi.fn(async () => { calls++; if (calls < 3) throw Object.assign(new Error('IANCAR_ONE_API_HTTP_503'), { status: 503 }); return { ...capture([record('a', 'AVAILABLE')]), synced_at: time }; });
    const fresh = new Date(Date.parse(time) - 60_000).toISOString();
    const p = sourceCyclePlugin({ sourceId: config.sourceId, kind: 'IANCAR', scopes: ['inventory'], maxDowngradeRatio: 0.5 }, read, () => time, async () => time);
    const sleeps: number[] = [];
    const r = await runSourceCycle(p, m.commands, ctrl, { onlyWhenSynced: true, now: () => Date.parse(time), sleepMs: async ms => { sleeps.push(ms); },
      syncWatch: { windowMs: 20 * 60_000, backoffMs: [5_000, 15_000], readRetries: 2 } });
    expect(r.status, String(r.summary)).toBe('DRY_RUN');
    expect(calls).toBe(3);
    expect(sleeps).toEqual([5_000, 15_000]);
    expect((await ctrl.load(config.sourceId)).failures).toBe(0);
  });

  const watchPlugin = (read: () => Promise<any>, synced: () => Promise<string>) =>
    sourceCyclePlugin({ sourceId: config.sourceId, kind: 'IANCAR', scopes: ['inventory'], maxDowngradeRatio: 0.5 }, read, () => time, synced);
  it('sync watch keeps the 10-minute freshness limit: an update seen 11 minutes after it happened is not read', async () => {
    const { ctrl } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const old = new Date(Date.parse(time) - 11 * 60_000).toISOString();
    const r = await runSourceCycle(watchPlugin(read, async () => old), m.commands, ctrl,
      { onlyWhenSynced: true, now: () => Date.parse(time), sleepMs: async () => {}, syncWatch: { windowMs: 4 * 60_000, pollMs: 120_000 } });
    expect(r.status).toBe('UNCHANGED_SYNC');
    expect(read).not.toHaveBeenCalled();
  });
  it('sync watch refuses a regressed synced_at (older than the last applied one) instead of treating it as a new update', async () => {
    const { ctrl } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const state = await ctrl.load(config.sourceId); state.lastSyncedAt = time; await ctrl.save(config.sourceId, state);
    const older = new Date(Date.parse(time) - 5 * 60_000).toISOString();
    const r = await runSourceCycle(watchPlugin(read, async () => older), m.commands, ctrl,
      { onlyWhenSynced: true, now: () => Date.parse(time), sleepMs: async () => {}, syncWatch: { windowMs: 4 * 60_000, pollMs: 120_000 } });
    expect(r.status).not.toBe('DRY_RUN');
    expect(read).not.toHaveBeenCalled();
  });
  it('sync watch: when every synced_at probe fails, no UPSTREAM_STALLED is declared from a remembered old value', async () => {
    const { ctrl, alerts } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const r = await runSourceCycle(watchPlugin(read, async () => { throw new Error('IANCAR_ONE_API_HTTP_503'); }), m.commands, ctrl,
      { onlyWhenSynced: true, now: () => Date.parse(time), sleepMs: async () => {}, syncWatch: { windowMs: 4 * 60_000, pollMs: 120_000 } });
    expect(r.status).toBe('UNCHANGED_SYNC');
    expect(r.summary).toContain('조회가 모두 실패');
    expect(alerts).not.toContain('UPSTREAM_STALLED');
    expect(read).not.toHaveBeenCalled();
  });
  it('sync watch: a retry whose wait would cross the 10-minute freshness limit is not attempted', async () => {
    const { ctrl } = control(), m = memory();
    const start = Date.parse(time);
    let clockMs = start + 9 * 60_000 + 50_000;   // 갱신 후 9분50초
    let calls = 0;
    const read = vi.fn(async () => { calls++; throw Object.assign(new Error('IANCAR_ONE_API_HTTP_503'), { status: 503 }); });
    const r = await runSourceCycle(watchPlugin(read, async () => time), m.commands, ctrl,
      { onlyWhenSynced: true, now: () => clockMs, sleepMs: async ms => { clockMs += ms; },
        syncWatch: { windowMs: 20 * 60_000, backoffMs: [60_000, 60_000], readRetries: 2 } });
    expect(calls).toBe(1);
    expect(r.status).not.toBe('DRY_RUN');
  });
  it('sync watch: success followed by failures through the end of the window does not raise UPSTREAM_STALLED from the remembered old value', async () => {
    const { ctrl, alerts } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const old = new Date(Date.parse(time) - 3 * 60 * 60_000).toISOString();
    let clockMs = Date.parse(time), probes = 0;
    const r = await runSourceCycle(watchPlugin(read, async () => { probes++; if (probes === 1) return old; throw new Error('IANCAR_ONE_API_HTTP_503'); }), m.commands, ctrl,
      { onlyWhenSynced: true, now: () => clockMs, sleepMs: async ms => { clockMs += ms; }, syncWatch: { windowMs: 20 * 60_000, pollMs: 120_000 } });
    expect(r.status).toBe('UNCHANGED_SYNC');
    expect(alerts).not.toContain('UPSTREAM_STALLED');
    expect(read).not.toHaveBeenCalled();
  });
  it('sync watch: no probe or read happens once the absolute end time is reached', async () => {
    const { ctrl } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const old = new Date(Date.parse(time) - 30 * 60_000).toISOString();
    let clockMs = Date.parse(time), probes = 0;
    const p = watchPlugin(read, async () => { probes++; return probes >= 3 ? new Date(clockMs).toISOString() : old; });
    const r = await runSourceCycle(p, m.commands, ctrl,
      { onlyWhenSynced: true, now: () => clockMs, sleepMs: async ms => { clockMs += ms; }, syncWatch: { windowMs: 4 * 60_000, pollMs: 120_000 } });
    expect(probes).toBe(2);   // 시작 + 2분 뒤 1회. 4분(종료 시각)에 닿은 대기 뒤에는 조회하지 않는다
    expect(r.status).toBe('UNCHANGED_SYNC');
    expect(read).not.toHaveBeenCalled();
  });
  it('sync watch: a read retry is not attempted once the absolute end time has passed, even if the update is still fresh', async () => {
    const { ctrl } = control(), m = memory();
    let clockMs = Date.parse(time);
    let calls = 0;
    const read = vi.fn(async () => { calls++; throw Object.assign(new Error('IANCAR_ONE_API_HTTP_503'), { status: 503 }); });
    const r = await runSourceCycle(watchPlugin(read, async () => time), m.commands, ctrl,
      { onlyWhenSynced: true, now: () => clockMs, sleepMs: async ms => { clockMs += ms; },
        syncWatch: { windowMs: 30_000, pollMs: 1_000, backoffMs: [20_000, 20_000], readRetries: 2 } });
    expect(calls).toBe(2);   // 첫 읽기 503 → 백오프 20초 뒤는 종료 시각(30초) 안이라 1회 재시도, 두 번째 백오프는 종료 시각을 넘어 중단
    expect(r.status).not.toBe('DRY_RUN');
  });
  it('sync watch: success first and then only failures does not raise UPSTREAM_STALLED even inside the 5-minute allowance', async () => {
    const { ctrl, alerts } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([record('a', 'AVAILABLE')]), synced_at: time }));
    const old = new Date(Date.parse(time) - 3 * 60 * 60_000).toISOString();
    let clockMs = Date.parse(time), probes = 0;
    const r = await runSourceCycle(watchPlugin(read, async () => { probes++; if (probes === 1) return old; throw new Error('IANCAR_ONE_API_HTTP_503'); }), m.commands, ctrl,
      { onlyWhenSynced: true, now: () => clockMs, sleepMs: async ms => { clockMs += ms; }, syncWatch: { windowMs: 4 * 60_000, pollMs: 120_000 } });
    expect(r.status).toBe('UNCHANGED_SYNC');
    expect(alerts).not.toContain('UPSTREAM_STALLED');
  });
  it('sync watch rejects invalid options before taking the lock', async () => {
    const { ctrl } = control(), m = memory(), read = vi.fn(async () => ({ ...capture([]), synced_at: time }));
    for (const bad of [{ windowMs: 0 }, { windowMs: 20 * 60_000, pollMs: 0 }, { windowMs: 20 * 60_000, readRetries: 99 }, { windowMs: 9 * 60 * 60_000 }])
      await expect(runSourceCycle(watchPlugin(read, async () => time), m.commands, ctrl, { onlyWhenSynced: true, now: () => Date.parse(time), syncWatch: bad })).rejects.toThrow('SYNC_WATCH_OPTIONS_INVALID');
  });

  it('CLI cannot enable scheduled writes', async () => {
    await expect(sourceCycleCli(['--runtime', 'unused', '--apply'])).rejects.toThrow('SCHEDULED_APPLY_NOT_AUTHORIZED');
  });
  it('runner applies a pinned reviewed plan, then returns zero changes on second cycle', async () => {
    const { ctrl } = control(), m = memory(), p = plugin(async () => capture([record('a')]));
    const dry = await runSourceCycle(p, m.commands, ctrl, { now: () => now });
    if (!('plan' in dry) || !dry.plan || !('planDigest' in dry)) throw Error('NO_PLAN');
    const applied = await runSourceCycle(p, m.commands, ctrl, { apply: true, approvedPlan: dry.plan,
      digest: dry.planDigest, approval: dry.planDigest, now: () => now + 1 });
    expect(applied.status).toBe('APPLIED'); expect(applied.writes).toBe(1);
    const again = await runSourceCycle(p, m.commands, ctrl, { now: () => now + 2 });
    expect('plan' in again && again.plan?.entries).toEqual([]);
  });
  it('heartbeat reuses ingestion lifecycle under partial, ineligible scope', async () => {
    const calls: Record<string, unknown[]> = {};
    const store = Object.fromEntries(['upsertSource', 'beginRun', 'appendRaw', 'completeRun', 'failRun'].map(key => [key,
      async (arg: unknown) => { (calls[key] ??= []).push(arg); }])) as unknown as SourceIngestionStore;
    const heartbeat = sourceRunCycleHeartbeat(store), state = { ...emptyCycleState(), lastAttemptAt: time, lastCompleteAt: time };
    await heartbeat(config.sourceId, state, null);
    expect(calls.completeRun![0]).toMatchObject({ coverage: { mode: 'PARTIAL', completeness: 'INCOMPLETE' }, rawCount: 1 });
    await heartbeat(config.sourceId, { ...state, error: 'READ_FAILED' }, null);
    expect(calls.failRun).toHaveLength(1);
  });
});

const temp: string[] = [];
afterEach(async () => { for (const p of temp.splice(0)) await rm(p, { recursive: true, force: true }); });
describe('local control persistence', () => {
  it('exclusive lock, durable restart stop, JSON alert and owner release', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'source-cycle-test-')); temp.push(dir);
    const c = fileCycleControl(dir, async () => {}), release = await c.acquire(config.sourceId);
    const other = fileCycleControl(dir, async () => {});
    expect(await other.acquire(config.sourceId)).toBeNull();
    await c.save(config.sourceId, { ...emptyCycleState(), failures: 3, stopped: true });
    expect((await other.load(config.sourceId)).stopped).toBe(true);
    await c.alert(config.sourceId, 'STOPPED');
    expect(JSON.parse((await readFile(join(dir, 'alerts.jsonl'), 'utf8')).trim()).reason).toBe('STOPPED');
    await release!(); const release2 = await other.acquire(config.sourceId); expect(release2).not.toBeNull(); await release2!();
    expect((await readdir(dir)).filter(f => f.endsWith('.lock'))).toEqual([]);
  });
  it('offline snapshot CLI performs zero product writes and persists redacted heartbeat', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'source-cycle-cli-')); temp.push(dir);
    const input = join(dir, 'capture.json'), raw = capture([record('a')]);
    raw.observedAt = new Date().toISOString(); raw.rows[0]!.record.observedAt = raw.observedAt;
    await writeFile(input, JSON.stringify({ sources: [{ definition: { sourceId: config.sourceId, kind: 'IRON', scopes: ['inventory'], maxDowngradeRatio: 0.5 }, capture: raw }],
      products: [], catalogComplete: true }), 'utf8');
    const output = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      expect(await sourceCycleCli(['--snapshot', input, '--state-dir', dir])).toBe(0);
      expect(output.mock.calls[0]![0]).toContain('DRY_RUN');
      expect(await readFile(join(dir, 'offline-heartbeats.jsonl'), 'utf8')).not.toContain('price');
      expect(JSON.parse(await readFile(input, 'utf8')).products).toEqual([]);
    } finally { output.mockRestore(); }
  });
});

describe('Codex 상의 2026-10-13: 보증금 UNKNOWN 보존과 하향 사유별 가드', () => {
  type Deposit = SourceProductRecord['terms'][number]['deposit'];
  const withDeposit = (uid: string, deposit: Deposit, rent = 100): SourceProductRecord => {
    const r = record(uid); r.terms[0]!.deposit = deposit; r.terms[0]!.monthlyRent = { state: 'KNOWN', value: rent }; return r;
  };
  const known = (value: number): Deposit => ({ state: 'KNOWN', value });
  const unknown: Deposit = { state: 'UNKNOWN', value: null };
  const stored = (uid: string, deposit: Deposit): CycleProduct => ({ ...product(uid), record: withDeposit(uid, deposit) });
  it('source UNKNOWN deposit keeps the stored KNOWN/ZERO deposit while rent still follows the source', async () => {
    const m = memory([stored('a', known(500)), stored('z', { state: 'ZERO', value: 0 })]);
    const built = planSourceCycle(config, evidence([withDeposit('a', unknown, 120), withDeposit('z', unknown, 100)]),
      await m.commands.list(config.sourceId), now);
    expect(built.plan.warnings).toContain('DEPOSIT_PRESERVED:2');
    expect(built.plan.entries).toHaveLength(1);
    const after = built.plan.entries[0]!.after.record.terms[0]!;
    expect(after.deposit).toEqual(known(500)); expect(after.monthlyRent).toEqual({ state: 'KNOWN', value: 120 });
  });
  it('explicit source ZERO deposit still overwrites, and enrollment is unaffected', async () => {
    const m = memory([stored('a', known(500))]);
    const built = planSourceCycle(config, evidence([withDeposit('a', { state: 'ZERO', value: 0 }), withDeposit('n', unknown)]),
      await m.commands.list(config.sourceId), now);
    expect(built.plan.warnings.some(w => w.startsWith('DEPOSIT_PRESERVED'))).toBe(false);
    const byUid = Object.fromEntries(built.plan.entries.map(e => [e.after.record.uid, e]));
    expect(byUid.a!.after.record.terms[0]!.deposit).toEqual({ state: 'ZERO', value: 0 });
    expect(byUid.n!.kind).toBe('ENROLL'); expect(byUid.n!.after.record.terms[0]!.deposit).toEqual(unknown);
  });
  it('a document with a different id but the same plate is updated in place, never enrolled twice nor withdrawn as absent', () => {
    const legacy = { ...product('iancar_legacy-1'), record: { ...record('iancar_legacy-1'), plate: '12가3456' } };
    const other = { ...product('iancar_legacy-2'), record: { ...record('iancar_legacy-2'), plate: '34나7890' } };
    const fresh = (uid: string, plate: string, rent: number): SourceProductRecord => {
      const r = { ...record(uid), plate }; r.terms[0]!.monthlyRent = { state: 'KNOWN', value: rent }; return r;
    };
    const built = planSourceCycle(config, evidence([fresh('12가3456', '12가3456', 150), fresh('34나7890', '34나7890', 100)]),
      { complete: true, products: [legacy, other] }, now);
    expect(built.plan.entries.map(e => [e.kind, e.after.record.uid])).toEqual([['UPDATE', 'iancar_legacy-1']]);   // 34나7890 은 값 동일 → 변경 0
    expect(built.plan.warnings).toContain('UID_BRIDGED:2');
    expect(built.plan.entries.some(e => e.kind === 'ENROLL' || e.kind === 'DOWNGRADE')).toBe(false);
  });
  it('plate bridging needs exactly one candidate, an assigned plate and no direct id match', () => {
    const mk = (uid: string, plate: string | null): CycleProduct => ({ ...product(uid), record: { ...record(uid), plate } });
    const src = (uid: string, plate: string | null): SourceProductRecord => ({ ...record(uid), plate });
    // 같은 차량번호 문서가 둘이면 어느 쪽인지 알 수 없으므로 잇지 않고, 새로 편입하지도 기존 둘을 내리지도 않고 보류한다
    const ambiguous = planSourceCycle(config, evidence([src('12가3456', '12가3456')]),
      { complete: true, products: [mk('a', '12가3456'), mk('b', '12가3456')] }, now);
    expect(ambiguous.plan.warnings.some(w => w.startsWith('UID_BRIDGED'))).toBe(false);
    expect(ambiguous.plan.warnings).toContain('UID_BRIDGE_AMBIGUOUS');
    expect(ambiguous.plan.entries).toEqual([]);
    expect(ambiguous.plan.held).toBeGreaterThan(0);
    // 차량번호 자리표시(신차 등)는 차량을 식별하지 못한다
    const placeholder = planSourceCycle(config, evidence([src('N-1', '신차')]), { complete: true, products: [mk('a', '신차')] }, now);
    expect(placeholder.plan.warnings.some(w => w.startsWith('UID_BRIDGED'))).toBe(false);
    // 다른 원천 행이 이미 문서 ID 로 직접 대응하면 그 문서를 가로채지 않는다
    const direct = planSourceCycle(config, evidence([src('a', '12가3456'), src('12가3456', '12가3456')]),
      { complete: true, products: [mk('a', '12가3456')] }, now);
    expect(direct.plan.warnings.some(w => w.startsWith('UID_BRIDGED'))).toBe(false);
  });
  it('a price-drifted document blocks the run only when the cycle would write over it', () => {
    const p = [stored('a', known(500)), stored('b', known(700))];
    // b 는 이번 회차 원천에 대응 행이 없다(원천 행 없음) → 쓰지 않으므로 회차를 막지 않고, 부재 하향도 하지 않는다
    const untouched = planSourceCycle(config, evidence([p[0]!.record]), { complete: true, products: p, driftHeld: ['b'] }, now);
    expect(untouched.plan.blockers).toEqual([]);
    expect(untouched.plan.entries).toEqual([]);
    expect(untouched.plan.warnings.some(w => w.startsWith('DRIFT_HELD:1'))).toBe(true);
    // 원천 행이 있어 쓰게 되면 막는다(보정 허용이 있어야 통과)
    const clobber = planSourceCycle(config, evidence([p[0]!.record, withDeposit('b', known(900))]),
      { complete: true, products: p, driftHeld: ['b'] }, now);
    expect(clobber.plan.blockers).toContain('CATALOG_SOURCE_RECORD_DRIFT');
  });
  it('an accepted-drift document with unchanged facts is rewritten once so its price digest resyncs', async () => {
    const same = [stored('a', known(500)), stored('b', known(700))];
    const driftBefore = planSourceCycle(config, evidence(same.map(p => p.record)),
      { complete: true, products: same, acceptedDrift: ['a'] }, now);
    expect(driftBefore.plan.entries.map(e => [e.after.record.uid, e.kind])).toEqual([['a', 'UPDATE']]);
    const next = planSourceCycle(config, evidence(same.map(p => p.record)), { complete: true, products: same }, now);
    expect(next.plan.entries).toEqual([]);                                     // 다음 회차(드리프트 없음)는 쓰지 않는다 — 멱등
  });
  it('floor 0 keeps the combined ratio; floor 3 lets a small supplier change status without blocking the run', async () => {
    const products = ['a', 'b', 'c', 'd', 'e', 'f'].map(u => product(u));
    const notSellable = ['a', 'b', 'c'].map(u => ({ ...record(u, '계약중'), status: { raw: '계약중', saleAvailable: false } }));
    const rest = ['d', 'e', 'f'].map(u => record(u));
    const snapshot = { complete: true, products };
    const legacy = planSourceCycle({ ...config, maxDowngradeRatio: 0.2 }, evidence([...notSellable, ...rest]), snapshot, now);
    expect(legacy.plan.blockers).toContain('DOWNGRADE_RATIO_EXCEEDED');
    const floored = planSourceCycle({ ...config, maxDowngradeRatio: 0.2, downgradeFloor: 3 }, evidence([...notSellable, ...rest]), snapshot, now);
    expect(floored.plan.blockers).toEqual([]);
    expect(floored.plan.entries.filter(e => e.kind === 'DOWNGRADE')).toHaveLength(3);
  });
  it('with a floor, mass absence/explicit flips are applied only up to the allowance and the rest is deferred (no whole-cycle stop)', () => {
    const products = Array.from({ length: 20 }, (_, i) => product('p' + i));
    const floored = { ...config, maxDowngradeRatio: 0.2, downgradeFloor: 3 };
    // 부재 10대: 허용분 max(3, floor(20*0.2)=4)=4 만 적용, 6 이월, 회차는 막히지 않는다
    const absent = planSourceCycle(floored, evidence(products.slice(0, 10).map(p => p.record)), { complete: true, products }, now);
    expect(absent.plan.blockers).toEqual([]);
    expect(absent.plan.entries.filter(e => e.kind === 'DOWNGRADE')).toHaveLength(4);
    expect(absent.plan.warnings).toContain('DOWNGRADE_DEFERRED:6');
    // 명시 불가 12대: 허용분 max(3, floor(20*0.5)=10)=10, 2 이월
    const flipped = products.map((p, i) => i < 12 ? { ...p.record, status: { raw: '출고불가', saleAvailable: false } } : p.record);
    const explicit = planSourceCycle(floored, evidence(flipped), { complete: true, products }, now);
    expect(explicit.plan.blockers).toEqual([]);
    expect(explicit.plan.entries.filter(e => e.kind === 'DOWNGRADE')).toHaveLength(10);
    expect(explicit.plan.warnings).toContain('DOWNGRADE_DEFERRED:2');
    // 같은 입력이면 같은 대수·같은 키(결정적)
    const again = planSourceCycle(floored, evidence(products.slice(0, 10).map(p => p.record)), { complete: true, products }, now);
    expect(again.plan.entries.map(e => e.after.record.uid)).toEqual(absent.plan.entries.map(e => e.after.record.uid));
    const fewAbsent = planSourceCycle(floored, evidence(products.slice(0, 17).map(p => p.record)), { complete: true, products }, now);
    expect(fewAbsent.plan.blockers).toEqual([]);
    expect(fewAbsent.plan.warnings.some(w => w.startsWith('DOWNGRADE_DEFERRED'))).toBe(false);
    // floor 0(옛 동작)은 여전히 회차 전체를 막는다
    expect(planSourceCycle({ ...config, maxDowngradeRatio: 0.2 }, evidence(products.slice(0, 10).map(p => p.record)), { complete: true, products }, now).plan.blockers)
      .toContain('DOWNGRADE_RATIO_EXCEEDED');
  });
});

describe('읽기 실패는 안전한 세부 코드를 남긴다 (이안카 READ_FAILED 원인 불명 사고)', () => {
  const failWith = async (error: Error) => {
    const { ctrl, alerts } = control(), m = memory([]);
    const result = await runSourceCycle(plugin(async () => { throw error; }), m.commands, ctrl, { now: () => now });
    return { result, alerts };
  };
  it.each([
    ['HTTP 상태', Object.assign(new Error('응답 본문 비밀 토큰'), { status: 503 }), 'READ_FAILED_HTTP_503'],
    ['시간 제한', Object.assign(new Error('aborted'), { name: 'TimeoutError' }), 'READ_FAILED_TIMEOUT'],
    ['내부 오류 코드', new Error('IANCAR_ONE_PLATE_MISMATCH'), 'READ_FAILED_IANCAR_ONE_PLATE_MISMATCH'],
    ['분류 불가 문장', new Error('something odd happened'), 'READ_FAILED'],
  ])('%s', async (_name, error, expected) => {
    const { result, alerts } = await failWith(error);
    expect(result.status).toBe('HOLD'); expect(alerts).toEqual([expected]);
    expect(JSON.stringify([result, alerts])).not.toMatch(/비밀|odd happened|aborted/);       // 원문 메시지는 어디에도 남지 않는다
  });
  it('429 and 401/403 keep their existing classification', async () => {
    expect((await failWith(Object.assign(new Error('x'), { status: 429 }))).alerts).toEqual(['RATE_LIMITED']);
    expect((await failWith(new Error('HTTP_403'))).alerts).toEqual(['AUTH_FAILED']);
  });
});

describe('죽은 프로세스의 잠금 인계 (강제 종료로 RP030 이 «중복 회차 생략» 으로만 지나간 사고)', () => {
  const dirs: string[] = [];
  afterEach(async () => { for (const d of dirs.splice(0)) await rm(d, { recursive: true, force: true }); });
  const lockFor = async (owner: unknown, ageMs: number) => {
    const dir = await mkdtemp(join(tmpdir(), 'lock-')); dirs.push(dir);
    const path = join(dir, `${stableDigest('SRC')}.lock`);
    await writeFile(path, typeof owner === 'string' ? owner : JSON.stringify(owner));
    const when = new Date(Date.now() - ageMs); await utimes(path, when, when);
    return { dir, path, ctrl: fileCycleControl(dir, async () => {}, { takeOverDeadLocks: true }) };
  };
  const deadPid = () => { const r = spawnSync(process.execPath, ['-e', '']); return r.pid!; };   // 방금 끝난 프로세스의 pid
  it('takes over an old lock whose owner process is gone, keeping the evidence file', async () => {
    const pid = deadPid(), { dir, path, ctrl } = await lockFor({ token: 'dead', pid }, STALE_LOCK_MS + 60_000);
    const release = await ctrl.acquire('SRC');
    expect(release).not.toBeNull();
    expect((await readdir(dir)).some(n => n.includes(`.lock.dead-pid-${pid}-`))).toBe(true);
    await release!(); expect((await readdir(dir)).includes(path.split(/[\\/]/).at(-1)!)).toBe(false);
  });
  it('a manual run never takes over a dead lock: it holds and leaves an alert', async () => {
    const pid = deadPid(), { dir, path } = await lockFor({ token: 'dead', pid }, STALE_LOCK_MS + 60_000);
    const manual = fileCycleControl(dir, async () => {});                     // takeOverDeadLocks 기본 꺼짐
    expect(await manual.acquire('SRC')).toBeNull();
    expect((await readdir(dir)).includes(path.split(/[\\/]/).at(-1)!)).toBe(true);   // 잠금은 그대로
    expect(await readFile(join(dir, 'alerts.jsonl'), 'utf8')).toContain('DEAD_LOCK_HELD');
  });
  const lockNamed = async (name: string, owner: unknown, ageMs: number) => {
    const dir = await mkdtemp(join(tmpdir(), 'lock-')); dirs.push(dir);
    const path = join(dir, `${stableDigest(name)}.lock`);
    await writeFile(path, JSON.stringify(owner));
    const when = new Date(Date.now() - ageMs); await utimes(path, when, when);
    return { dir, path };
  };
  it('sole-owner lock F05_SOURCE_ROWS is taken over even when general takeover is off (TAKEOVER=0 single-source runner); other names still hold with an alert', async () => {
    const pid = deadPid(), sole = await lockNamed('F05_SOURCE_ROWS', { token: 'dead', pid }, STALE_LOCK_MS + 60_000);
    const release = await fileCycleControl(sole.dir, async () => {}).acquire('F05_SOURCE_ROWS');   // takeOverDeadLocks 기본 꺼짐
    expect(release).not.toBeNull();
    expect((await readdir(sole.dir)).some(n => n.includes(`.lock.dead-pid-${pid}-`))).toBe(true);
    await release!();
    const other = await lockNamed('RP013', { token: 'dead', pid: deadPid() }, STALE_LOCK_MS + 60_000);
    expect(await fileCycleControl(other.dir, async () => {}).acquire('RP013')).toBeNull();   // 다른 이름은 그대로 보류+알림
    expect((await readdir(other.dir)).includes(other.path.split(/[\\/]/).at(-1)!)).toBe(true);
    expect(await readFile(join(other.dir, 'alerts.jsonl'), 'utf8')).toContain('DEAD_LOCK_HELD');
  });
  it('sole-owner lock never takes a recent lock or a live owner', async () => {
    const recent = await lockNamed('F05_SOURCE_ROWS', { token: 'x', pid: deadPid() }, 30_000);
    expect(await fileCycleControl(recent.dir, async () => {}).acquire('F05_SOURCE_ROWS')).toBeNull();
    const live = await lockNamed('F05_SOURCE_ROWS', { token: 'x', pid: process.pid }, STALE_LOCK_MS + 60_000);
    expect(await fileCycleControl(live.dir, async () => {}).acquire('F05_SOURCE_ROWS')).toBeNull();
  });
  it('the scheduled run also takes over an empty or unreadable old lock (crash before/while writing owner info), never a recent one', async () => {
    expect(await (await lockFor('', 30_000)).ctrl.acquire('SRC')).toBeNull();                         // 최근 빈 잠금
    for (const owner of ['', '{"token":"partial"', { token: 'x' }] as unknown[]) {
      const l = await lockFor(owner, STALE_LOCK_MS + 60_000);
      const release = await l.ctrl.acquire('SRC');
      expect(release).not.toBeNull();
      expect((await readdir(l.dir)).some(n => n.includes('.lock.dead-unreadable-'))).toBe(true);
      await release!();
    }
  });
  it('a new lock always holds owner info (no empty window), and a lock older than 36 stale periods is dead even if the pid looks alive (pid reuse)', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'lock-')); dirs.push(dir);
    const ctrl = fileCycleControl(dir, async () => {}, { takeOverDeadLocks: true });
    const release = await ctrl.acquire('SRC');
    expect(release).not.toBeNull();
    const lockName = (await readdir(dir)).find(n => n.endsWith('.lock'))!;
    const content = JSON.parse(await readFile(join(dir, lockName), 'utf8'));
    expect(content).toMatchObject({ pid: process.pid }); expect(typeof content.token).toBe('string'); expect(typeof content.startedAt).toBe('string');
    expect((await readdir(dir)).some(n => n.endsWith('.tmp'))).toBe(false);          // 임시 파일이 남지 않는다
    await release!();
    const reused = await lockFor({ token: 'x', pid: process.pid }, STALE_LOCK_MS * 36 + 60_000);
    // 살아 있는 pid 의 잠금은 6시간을 넘겨도 인계하지 않는다(멈춘 소유자의 재개와 동시 쓰기 방지) — 사람이 확인해 해제한다.
    expect(await reused.ctrl.acquire('SRC')).toBeNull();
    const names = await readdir(reused.dir);
    expect(names.some(n => n.includes('.lock.dead-stale-pid-'))).toBe(false);
    expect(names.some(n => n.endsWith('.lock'))).toBe(true);
  });
  it('acquire sweeps old leftover temp files (crash between write and link) but keeps recent ones, and a lock I/O error is alerted before it propagates', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'lock-')); dirs.push(dir);
    const base = `${stableDigest('SRC')}.lock`;
    await writeFile(join(dir, `${base}.stale-1.tmp`), '{}'); await writeFile(join(dir, `${base}.recent-1.tmp`), '{}');
    const old = new Date(Date.now() - STALE_LOCK_MS - 60_000); await utimes(join(dir, `${base}.stale-1.tmp`), old, old);
    const ctrl = fileCycleControl(dir, async () => {}, { takeOverDeadLocks: true });
    const release = await ctrl.acquire('SRC');
    const names = await readdir(dir);
    expect(names).not.toContain(`${base}.stale-1.tmp`); expect(names).toContain(`${base}.recent-1.tmp`);
    await release!();
    // 디렉터리 자리에 파일이 있어 생성이 실패하는 경우: 알림을 남기고 오류를 그대로 전파한다
    const blocked = await mkdtemp(join(tmpdir(), 'lock-')); dirs.push(blocked);
    const blockedCtrl = fileCycleControl(join(blocked, 'not-a-dir'), async () => {}, { takeOverDeadLocks: true });
    await writeFile(join(blocked, 'not-a-dir'), 'x');
    await expect(blockedCtrl.acquire('SRC')).rejects.toBeTruthy();
  });
  it('never takes over a recent lock or a live owner', async () => {
    expect(await (await lockFor({ token: 'x', pid: deadPid() }, 60_000)).ctrl.acquire('SRC')).toBeNull();                       // 최근
    expect(await (await lockFor({ token: 'x', pid: process.pid }, STALE_LOCK_MS * 3)).ctrl.acquire('SRC')).toBeNull();          // 살아 있음
  });
});
