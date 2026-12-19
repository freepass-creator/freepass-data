import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildTrustScorecard, productSourceFreshness, type TrustScorecardInput } from '../application/trust-scorecard.js';
import { createFirestoreCatalogCompatibilityReader, isPublicIancarPhotoProduct, withCompatibilityDepositEvidence } from '../infra/erp5-compat-catalog-reader.js';
import { writePrivateArtifact } from './ingest-shared-sheet-canonical.js';

type AuditTrustScorecardDeps = {
  readTrustScorecardInput: () => Promise<TrustScorecardInput>;
  writePrivateArtifact: typeof writePrivateArtifact;
};

const dayStamp = (iso: string) => iso.slice(0, 10).replaceAll('-', '');

export async function auditTrustScorecardJob(deps: AuditTrustScorecardDeps) {
  const outDir = process.env.TRUST_SCORECARD_OUT_DIR?.trim();
  if (!outDir) throw new Error('TRUST_SCORECARD_OUT_DIR_REQUIRED');
  const input = await deps.readTrustScorecardInput();
  const { report, publicSummary } = buildTrustScorecard(input, {
    withCompatibilityDepositEvidence,
    isPublicIancarPhotoProduct,
  });
  const dir = resolve(outDir);
  await mkdir(dir, { recursive: true });
  await deps.writePrivateArtifact(join(dir, `${dayStamp(report.readAt)}.json`), report);
  await deps.writePrivateArtifact(join(dir, 'summary.json'), publicSummary);
  console.log(JSON.stringify({
    schema: report.schema,
    readAt: report.readAt,
    metrics: report.metrics.map((row) => ({
      id: row.id,
      numerator: row.numerator,
      denominator: row.denominator,
    })),
    summary: {
      id: report.summary.id,
      numerator: report.summary.numerator,
      denominator: report.summary.denominator,
    },
    digest: report.digest,
  }));
  // 출처별 마지막 관측 신선도 — 보고서와 별개 한 줄(기존 출력·다이제스트 불변). 3일 넘은 출처는 경고로 올린다.
  const sourceFreshness = productSourceFreshness(input.legacyProducts, report.readAt);
  console.log(JSON.stringify({ schema: 'freepass-data.product-source-freshness/v1', readAt: report.readAt, sources: sourceFreshness }));
  for (const row of sourceFreshness.filter((r) => r.stale)) console.log(`::warning::PRODUCT_SOURCE_STALE source=${row.source} ageDays=${row.ageDays} count=${row.count}`);
}

export async function main() {
  const reader = createFirestoreCatalogCompatibilityReader();
  await auditTrustScorecardJob({
    readTrustScorecardInput: async () => reader.readTrustScorecardInput() as Promise<TrustScorecardInput>,
    writePrivateArtifact,
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`TRUST_SCORECARD_HOLD ${error instanceof Error && /^[A-Z0-9_]+$/.test(error.message) ? error.message : ''}`.trim());
    process.exitCode = 1;
  });
}
