# FreePass Data — NEXT START HERE

## 2026-12-19 PC1 공유 시트 머리글 정의를 11-19 심사방식 열 이동에 맞춤 (11-19부터 캡처 전부 거절되던 원인)

- 증상: F05 원천 줄 관측 15곳이 11-19 04:44Z부터 `SHARED_SHEET_CAPTURE_SERIALS_MISMATCH` 로 정지. 진단(#855 `--diagnose-mismatch`) 실행에서 칸 불일치 줄 대신 `INVALID_SHARED_SHEET_CAPTURE`(캡처 끝 구조 검증, shared-sheet-source.ts 머리글 지문 대조)가 먼저 나와 원인이 드러남(PC3 읽기 12-19).
- 원인: 시트는 대표 11-19 결정(결정 장부 «F05 입력시트 공급사 탭에 심사방식 열을 상품구분 바로 앞에 둔다»)대로 «심사»(36열)→«심사방식»(4열)로 바뀌었는데 `contracts/supplier-input-sheet-spec.v1.json` 의 `inputHeaders` 가 옛 순서였다(4~36열 33칸이 한 칸씩 어긋남, 37열 이후 같음, 12개 탭 동일).
- 변경: 규격 `layoutVersion` → `2026-11-19-screening-first`(74칸 그대로), `inputHeaders`·`summaryHeaders`·`vehicleHeaders`(35)·`policyHeaders`(39)에서 심사 칸 이동·개명, `columnWidths`·`valueFormats`·`dropdowns`·`dropdownPolicy.freeText`·`uiOwnership` 의 «심사» 키 → «심사방식»(값 목록은 그대로), 이전 양식은 `legacyLayouts["2026-10-04-no-account"]` 로 보존, 변경 기록 `screeningMove`.
- 코드: 차량번호 열을 `r[4]`/`values[4]` 로 박은 곳 2개(`buildSharedSheetBatch` 의 번호판 읽기, `withSupplements`)를 머리글 이름으로 바꿈 — 안 바꾸면 모든 행이 한 칸 밀려 상품구분을 번호판으로 읽는다. `sheet-blank-fill.ts` 의 `심사: screening_criteria` 매핑 키를 «심사방식»으로(안 바꾸면 모든 탭이 머리글 누락으로 건너뛰어짐). 이미 이름 기반인 곳(차량번호 링크 읽기 열, 카톡 소스 접수, 엔진)은 그대로 새 열 위치를 따라감.
- 시험: 열 번호·열 글자·layoutVersion 을 박은 시험을 머리글 이름 기반으로 바꿈. vitest 전체 4706 통과(2건 실패: 기존부터 dist 없음으로 실패하는 1건, 부하 때만 나는 불안정 1건 — 단독 실행은 통과), 노드 시험 통과.
- 남은 것(보류): ① 라이브 시트 «종합» 탭·서식·목록 칸은 읽지 않았다(summaryHeaders 는 입력 양식과 같게 둠). ② 시트에 배포된 차종 연쇄 드롭다운 스크립트(`shared-sheet-cascade-runtime.gs`)는 설정에 시작 열 6(F)이 박혀 있어 새 위치 7(G)로 다시 만들어 올리기 전까지 «머리글이 바뀌었다»로 멈춰 있을 수 있다(`build-shared-sheet-cascade.mjs` 로 재생성, 시트 쪽 반영은 대표 허용 대상). ③ 심사방식 목록은 이전 «신용조회·협의» 그대로 — 대표 11-19 표기 «무심사·소득확인·중신용» 과 다름, 별도 결정 대기. ④ PC3 운영 폴더(10-23 코드)에는 이 규격 파일 한 개와 위 소스 3개 교체가 필요(허용 묶음).

## 2026-10-28 PC3 원천 자리표시자 «-»·«—»·«미정» = 원천에 없음 (아이언 연료 빈칸)

- `SOURCE_PLACEHOLDER_TEXT`(domain/source-spec-validation) 하나: 아이카 시트 해석·`masterFuelFallback`·색 형식(ext/int_color)이 같이 쓴다. 자리표시자는 마스터 연료 보완을 막지 않고 색으로 채우지 않는다. 인승·구동·배기량 마스터 보완(`masterSpecFallback`)은 종전대로(«미정» = 있음).
- 아이언 8대 연료가 이것만으로는 안 채워진다: `vehicle_review_required` 가 true/없음이면 마스터 연료를 아예 찾지 않는다(`masterFuelOf`). false 를 세우는 길은 `identityFields`(MASTER_MATCH) 하나뿐이고, 이름 네 칸이 모두 빈 보류 문서에만 돈다 — 이름 정정 작업으로 이름이 채워진 이 문서들은 확정 경로가 없다. 2021 아이오닉 5 NE 는 차종 마스터 행(2022~)이 없어 확정돼도 연료를 못 찾는다.

## 2026-10-28 PC3 뮤카(RP035) 영업 GA 지급 — 잔가표 6차 차종 구분 (대표 10-28 «프로모션 차종은 150»)

- 선납: 국산 12개월 90만·24~60개월 120만 / 제네시스·수입·테슬라·카니발 하이리무진 12개월 100만·24~60개월 150만, + min(추가보증금×10%, 50만). 근거 `ledger:2026-10-28-mewcar-ga-fee-brands`, gnafit `pricing/policy-config-sixth·fifth-20261015.js`·`policy-20261011.js latestBrandPolicy`.
- 차종 구분은 `mewcarBrandClassFromSource`(maker·origin·sub_model/trim_name·model/car_name)로만. 테슬라·제네시스는 origin 이 비어도 PREMIUM(어느 쪽이든 같은 값), 그 밖에 origin 없음·국산/수입 아닌 값·maker 와 어긋남·차명 없음·이름 충돌은 `MEWCAR_BRAND_CLASS_REQUIRED`. 증거 입력으로 넘긴 구분은 버린다.
- 계약일이 2026-10-15(포함) 이전인 선납은 `MEWCAR_PREPAID_PRE_BRAND_RULE_CONFIRM_REQUIRED`(어느 차수 값인지 확인 필요). 분납(10-05 폐지 전 계약)은 옛 정액·상한 40만 그대로. 청구 1%·역마진 가드 그대로.
- 10-28 지급 계획(쓰기 0): products 에 RP035 상품 0건 → 전후 digest 동일(`3c555fad…`). 뮤카 상품이 products 에 들어오면 origin 칸이 있어야 계산된다.

## 2026-10-28 PC3 기본 회사 표준 수수료표 (대표 10-28 «계약서 써주는 업체는 우리 표준 수수료»)

- 기본 회사 8곳(`supplierPolicyAssignments.basicSupplierIds`)은 공급사별 특칙 없이 표준표: 출고 방식 미기재 신차렌트 = 선출고(차량가격 3%, 견적출고 명시는 그대로 합의 요율 필요), 비정형 기간은 청구도 지급처럼 가까운 짧은 표준 기간. 근거 표시 `ledger:2026-10-28-contract-writer-standard-fee`.
- 그대로 UNKNOWN: 차량가격 없음(VEHICLE_VALUE_REQUIRED), 표에 없는 2~11개월(RP030 6개월 4건), 웰릭스 발주. 역마진 가드(지급 ≤ 청구) 그대로.
- 10-28 지급 스냅샷 계획(쓰기 0) 전후: 기본 회사 UNKNOWN 88 → 88, 금액·상태 변경 0, 사유만 17건 «신차 유형 필요» → «차량가액 필요». 남은 UNKNOWN 은 차량가격 증거가 들어와야 풀린다.

## 2026-10-19 PC3 original117 — reviewed archived physical facts, default off

- `SOURCE_CYCLE_REVIEWED_SPEC_CORRECTIONS` accepts only explicit UID/supplier/current whole-correction digest/physical field allowlists (max 100). The current correction must remain verbatim in existing history and match its original reviewed binding. Nothing is inferred from names or registration dates. Plan-time conflict checks read exact current RAW cells/headers through the existing shared-sheet fact parsers, before master/spec gates can hide assertions. Missing or duplicated headers exclude that field.
- Existing source-cycle SOURCE_SPEC selection/cap, backup, fresh-source plan, CAS and readback fill only blank year/registration/fuel/displacement. Original RAW, correction/history, existing physical values, names, prices and contract locks remain preserved. A correction digest marker records adoption; no second writer or scheduler is added.
- Reviewed scope and live activation are pending. 4709 year conflict remains excluded; G80 missing model year remains unknown. Metadata persistence alone is not physical adoption or original117 completion.
- Validation: 452 tests PASS / 1 existing conditional SKIP across nine source/consumer-evidence suites; build PASS after fixing one test fixture type error. Exact-head review/CI and actual fresh-plan/readback remain pending.

## 2026-10-19 PC3 original117 — shared-sheet deposit evidence repair pending activation

- Five public products have explicit current shared-sheet `무보증` terms and stored zero, while readers use stale legacy RAW amounts or lack waiver evidence. Four other mismatches are contract locks and must remain preserved.
- Existing deposit helper now accepts shared-sheet term evidence only with matching source-engine mark/time, supplier/UID/plate, available product, unambiguous period, rent and stored zero, plus literal period-specific `무보증`. RP012/RP031 are excluded. Original RAW remains immutable; numeric zero alone is insufficient.
- Default-off `SOURCE_CYCLE_PROVENANCE_UIDS` selects exact reviewed missing-mark products for the existing fresh-source plan/CAS/backup/readback writer, under the existing rewrite cap and contract lock rules. This is not permission to run arbitrary UID repairs. Operational flags, source writes and ERP5 consumer deployment remain pending exact-head review and real readback. Original117 is not complete.

## 2026-10-11 15분 수집·정제·변경분 갱신 실행

- 2026-10-12 후속 수집 수수료 연결: 기존 승인 엔진 출력을 SourceIngestionStore lineage에 저장하고 소비처는 검증된 저장값만 읽도록 기존 application/job/schema/test를 확장했다. identity HOLD, 원문·후보와 정산 사람 입력은 보존한다. 계산값 권위는 APPROVED_ENGINE_DERIVED_NOT_SETTLEMENT이며 정책/입력 digest와 출처를 보존한다. 중복·변조·정책 변경은 UNKNOWN/null, 조회 재계산은 0이다.
- 검증: 94f4f84 WIP 이후 strictRequired 수정·악성 metadata 회귀 포함 4파일 전후 hash 고정 full 2504 PASS/18 conditional SKIP. build/architecture/data boundary PASS, 33 schema compile/15 standards tests PASS(전체 표준 상태 PARTIAL 유지). 실제 원문 prospective JSON 기본26/26·예외9/9·schema35/35·원문/후보/HOLD 보존35/35; 이는 운영 persistence 증거가 아니다. Claude schema 검토 ANSWERED/exit0; 출처 있음과 금액 확정은 별개이며 CALCULATED_APPROX는 저장 lineage validator가 허용하지 않는다.
- 절차: 최초 dirty-worktree Academy HOLD 뒤 편집한 오류를 clean WIP snapshot 보존 및 새 READY 후 복구했다. 최초 HOLD를 PASS로 세지 않는다. exact final commit/CI는 후속 PR에서 고정한다.
- 최종 통합 검증: origin/main 0e52d66e 결합 head efebbb2241068d95e1a4ab5702cbcf18d1bb275d에서 전체 2563 PASS/18 conditional SKIP, build/architecture/data-access/standards PASS. PR488 기존 작업선에 push 완료, Canon38156380552 SUCCESS. Core CI는 이 시점 미실행이므로 통과로 세지 않는다. 운영 쓰기0 유지.
- 실제 남음: DB쓰기/current promotion/readback0, 기존 sourceRun 새 lineage 없음, manual apply OFF/과거 계획 만료. fbc00404 소비처 reader pin 고정, 새 pin 인수와 AI-OPS wrapper 운영 연결 미완료. native15분 수집 실행 미확인. next_start_here: exact main 통합 → 같은 main 새 dry-run/백업·원문 대조 → 정확 운영 범위 직전 승인 → 기존 reviewed manual apply → 실제 Firestore/소비처 readback. 새 저장소·엔진·RTDB·IAM·자동화 생성 금지.

- 목적/정본: 대표 최신 직접 오더에 따라 Data는 원천 수집·정제·Firestore 상태/대여료 및 확정 기준별 수수료 최신화를 책임지고, 플랫폼이 직접 조회/출력한다. 기준 main `24fd7d15d31c12597c591f40cd54d4594ed3fea4`, academy data READY. 기존 수집/저장/수수료/품질 방에 겹치지 않는 실행 범위를 병렬 배정했다.
- 변경: 기존 `shared-sheet-daily.yml` 파일·WIF·writer 신원·환경 이름·감사 계약을 유지하며 15분 cron으로 변경하고 날짜당 1회 skip만 제거한다. 기존 concurrency, 최신 감사 가드, revision/멱등성, 비공개 증거 및 저장 readback은 보존한다. 신규 예약/신원/키/RTDB/중계 서버 없음.
- 실제 운영 효과: environment의 기존 `FREEPASS_DATA_SHARED_SHEET_DAILY=on`을 확인했으므로 main 반영은 예약 apply 빈도 변경이다. 최근 run `38098514945`는 전체 SUCCESS지만 capture/apply 단계 SKIPPED였다. 이를 수집 완료로 세지 않는다. GitHub 예약은 지연될 수 있어 15분 cron을 실제 15분 신선도 보장으로 표현하지 않는다.
- 검증: daily-writer 18 PASS, 기존 delivery-owner 15 PASS, canonical/runtime 포함 91 PASS/1 조건부 SKIP, build/diff-check PASS. 독립 검토 및 최종 CI는 실행 영수증으로 확인한다. 당시 운영 적용/새 회차 readback은 미완료.
- 남음: 상태/대여료 변경분 writer·영향받은 offer 수수료 재계산 연결 및 supplier-specific 기존 실행 경로 정합성은 해당 담당이 진행한다. 차량가격 기준 수수료는 확인된 차량가격 fact 없이는 추정하지 않는다. 사람 입력 보존·unknown/null 및 원천 실패의 마지막 정상값 보존은 유지한다.
- 22:03 연결 검증: `--operational-refresh`를 기존 scheduler plan에 연결하고 이전 VALID candidate/900초 freshness를 plan digest에 고정했다. apply는 계획만 사용한다. fresh unchanged/사람 대여료 보존/오래된 원천 차단/계획 변조 차단 4개 회귀 PASS, build PASS. 상태+대여료 통합 시험은 1개월 5% 근거가 FIXED로 저장되어 수수료가 갱신되지 않는 오류로 FAIL이다. 금액 담당은 기존 엔진의 계산 근거, 저장 담당은 commit 전 불일치 차단을 병렬 보완 중이다. 이 실패를 해소하기 전 PR467 draft/15분 활성화 HOLD, 운영 DB 쓰기 0. next_start_here: 해당 두 기존 담당의 immutable commit만 같은 작업선에 인수하고 통합 시험/독립 검토/CI를 다시 실행한다.
- 22:09 후속: 금액 `187c4ab`/왕복 회귀 `a5523e5`, 저장 commit전 FIXED 불일치 차단 `523bdc2`/legacy fixture `3295fb3`를 같은 PR467 작업선에 인수했다. 실제 job 상태·월료303→777/청구·지급15→39, 기존 차량가격 RATE 수수료 불변까지 66 PASS/build PASS. 이전 후보는 run별로 한번만 읽는다. 차량가격 fee readback은 쓰기 전 snapshot의 fee 전체(금액/계산/VAT/출처)를 정확 기대값으로 사용하며 기존 거래 receipt의 run/offer/revision/command 및 전후 economics 감사를 확인한다; 나머지는 기존 재계산 대사를 유지한다. 이전 최종 묶음 b399b8d2 전체2332 PASS/18외부환경SKIP. job 광역검토63051 TIMEOUT은 PASS가 아니며 좁힌32330은 ANSWERED/exit0: 결선 확인, bounded 보류 사유 구분 제안 반영; 타입/상태writer가 범위밖이라는 미확인은 build/통합 회귀로 보완했다. 금액·저장 독립검토 ANSWERED는 담당 원문으로 수령. 마지막 oracle 변경의 품질 독립 실행/최종 CI/main 및 실제 예약 회차 readback은 아직 남음.
- 22:14 재감사: f38d2efd 전체2341 PASS/18조건부 SKIP 및 exact-head Core/Canon SUCCESS·품질142 PASS 이후, UNKNOWN/NOT_APPLICABLE 정상 보존에도 재계산 oracle가 KNOWN을 기대하는 false HOLD를 품질 역할과 확인했다. 기존 receipt·전후 감사·전체값 대사 조건 안에서만 두 미확정 상태의 이전값을 정확 보존하며, 미확정을 KNOWN으로 주입하면 HOLD되는 actual-job 4회귀를 추가했다. 관련146 PASS; 임의금액/0원 채우기 없음. 최종 새 head의 build/전체/CI/품질 대조 후에만 main 통합하며 운영 쓰기0 상태를 유지한다.
- next_start_here: 독립 검토/최종 CI 및 정확 head로 기존 main 통합 → 새 schedule 회차의 실제 capture/apply/changed/noop/HOLD/readback 확인. 코드 롤백 기준은 위 main의 해당 workflow이며 데이터 복구는 회차 private plan/receipt와 기존 writer 경로로 별도 판정한다. `supplier-relay-iancar-15m` PAUSED를 임의 resume하지 않고 legacy writer와 canonical writer를 구분한다.

## 2026-10-11 수집·정제 책임 실행 — 색상 규칙의 기존 저장 lifecycle 연결

- 목적/대상: 대표 「너의 역할을 다해라」, 수집·정제·저장 범위만. 기존 PR451/f7ff3bc 작업선, academy data READY. 조회/공개 서버 추가 변경 없음.
- 변경: 기존 `ingest-shared-sheet-canonical.ts`의 계획·적용 경로에 색상 opt-in 연결. 계획 CLI `--include-supplier-colors`로만 v6 선택, 계획의 flag/ruleVersion/commandId와 digest 고정. apply는 검토된 plan만 사용하며 flag 재지정 거부. 기본 v5는 보존한다.
- 원문 보존: 기존 completed v5 source 회차에 v6 후보를 끼워 넣지 않는다. 같은 회차의 v6 후보가 없으면 `SUPPLIER_COLOR_REFINEMENT_REQUIRES_NEW_SOURCE_RUN`. 신규 capture/master 증거 및 기존 source-change 검토로 진행하며 unresolved master와 공급사 상태를 추정하지 않는다.
- 검증: 관련60 PASS/build/boundary/diff-check PASS. 기존 전체2156 PASS/16 SKIP 이후 immutable 회차 guard 회귀를 추가했으며 최종 전체 결과/독립 검토는 실행 기록 참조. 합성 저장 시험에서 원문 색상→후보 facts 연결 확인, 실제 운영 DB writes0.
- next_start_here: 기존 수집 담당은 최신 capture를 확보해 같은 CLI로 비공개 계획 작성; 단일 writer/원문·master·revision·백업·HOLD를 검증한 뒤 기존 apply/readback 진행. 운영 색상 저장 또는 전체 상품 연결 완료로 세지 않는다. 정책 정제·저장은 기존 담당이 계속, 새 저장 경로 없음.
- 최종 결정론적 검증: 전체2157 PASS/16 조건부 SKIP, 관련60 PASS 및 차량 정본 색상 저장 APPLIED 회귀 확인, build/arch/boundary/diff-check PASS. 첫 독립 검토 REVIEW_TIMEOUT(300초), 파일 한 개 전달 일관성 질문으로 좁혀 재시도 중. 검토 미완료는 PASS가 아니며 운영 적용은 아직 하지 않는다.
- 좁은 독립 재검토는 본문/exit0/ANSWERED로 전달 일관성을 확인. `getCandidate` guard의 `!`를 제거하라는 제안은 채택하지 않았다: 조회 ID는 v6 ruleVersion을 포함하는 새 candidateId이며 completed v5 run에는 그 ID가 없다. 반대로 바꾸면 v6 replay를 막고 v5 재작성 보호를 해제한다. 기존 v5 apply 후 같은 capture v6 plan이 쓰기 전에 거부되고 신규 capture 계획은 통과하는 회귀로 원본·실행 근거를 우선해 판정했다. 문자열 v6 상수 중복은 경미 잔여. 운영 적용/최신 원천 저장은 미완료.

## 2026-10-11 기존 조회 주소의 직접 읽기 전환 신호

- 대표 「여기로 접근하면 직접읽으라는 사인을 줘」: 기존 상품 GET catalog/catalog-compat/catalog-reference/internal-ai-reference 응답에 `X-Freepass-Read-Mode: DIRECT_FIRESTORE_REQUIRED`, `X-Freepass-Migration-Status: LEGACY_READ_PENDING_RETIREMENT`, 서버의 승인된 신원으로 직접 읽으라는 instruction과 전환 기준 Link를 추가했다. 인증 실패에도 신호는 표시하지만 인증·상태·본문은 변경하지 않는다. 사진·계약·정산 route에는 적용하지 않는다.
- 검증: gateway 101 PASS, build 및 diff-check 결과는 해당 커밋 실행 기록 참조. 운영 배포 전이므로 현재 온라인 응답에 신호가 나온다고 표현하지 않는다. 기존 route 종료/리다이렉트나 권한 변경 없음.

## 2026-10-11 플랫폼 직접 조회 전환 및 기존 상품 중계 폐기 결정

- 목적/대상 revision: 대표 「수집 정제만」「각각 파이어스토어 조회」「기존거 다 폐기」. 기준 `025eb8b`, 기존 PR #451 작업선 유지. academy data READY.
- 변경: 기존 Commercial Data Catalog에 Data=수집·정제·저장 / 플랫폼=직접 읽기·조회·출력 경계를 반영했다. 옛 상품 조회 API·중계·중복 reader·legacy fallback은 폐기 대상으로 확정하고 신규 연결은 추가하지 않는다. RAW·사람 입력·계약/정산 write는 삭제하지 않는다.
- 실행: 기존 조회·소비처 담당 방에 직접 reader 구현/정본 대조/실제 출력 검증/옛 호출 제거를 전달했다. 새로운 방·수집기·저장 경로 없음.
- 검증/남음: 문서 경계 변경이며 운영 코드 삭제, DB 쓰기, IAM 확대, 소비처 배포는 아직 없다. 중앙 gateway에는 상품뿐 아니라 계약·정산 기능이 공존하므로 서버 전체 제거 금지. PR #451 canonical coverage 및 전수 스캔은 미완료이며 직접 reader를 그대로 고빈도 운영 활성화하지 않는다.
- next_start_here: 조회 담당의 소비처별 실제 호출점과 직접 read 결과를 회수하고 같은 정본/revision을 대조한다. 검증된 소비처의 옛 호출/fallback을 제거하고 마지막 의존 소비처 전환 후 중앙 상품 route/중계 코드를 삭제한다. 전환율은 실제 소비처별 증거로만 보고한다.

## 2026-10-11 수집·정제 집중 — 원문 대조 및 색상 누락 보완

- 목적: 대표 「수집 정제만 잘해둬봐」「ㄱㄱ」. IAM 설치와 소비처 배포는 이번 범위 밖. 기존 PR #451 작업선에서 원문 정제 adapter만 확장, 새 수집기/컬렉션/저장 경로 없음. academy data READY, 기준 `f5f8d3a`.
- 원천 고정: 중앙 SourceIngestionStore 현재 head의 관측시각 2026-10-11 07:00:12 KST. RAW 175 = 후보 175, sourceRecordId 중복 0, 후보↔RAW fingerprint 연결 불일치 0. 원천 신선도를 오늘 현재까지 갱신했다고 표현하지 않는다. 차량 정본 중복판정 126, 연식·등록연도 불일치 23 등 기존 HOLD는 추정으로 해소하지 않았다(분류 중복 가능).
- 발견/변경: 원문 외부색상 170 / 내부색상 167 칸이 populated지만 후보의 exteriorColor/interiorColor KNOWN은 각각 0. `normalize-shared-sheet.ts`에서 두 supplier 원문 텍스트를 독립 source fact로 보존하고 각 셀 lineage 추가. 색상 코드·별칭·차종 추정 없음. 빈칸 MISSING, 확인 placeholder REVIEW_REQUIRED. ruleVersion 5→6으로 이전 immutable candidate와 구분.
- dry-run: 기존 RAW 175건을 메모리에서 색상만 재판정. 외부색상 KNOWN170/MISSING5, 내부색상 KNOWN167/MISSING8, RAW digest 불변, writes0. 전체 candidate의 master 승인 또는 canonical 승격 결과가 아니다.
- 검증: 관련 86 PASS, 전체 2154 PASS /16 SKIP, build/boundary/diff-check PASS. Claude 독립 diff 검토 결과는 후속 기록 참조. 운영 원문·후보·canonical 쓰기 및 시트 변경 없음.
- next_start_here: 기존 SourceIngestionStore 수집 lifecycle에서 ruleVersion6을 채택하고 최신 원천 및 sealed master를 고정해 기존 ingest plan으로 준비한다. 과거 후보 덮어쓰기/오류 줄 삭제/일괄 마스터 추정 금지. 이 색상 dry-run을 운영 반영 완료로 세지 않는다.
- Claude 검토 본문/exit0/ANSWERED의 두 지적을 반영: 색상 placeholder는 field-level REVIEW_REQUIRED만 기록하며 candidate 전체 issues에 추가하지 않음. 기존 default normalizer/5와 candidate ID/lineage는 유지하고 `{includeSupplierColors:true}`를 명시한 경우에만 normalizer/6 후보 생성. 운영 기본 활성화는 아직 안 됐으며, 동일 fingerprint fact 재적재 plan을 검토하기 전 daily 기본값을 바꾸지 않는다. 수정 후 관련58 PASS/build PASS.

## 2026-10-11 Firestore 직접 내부 조회 — 구현과 운영 연결 구분

- 목적/대상 revision: 대표 직접 요청 「Data가 Firestore에 쓰고 각 서비스가 직접 읽기」. 기준 main `1e1ea6894def6bebd3abe4d231471f3153ffdfea`, 작업선 `work/freepass-data/firestore-direct-read-20261011`.
- 재사용/변경: 기존 `query-canonical-by-plate.ts`, `withSharedSheetCatalogAccess(false)`, 중앙 Firebase target/store를 확장. 새 DB·컬렉션·Firebase app·계산 엔진 없음. 직접 진입점 `queryFirestoreByPlate(plate)`는 Cloud Run을 거치지 않고 실행 프로세스의 승인된 ADC로 Firestore를 읽는다. 접근 로그는 메모리 전용이며 durable audit/업무 쓰기 0. 내부 서버 전용이며 브라우저·익명 공개 계약이 아니다.
- 출력: product/offer/asset ID와 revision·상태, 기존 차량 사실·기간별 가격·보증금·저장된 청구/지급 수수료. 수수료 중복 또는 기간/대여료 근거 불일치는 UNKNOWN/null. 읽으면서 재계산하거나 legacy 데이터로 fallback하지 않는다.
- CLI: `npm run query:canonical-by-plate -- --direct --firestore --plate-file <private-input> --local-output <private-output>`. `FIREBASE_PROJECT_ID=freepasserp5`와 소비처 자신의 승인된 읽기 신원이 필요하다. 결과는 기존 private artifact 가드로 저장소 밖에만 기록한다. 프로그램 내부 호출은 반환 객체로 받으며 전체 payload stdout 경로는 없다.
- 검증: build/architecture/data-access-boundary PASS, 전체 Vitest 2150 PASS / 16 SKIP(추가 CLI 회귀검사는 후속 실행 결과 참조). 실제 중앙 direct 조회는 정상 응답했으나 앞서 reference 조회에서 확인한 차량의 canonical asset/offer/term 일치 건수는 0이었다. 따라서 연결 완료/전체 상품 조회 완료가 아니다.
- 추가 검증: CLI 가드 포함 관련 55 PASS. 기존 Cloud Run 설정의 F04 연결값을 출력/복사 저장 없이 프로세스 환경에 적용하여 economics dry-run 재실행 성공: 저장 Offer 160, 변경 예정 158, writes 0. 양쪽 수수료 각각 미확정 사유: 신차 subtype 79, 기간 정책 30, 보증금 tier 2. 적용하지 않았다.
- 남음: 정제 데이터 canonical 저장 coverage와 identity 대조, 기존 ingest/canonicalization 및 `recompute-offer-economics.ts`의 reviewed plan/revision/audit/readback 적용, 소비처별 직접 reader 연결·최소 IAM·배포. 일반 inventory 진단은 DATA_ACCESS_AUDIT_UNAVAILABLE로 중단. 이를 성공으로 세지 않는다. 실제 DB/시트 쓰기·IAM 변경·배포 없음.
- next_start_here: 기존 ingest shared-sheet canonical / recompute offer economics의 private plan과 저장 원천을 고정한 뒤 coverage를 대조한다. 운영 reference 데이터가 존재한다는 이유로 canonical 저장을 완료로 간주하지 않는다.
- 독립 검토: 첫 광역 호출 REVIEW_TIMEOUT, 좁은 파일 검토는 본문/exit0/ANSWERED. 기존 fee 계약과 중복된 판정 및 전체 stdout 민감정보 노출 지적을 모두 반영했다. `toInternalFeeLookup`에 대여료 근거가 양쪽 모두 있을 때만 mismatch 검사를 추가하고 출력도 해당 계약으로 통일했다. 선택 가격근거 없는 이전 저장 문서는 보존한다. 전체 stdout 제거, 기존 private output 보호 유지. 전수 스캔 성능 지적은 미해결이며 서비스 고빈도 경로의 활성화 전 indexed read가 필요하다. 저장 sample direct read asset1/offer1/term3 성공, fee UNKNOWN3; 계산해 채우지 않음.
- 최종 코드 `ccf1cf8` / PR #451(DRAFT). 최종 전체 검사 2152 PASS / 16 SKIP, build/architecture/boundary/diff-check PASS. 수정 후 좁은 Claude 재검토도 본문/exit0/ANSWERED: 두 지적 수정 확인, 해당 범위 남은 치명 문제 없음, 전수 스캔 성능은 잔여. 운영 완료 판정은 아니다. 정본 저장 담당과 AI-OPS 지휘에 같은 PR/coverage/남음을 전달했다.
<a id="data-start"></a>

### 공통시트 상품행 조회 기준 — 2026-10-11 사용자 직접 결정

- 각 공급사 탭의 비어 있지 않은 입력행은 상품 한 건이다. 내용·차종·차량번호가 같아도 별도 행이면 별도 상품이며, 번호 미정은 상품이 없다는 뜻이 아니다. 상품행 수와 실물 자산 대수는 분리한다.
- 기존 SourceIngestionStore의 현재 head RAW/candidate → 기존 private reference/ERP catalog-compat 경로를 재사용한다. `REJECTED` 또는 신원 HOLD는 정제된 가격조건·원자값까지 숨길 이유가 아니다. 상태·정제 불확실성·판매목록 판정은 각각 보존한다.
- `CURRENT_SOURCE_ROW_PRODUCT`의 `productId`는 현재 원천의 탭·행 위치 포인터이며 영구 상품 UID가 아니다. `observationId`는 run/RAW/fingerprint에 귀속된 불변 관측 ID, `vehicleAssetId=null`은 실물 자산 연결 미확정이다. 기존 `LEGACY_PRODUCT`와 합산해 실물 대수 또는 최신 원천 상품 수를 주장하지 않는다.
- 조회/출력은 [READ-RUNTIME](READ-RUNTIME.md)의 공통시트 원천행 계약을 따른다. 응답 `data` 한 곳만 상품 카드로 출력하며, sourceSnapshot은 원천행 분모·반환 수·관측 시각·원천 범위용이다. 원문 자유문장·서류 가능 열은 비공개 사유로 대응하고 값은 반환하지 않는다.

## 2026-10-01 이안카 수정 API 재반영 요청 — NOT PUBLISHED / HOLD

- 최신 사용자 결정(예약): `RESERVED`는 공통 표시 **계약중** / 호환 status_kind **선점**, available=false. 원천 RESERVED를 보존하며 실제 계약 생성/계약락 설정은 하지 않는다. 기준 revision `f4a3cac`; 기존 ONE adapter/test/API 계약만 확장했다. `projectIancarOneReservation`은 표시 helper이며 아직 발행 writer에 연결되지 않았다. 전량 수집·정책 변환·ERP/F01/F86 readback HOLD는 그대로이며 next_start_here는 아래 publication 준비 경로다.
- 예약 규칙 검증: 전용28 PASS/build PASS/diff 검사 통과. 독립 Claude ANSWERED/exit0는 원문 보존·available=false·계약 사실 미생성에 동의했고 행 stale 의존을 지적했다. capture.readyForRawIngest와 envelope stale로 수정하고 실제 list parser 및 provider stale=false인데 시간 만료된 응답 차단 회귀를 추가했다. 수정 후 Claude 재검토는 미실행이며 테스트를 실반영으로 확대하지 않는다.

- 목적: 사용자 최신 지시는 수정된 ONE API를 ERP와 F01/F86 두 시트에 반영. 재노출 지시는 받았지만 원천 전량·요금 변환·소비처 대사 완료로 확대하지 않는다.
- 대상: main `553791243e5464d577a6cd7016f6d416c0d9b12d`; 이번 준비 변경은 기존 adapter/job/test 확장이다. Academy 처음 revision mismatch HOLD는 기존 registry-refresh 원격 관측으로 해소했고 READY receipt를 확인했다. 신규 adapter/writer/scheduler는 만들지 않았다.
- 확인: API 110대 차량번호 유효/중복0, 기존 RP031 301문서의 고유 차번호301 중 exact match89·신규21. 관측 상태 AVAILABLE102/RESERVED1/UNAVAILABLE5/PREPARING2. list/details/availability의 `synced_at`과 `stale`를 각각 보존한다. 존재하지 않는 차량의 rates는404였으며 요청 경로 귀속만으로 provider-echo와 같은 등급을 선언하지 않는다.
- 준비 코드: `collectIancarOneFullFacts`는 차량번호·ID·상태·요금 기간/거리/통화/VAT/보증금/조건버전·중복 조합과 시작/끝 inventory를 검사한다. 고정3 worker이며 503/429를 성공으로 숨기지 않는다. `--full-facts`, `--save-private`는 읽기/비공개 증거 보존용이고 상품·시트를 쓰지 않는다. 관측 시각은 RAW에 보존하되 provider fingerprint에서 제외한다.
- 원천 실패: 첫 전량 수집은 `IANCAR_ONE_DETAIL_AVAILABILITY_DRIFT`로 종료. 후속110대 상세/availability 대조 중 원천이 `02:14:28.979Z`→`02:29:35.599Z`로 갱신됐고, stale 응답이 AVAILABLE을 UNAVAILABLE로 내렸다. 이 mixed-window 결과를 공급사의 영구 재고 오류로 확정하지 않는다. 새 시각 전량 재시도는25대 진행 후 HTTP503으로 실패(requestId `7cc85252-38f9-48e3-95e0-a32a28132623`). 이후 좁은 표본 상세/availability/rates는 정상으로 회복됐지만110대 전량 성공의 증거가 아니다.
- 검토: 최초 로컬 Core는 본문/exit0이 있으나 ANSWERED receipt 없는 구버전 실행기여서 정식 게이트 통과로 세지 않는다. deploy Core 좁은 검토는300초 REVIEW_TIMEOUT. 함수 범위 재검토는 본문/exit0/ANSWERED를 받았고 captured_at 체크섬 churn과 full-facts 재고 권한 혼합을 지적했다. 요청시간 fingerprint 제외 회귀와 rates/조건/사진 권한만 선언하는 별도 `:full-facts` sourceId를 반영했다. rates coverage는 UNKNOWN이며 재고 FULL+COMPLETE head를 대체하지 않는다.
- 최종 좁은 재검토: 수정3항목에 대해 본문/exit0/ANSWERED, 준비 코드만 PASS·ERP/시트 NOT_DONE을 확인했다. 전용23검사 PASS, 최종 전체 check 1097PASS/14SKIP·build PASS. SKIP과 테스트를 운영 반영 증거로 세지 않는다. 새 Firestore 재조회는301건/listable0/출고불가301, ERP `?p=RP031` HTTP200/count0이었다.
- 남음: 전체 source window 성공, rates scope/완전성 근거, 월/연 약정거리 손실 없는 consumer mapping, 기간별로 다른 보증금 출력, 정책 조건별 provenance, API 전용 reviewed compatibility applier와 새21대 stable identity, 기존 RP031 ingest exclusion 유지한 snapshot guard 개정, ERP·각 채널·Admin·F01/F86 실제 readback. 현재 products/정책/시트/운영 workflow 쓰기0, 삭제0. 기존 재고 비노출 유지.
- next_start_here: 기존 `src/adapters/iancar-one-api.ts`/`src/jobs/collect-iancar-one-api.ts`의 full-facts read를 새 fresh window에서 재검증. source와 rate table capture가 성공하기 전 withdrawal guard를 제거하거나 옛 Sheet 재고를 복원하지 않는다. API key는 Secret Manager에서 프로세스 메모리로만 읽는다. 재수집 성공 후에만 verified raw evidence를 바탕으로 publication 계획을 독립 검토한다.

## 2026-10-01 사용자 지시 — 이안카 API 검증 전 임시 노출 중단

- 목적: RP031 이안카만 ERP/Admin 판매 노출과 F01/F86 출력에서 중단. 원본·계약·다른 공급사는 삭제하거나 초기화하지 않는다.
- 대상 revision: Data main `291cfb0` 위 최소 변경. ERP4 bridge main `a5011619ad3ecf5e02df5f6916fca384d5dd5fc8`는 RP031 ingest 제외와 과거 스냅샷 재발행 차단을 반영했다.
- 실행기: `src/jobs/withdraw-iancar-publication.ts`. 기본 DRY RUN. 정확한 Firebase target, 301건/노출223건/계약락0, 비공개 원본 백업+재읽기, updateTime 원자 거래, 전체301건 비노출 readback을 요구한다. 변경은 노출 관련 6필드만, 삭제0/금액변경0.
- 검증: 독립 Claude 검토 ANSWERED(전체 최초 요청은 TIMEOUT이며 합격 아님). build/전체 check 통과, 회귀 8건 통과. 프로젝트 target 명시 검사 보강. 적용 후 실패는 자동 재실행/복원이 아니라 현재 상태 재조회한다.
- 운영 적용: 실행 중 회차 `36797976786` 취소·종료 확인 뒤 one-shot `a8676cf1-9f32-48b7-a8b4-6ffa0a85b625` 적용. 원본301 백업,223 노출 중단,삭제0/계약변경0. 새 조회301/301 출고불가·listable0. 비공개 백업은 사용자 `.codex/private/freepass-data-iancar-withdrawals/`에 있으며 원문은 Git에 없다.
- 소비처 관측: ERP 공개 `?p=RP031`와 eancar 채널 HTTP200/count0. 등록11채널 plain/uniplan/freepassmobility/haheoho/eancar/chashoong/krautoplan/withautoplan/ksautoplan/carping/siauto 각각 HTTP200/이안카0(일시503은 실패로 기록하고 직렬 재조회). Chrome 인증된 Admin 이안카 검색은0대·조건에 맞는 차 없음, 기존 접수472건 보존.
- 최종 검증 revision: Data `b552696032ea05de8f0febd3c2ec52df3005d453` 전체 check 1090PASS/14SKIP. ERP4 workflow `a5011619ad3ecf5e02df5f6916fca384d5dd5fc8`, engine pin `e6727ff04fcf98380701fa6360c36f313e0e321f` 유지.
- 시트 적용 완료: 준비 `36798258460` SUCCESS → 해당 ready_run_id로 apply=true/ALL `36799142438` SUCCESS. 원자↔F01↔F86 대조·사진 링크 감사 통과. 커넥터 새 조회에서 두 상품리스트 `10.01 10:01 상품리스트 211대`, 공급사 `BQ2:BQ232`/`BQ2:BQ242` 실제211행·이안카0. F86 이안카223대 projection 탭 제거, 나머지18탭 유지. 원본301과 복구 백업 유지; 원천 데이터 삭제 아님.
- 실제 화면 확인: 인증된 Chrome F01/F86 표시·탭·헤더·표준/레트로 유지, Admin 이안카 검색0대. 긴급 snapshot-only 추가 경로는 검토 중 준비 회차가 완료되어 반영하지 않았으며 현 main 변경으로 계산하지 않는다.
- 현재 단계: 이번 RP031 임시 노출 중단은 원자·ERP/11채널·Admin·F01/F86 readback 완료. API 연동 완료 또는 새 API 재고 공개 완료라는 뜻은 아니다. 준비 과정의 통상 원천 갱신은 아이카83→84,픽업157→156을 반영했으며 다른 공급사 전체 셀 불변을 주장하지 않는다.
- next_start_here: RP031 노출/기존 Sheet 수집 제외와 과거 스냅샷 차단 유지. 재노출은 API 차량 식별·요금 범위·신선도 검증 및 별도 사용자 지시 이후만. 먼저 current main/workflow pin과 현재301건 비노출을 재조회한다.
- 미완 API full-facts 변경 3파일은 `C:\dev\worktrees\freepass-data-commission-audience-20260930`에 보존, 현재 main에 반영하지 않았다. 공급사 원문이나 비밀키는 Git에 저장하지 않는다.

## 데이터 업무 시작점 — 사람·AI 공통 안내

현행 상품 시트 소비처는 대표 2026-10-08 지시로 **F01 하나**다. [시트 현행 규격](F01-F86-SHEET-SPEC.md#현행-발행-대상--대표-2026-10-08)과 기계 정본 `publication.activeWorkbooks`, 아래 2026-10-08 실회차 이력을 먼저 확인한다. 과거 F86 발행/교차대사를 이번 완료 조건으로 재적용하지 않는다. ERP·화이트라벨·Admin의 별도 연결·정합성 증거는 계속 필요하다.

**프리패스 데이터를 이해하거나 이어서 작업할 때는 이 절부터 읽는다.** 이곳은 문서와 증거를 찾는 고정 안내이며, 아래 날짜별 기록은 당시 관측·변경 이력이다. 최신 사용자 지시와 현재 원천/코드가 과거 기록보다 우선한다.

처음에는 다음 세 가지만 확인한다.

1. **값의 뜻:** [상품·정책 의미 사전](COMMERCIAL-DATA-CONSUMER-ROLLOUT.md#policy-dictionary)에서 단위·기준액·주기·자격·예외를 읽는다. 같은 10도 10원/10만원/10%일 수 있으므로 숫자만 해석하지 않는다.
2. **업무와 정본:** 아래 질문별 안내에서 담당 문서를 고른다. 코드·계약은 GitHub, 현재 업무값은 지정된 운영 원천, 화면 전달 여부는 해당 소비처의 실제 응답이 근거다.
3. **현재 확인 범위:** 아래 미해결 항목과 해당 업무의 최신 handoff를 읽고 revision·관측 시각·검증 범위를 확인한다. 문서가 있다는 것과 데이터가 정확하다는 것은 별개다.

AI의 저장소 진입 순서는 [AGENTS.md](../AGENTS.md)를 유지한다. 업무 지식을 복제한 새 안내·사전·원장을 만들기 전에 아래 기존 정본을 확장할 수 있는지 확인한다.

<a id="data-reading-map"></a>

### 무엇을 알고 싶은가 → 어디를 보면 되는가

| 질문 | 먼저 볼 정본/안내 | 확인할 증거와 경계 |
|---|---|---|
| FreePass Data 전체 업무는 누가 배정하고 담당은 어디서 확인하는가? | 아래 「현행 단일 담당 책임맵 — 2026-10-09」 | 지휘가 파일 owner·통합 순서를 확정. 기존 Work/PR를 RESUME하고 공유파일·운영 writer를 중복 생성하지 않음 |
| 공급사 정책을 전체 상품·기간에 적용하고 수수료 coverage는 어디서 읽는가? | [공급사 단위 일괄 적용](READ-RUNTIME.md#공급사-정책-한-번-정의--상품기간-전체-적용-2026-10-28), [Admin 내부 기간별 경제조건](READ-RUNTIME.md#admin-내부-기간별-경제조건--2026-10-03) | 기존 확정 규칙 한 곳·공급사 배정 공통화; 공급사 범위 계획→검토→저장 되읽기. 소비처는 저장값 읽기 |
| 프리패스 수수료와 공급사/영업채널 연동은 어떻게 다른가? | [수수료 연동 기준](READ-RUNTIME.md#수수료-연동-기준--사용자-결정-2026-09-30) | 기본은 지급수수료. 상대별 helper PREPARED, 외부 API와 scope 연결은 미구현 |
| 상품·정책의 숫자와 문구가 무슨 뜻인가? | [Commercial Data Catalog](COMMERCIAL-DATA-CONSUMER-ROLLOUT.md#policy-dictionary) | 72항목 의미. 공급사별 실제 값·예외·효력일은 원천으로 대조 |
| 접수·계약·인도·수수료 정산은 어떻게 연결되는가? | [업무 데이터 연결 지도](BUSINESS-DATA-CONNECTION-MAP.md) | ID/버전/스냅샷 관계와 업무 소유권. 실제 계약 확정·수금·지급을 별도로 확인 |
| 어떤 데이터가 있고 어떤 경로로 접근하는가? | [데이터 도메인 카탈로그](DATA-DOMAIN-CATALOG.md), [접근 Gateway](DATA-ACCESS-GATEWAY.md) | 제공 상태·권한·계약과 조회 영수증. 내부 collection 경로를 공개 계약으로 사용하지 않음 |
| F01/F86·ERP·화이트라벨·Admin에 잘 전달되는가? | [소비처별 사용 계약](F01-F86-ERP-PUBLICATION-CONTRACT.md), [소비처 런타임](ERP5-CONSUMER-RUNTIME.md) | 소비처별 release/snapshot·필드·실제 readback. 한 곳 성공을 전체 성공으로 확대하지 않음 |
| 공통 입력 UI와 수정 소유권은 어디에 고정됐는가? | [공급사 RUNBOOK](SUPPLIER-INPUT-SHEET-RUNBOOK.md) | supplier-input-sheet-spec.v1.json uiOwnership; 입력·머리글·종합·helper 소유권, 관리자 우회/자동 감시 HOLD |
| 시트 모양·열·숨김 규칙은 무엇인가? | [시트 규격](F01-F86-SHEET-SPEC.md), [실행 runbook](F01-F86-SHEET-RUNBOOK.md) | 기계 정본 `contracts/f01-f86-sheet-spec.v1.json`. 표시 검사는 원천 최신화 검사가 아님 |
| 공급사 수집 공통 규격과 공급사별 차이는 어디서 보는가? | [FreePass Data 원본 직접 수집기](NATIVE-SOURCE-COLLECTOR.md#common-supplier-adapter-contract--2026-10-02), [직접 연동 5곳 점검](NATIVE-SOURCE-COLLECTOR.md#supplier-direct-status) | 공통 RAW 계약과 공급사별 요금/사진/계산 입력·Scheduler 설계. 10-03 관측은 당시 증거이며 native transport·운영 전환 완료가 아님 |
| 원본을 어떻게 읽고 오류·갱신을 확인하는가? | [ERP5 캡처](ERP5-SOURCE-CAPTURE.md), [Source run 안전 규칙](SOURCE-RUN-SAFETY.md) | readTime·digest·전체 범위·갱신 run·accepted head. schedule/종료 성공만으로 최신성 판정 금지 |
| 어디까지 구현·운영되었고 무엇부터 이어가는가? | [Implementation Status](IMPLEMENTATION-STATUS.md), 이 문서의 업무별 날짜 기록 | CODED/TESTED/PERSISTENCE/DEPLOYMENT/CUTOVER를 구분. 현재 main·진행 PR과 대조 |
| 프로젝트 책임과 설계 기준은 무엇인가? | [승인 Architecture v2](ARCHITECTURE-V2-APPROVED.md), [Issue #24](https://github.com/freepass-creator/freepass-data/issues/24) | 설계 기준과 최신 도메인 소유권 결정 구분. 과거 charter를 후속 승인보다 우선하지 않음 |

### 현행 단일 담당 책임맵 — 2026-10-09

대표 최신 오더의 안전한 구현·검증까지 EXECUTE한다. 아래 담당은 새 writer나 운영 권한을 만들지 않는다. 중첩 파일은 지휘가 단일 owner를 확정하며, 구현자가 자기 PR 병합·운영 배포를 하지 않는다. 다른 제품 저장소는 수정하지 않고 기존 담당에게 근거와 최소 처방을 전달한다.

| 담당 채팅 | 책임 / 경계 |
|---|---|
| 지휘 | 작업 배정·파일 owner·통합 순서·main/배포 조정. 운영 실행의 실제 승인·안전 게이트는 별도 확인 |
| 수집·연동 | 공급사 직접 원천·transport/parser·RAW 캡처와 accepted source head. 종합 탭은 원천 근거 제외 |
| 차종마스터 | 대표 승인 차종 기준과 master ID/제원 매칭. 규칙 임의 변경 금지 |
| 금액·수수료·정책 | 기간별 대여료·보증금·청구/지급 수수료 계산 및 기존 조회 수정 Work. PR408 구현 owner 유지 |
| 정본·저장 | RAW→Canonical 식별자·기간·provenance·저장 불변식. 기존 ingestion/store 경로 재사용 |
| 조회·소비처 | API 계약·Projection/Release와 등록 소비처별 실제 readback. PR408 구현과 겹치는 파일은 지휘 조정 전 수정하지 않음 |
| 사진·색상 | 차량별 원천 사진 전체·색상 provenance와 실제 이미지 접근 검증. URL 존재와 이미지 성공 구분 |
| 정산원장 | 접수/계약/정산 동일 ID 대사·사람 금액·산출근거·감사 이력 보존. 미확정을 0원으로 만들지 않음 |
| 품질·검증 | 독립 읽기 전용 최종 게이트 및 이 문서 stable guide 단일 편집 owner. 다른 담당은 이 파일 동시 편집 없이 지휘에 기존 결과 제출 |

### 통합 검증 목록 — 코드·운영·소비처를 분리

문제별 기존 기록에 `발견 원천 / 영향 대상 / 단일 수정 owner / 정본·파일 / 현재값·기대값 / 재현 / 최소 처방 / 회귀 / 운영 readback / 완료 여부`를 남긴다. 별도 보고 원장을 만들지 않는다. 각 구간은 same ID·정확한 term key(기간/주행거리/반납·인수)·sourceRun·digest·revision·observedAt으로 대사한다.

| 구간 / 우선 문제 | 완료 증거 / 안전한 다음 처방 |
|---|---|
| 원천→RAW→accepted head | 공급사 직접 탭 또는 ERP의 최신 범위·관측 시각·run/digest가 일치. stale/partial이면 수집 담당이 기존 캡처·승격 경로를 수정·재검증하며 과거 성공 run으로 최신성을 대신하지 않음 |
| RAW→Canonical→Projection | 같은 ID/term의 누락·중복·단위·null/0·원문 보존 대사. 숫자 0만으로 무보증 확정 금지; 명시 근거와 ZERO 상태 확인. alias 가격행과 고유 조건·상품·차량 대수를 구분 |
| 무보증 검색 / PR408 | 정확 head 테스트·schema·CI와 별도로 배포 image/revision 고정 후 실제 인증 조회. ANY_TERM/ALL_TERMS·일부 기간 유료/UNKNOWN·0 falsey·빈 결과·잘못된 필터·권한 오류 재현. Kakao/internal 성공을 ERP/화이트라벨 전체 완료로 확대하면 FAIL |
| 손오공 사진·색상 | 공급사·상품 유형·차량 ID로 모집단 고정, 모든 사진과 원문 색상 대사. 이미지별 HTTP/content-type/실제 접근 확인; 대표 1장 성공은 전체 성공이 아님 |
| 정산 사람 입력 | 동일 계약 ID의 금액·산출근거·취소·중복·UTC/KST 날짜·원문 format·감사 이력 재조회. 지정 정정 밖의 사람 입력 삭제/덮어쓰기 금지. 원본 freshness와 API schema 성공 분리 |
| Projection→Release→실제 API | manifest/ACTIVE pointer·source digest·배포 immutable image가 연결되고 실제 응답 revision/내용 일치. mock/schema/CI는 운영 증거가 아님 |
| 등록 전체 소비처 | 현재 registry 기준 ERP·화이트라벨 각 채널·Admin·Sales·Estimate·Kakao·내부 AI 및 현행 F01을 개별 대사. 미연결/미검증은 UNVERIFIED/HOLD로 남기고 owner에 최소 처방 반환; F86 재발행을 완료 조건에 넣지 않음 |

각 판정은 `PASS / FAIL / UNVERIFIED / HOLD`와 심각도·실제 소비처·재현 절차를 포함한다. Claude CLI FAILED는 별도 미통과이며 Codex 검증을 Claude 통과로 표기하지 않는다. 변화 없는 재호출·계정 변경·앱 우회 금지. 정해진 범위에서 중대 오류 0·필수 검증 미통과 0일 때만 전체 완료이며, 안전한 코드 수정·dry-run·백업/롤백 준비는 계속하고 실제 고위험 실행 blocker만 분리한다.

문서 반영 기준: 원격 main `6faca67627a7df884587eb4294a5aa12d58a4fbe`, 기존 PR408 head `7858692e923b4e1603235860d40f5e6caa54943b`, academy document READY `2026-10-09T08:22:58.734Z`. 기존 안내 확장(REUSE_EXACT), 운영값·원장·시트·배포 변경 없음. next_start_here: 각 담당 exact revision 결과 → 같은 source 증거 독립 대사 → 지휘의 통합/배포 게이트 → 등록 소비처별 readback.

#### 통합 대사 checkpoint — 2026-10-09 17:58 KST

아래는 통합 준비 목록이며 main/운영 완료 선언이 아니다. 기준 main `6faca67627a7df884587eb4294a5aa12d58a4fbe`; 재개할 때 head와 CI를 다시 확인한다. 같은 stable guide를 확장하며 새 manifest 파일·원장을 만들지 않는다.

| 단일 owner / 고정 revision | 소유 파일 범위 / 현재 검증 | 통합 선행조건·운영 남음 |
|---|---|---|
| 수집 `772a2fa`(이전 `cdae2d2`) | 기존 supplier reader/job/전용 테스트; 최신 revision의 독립 검증 미완 | 최신 캡처 171 sourceRecord ID와 master snapshot을 맞춤. 변경13/보류158 및 분류100/5/18 대100/23의 기준 차이는 동일 ID 대사 전 오류/성공으로 확정하지 않음 |
| 마스터 `6bf6070babd95e866378e80e2506ebc57c5dc773` | vehicle-identity-inputs/resolution·전용 테스트; 독립13 PASS | snapshot digest·master/trim ID pair·alias 모호성 검증 후 source 변경13과 대사. reference/gateway 직접 수정 금지 |
| 금액 PR408 `c3006d2b431fce1a2b30088cef51f6e292f2ed97` | reference builder/gateway·두 schema·전용 테스트; core/canon SUCCESS | stable guide 커밋57fb2dc 포함. 최신 head 재검증→지휘 통합→운영 인증 필터 readback. 배포 전 검색 성공 주장 금지 |
| 정본 PR411 `d5db6f3c16a1fbd030c5ed96a3f791960ad69183` | catalog/source stores/worker·전용 테스트; 독립25 PASS, core/canon SUCCESS | CURRENT이지만 오래된 source의 발행 반례와 freshness guard는 후속 검증 미완. 준비 Release 성공을 ACTIVE 승격으로 계산하지 않음 |
| 사진 PR410 `010dbfbc317fdd0bd5a3827c8e2ff7073beb14eb` | vehicle-media-evidence helper·전용 테스트; 독립12 PASS, 원격/로컬 SHA 일치, core/canon SUCCESS | URL 헤더 성공과 실이미지/차량 동일성 분리. 원문 사진4·색상2 누락 복구 근거 확보 전 전체 완료 금지 |
| 소비처 PR409 `ba243906ccbb5e2c5a6f068700f94c1ef6d267e0` | consumer-cutover·전용 테스트; core/canon SUCCESS, 이 head 독립 재검증 미완 | registry가 호환200을 Canonical 전환으로 올리지 않음. ERP 공개 계약 owner의 null/state 보존과 Kakao query owner의 같은 기간 조건 결합 후 소비처 재조회 |
| 정산 owner / 보호 수정 SHA 미확정 | admin-workflow 감사 guard·전용 테스트(지휘 지정); 다른 담당 gateway 침범 금지 | 합성 기존 aud_* update는 기대REJECT/실제ACCEPT 재현. 수정 후 변경/삭제 거부·같은 값 재시도·새 이력 허용·거절시 전체 거래 무쓰기 검증 |
| 품질 / stable guide57fb2dc 후속 | 이 문서만 단독 편집; 원본 root65+9 및 isolated39 추가줄 보존 | root9줄은10-07 수수료 scope handoff,65줄은당시 정책 설명. 최신 정책과 독립 대조 전 삭제/커밋 강제 금지. isolated39줄은 출처별 diff 확인 후 owner가 보존 커밋·최신main 통합하여 academy 재확인 |

독립 운영 반례: `2026-10-09T08:42:46.867Z` 호환 snapshot과 공개 plain feed의 같은 상품·기간에서 UNKNOWN/null→0·상태누락3890건(차량 대수 아님), 관측 종료08:42:51.440Z. Kakao 기존 query의 합성12개월100만원/36개월40만원에12개월·50만원이하 조건은 기대0/실제1. aud_* 합성 저장소 변조 허용은 운영 쓰기0이며 원장 실변조 증거가 아니다.

권장 통합 순서: 단일 owner diff·source/snapshot 대사→source/master/store/사진/registry 및 정산 guard targeted 검증→PR408 계약 연결 검증→지휘의 누적 main 후보에서 전체 check 한 번→허가된 배포/ACTIVE 게이트→등록 소비처 개별 readback. CI·targeted 합계를 전체 완료로 쓰지 않는다. freshness·원문 접근·운영 승인 부족은 정확한 blocker와 기존 owner의 다음 처방을 함께 유지한다.

### 원천과 비공개 증거를 찾는 방법

공개 저장소에는 사전·계약·검증 코드·비식별 결과만 둔다. 공급사 원문 위치와 세부 조건, 차량/고객/계좌 식별자는 권한 있는 증거에서 확인한다. 이 안내 자체가 접근권한을 부여하지 않는다.

- **현재 운영값:** 위 해당 도메인의 원천 registry/계약에서 위치를 확인하고 승인된 연결로 다시 읽는다. 파일·탭·범위·관측 시각 또는 source revision을 고정한다. 과거 캡처를 오늘의 정답으로 사용하지 않는다.
- **이 PC의 상품·정책 감사 이력:** 권한 있는 작업자만 사용자 홈의 `.codex/private/freepass-data-source-captures/<run>/`에서 `summary.json`의 `readTime`/`sourceDigest`를 먼저 확인한다. 같은 run의 `capture.json`, `policy-diagnostic-summary.json`과 추가 대사 자료를 함께 사용한다. 보고서가 보존된 run에는 `commercial-policy-audit-full.md`가 있다. 모든 run에 모든 파일이 있다고 가정하지 않는다.
- **다른 PC/권한 없는 AI:** 위 로컬 자료가 없으면 현재 업무 담당자에게 해당 감사의 관측 시각과 범위를 제시하고 승인된 증거 전달 경로를 확인한다. 공유 저장소 동기화가 완료됐다고 가정하거나 원문을 공개 Git에 복사하지 않는다. 접근 불가는 `HOLD_EVIDENCE_ACCESS`로 기록하고 공개 계약·코드 검토는 계속할 수 있다.
- **판정 순서:** 원본·승인 효력 → 같은 버전의 재현 가능한 대사 → 실행 로그·소비처 readback → AI 설명. 자료가 충돌하면 승인·효력·범위를 확인하기 전 임의로 하나를 선택하지 않는다.

<a id="data-open-items"></a>

현재 한정 오픈의 증거·미확정은 [2026-10-12 readiness 인계](#limited-open-readiness-20261012)를 먼저 읽는다. [이전 전체 완료 감사](#2026-10-12-전체-완료-감사)와 아래09-30 항목은 당시 범위의 역사적 점검 목록이며 현재 오류0·신선도·전체완료로 재사용하지 않는다.

현재 단건 fact 운영 검증은 [revision32 실패·revision33/34/35 성공 영수증](#single-product-runtime-readback)을 읽는다. 2026-10-12 13:25:41 KST 배포 영수증의 revision35/source57에서는 고정 상품 단건200→소비처 무인증401→사진전용403 검증이 성공했다. indexed/final 재검증 진단 event의 실관측·실사진 복구·원인확정은 미완료이며 앞선 실패와 전체 소비처 전환·성능 HOLD를 보존한다.

### 미해결 항목 — 2026-09-30 상품·정책 감사 기준

아래는 해결 완료를 재확인할 때까지 유지하는 점검 목록이다. 특정 상품의 현재 오류 건수나 전체 데이터 상태를 보증하지 않는다.

| 이어서 확인할 항목 | 출발 문서 | 완료라고 말하려면 |
|---|---|---|
| 공급사 원문의 자격·요금·보험 조건 충돌 | [상품·정책 사전](COMMERCIAL-DATA-CONSUMER-ROLLOUT.md#policy-dictionary) | 적용 상품/계약자·효력일·승인 원문을 고정하고 충돌 해소 근거 확보 |
| 정책 연결·활성 여부·문자열 단위 해석 | [ERP5 캡처](ERP5-SOURCE-CAPTURE.md) | UID/코드/공급사 namespace와 효력 확인, 0/누락/미해석 구분, 같은 캡처 전후 검증 |
| 연령별 조건 누락·소비처 기본값 보충 | [소비처 사용 계약](F01-F86-ERP-PUBLICATION-CONTRACT.md) | 공개 가능한 필드 계약·출처를 확인하고 실제 응답/견적 경로를 재조회 |
| 신규 재고·정책 본문 갱신 | [Source run 안전 규칙](SOURCE-RUN-SAFETY.md) | 실제 실행 모드·원천 전체 범위·신규 행·정책 내용과 accepted head 대사 |
| 접수·계약·정산까지의 업무 연결 | [업무 연결 지도](BUSINESS-DATA-CONNECTION-MAP.md) | 계약 시점 스냅샷·실제 입출금·승인/취소/환수 증거를 해당 권한으로 별도 검증 |
| F01/F86·웹·화이트라벨·Admin 전체 전달 | [소비처 런타임](ERP5-CONSUMER-RUNTIME.md) | 등록된 각 소비처의 버전·필드·권한·실제 출력 readback 확보 |

### 다음 사람·AI에게 남길 기록

현재 작업방 역할·인계 경계·ID는 아래 [2026-10-11 작업방 세분화](#2026-10-11-작업방-세분화--프리패스-데이터-23방)를 따른다. 00이 담당1명/변경범위를 지정하고 공용 파일은01을 통해 통합한다. read runtime의 source551581/revision00028은 [당시 운영 인계](#2026-10-11-역할-지도-정착--private-read-runtime-최종-운영-인계) 이력이다. 후속 verify-only38148614746의 source1a32/revision00030 확인 후,10-12 단일 deploy38151193658에서 source08fd/revision00031·consumer5+ONE1·traffic100·필수403/200을 확인했다. 실제 검사 범위는 아래 배포 인계를 따른다. 최신 운영 전제·검증 범위는 아래 [승인 사진 등록 인계](#2026-10-11-승인-사진-51장-등록--erp5-최종-전환-인계)를 따른다. 승인 상품 사진51장의 실제 등록은 [승인 사진 등록 인계](#2026-10-11-승인-사진-51장-등록--erp5-최종-전환-인계)의 writer pin/되읽기 영수증을 따르며 ERP5 cutover와 구분한다.

작업이 끝나면 기존 업무 문서를 갱신하고 아래 날짜 이력에 `목적 / 대상 revision·원천 관측 시각 / 변경 / 실행한 검증 / 남은 HOLD / next_start_here`를 남긴다. `next_start_here`는 읽을 문서·절과 다음 검증을 지정한다. 임시 로컬 위치만 남기거나 “테스트 통과”를 업무 전체 완료로 쓰지 않는다. 정본 문서가 이동하면 이 표와 README/AGENTS 링크도 함께 갱신한다.

### 이 안내의 유지 범위

2026-09-30 사용자 요청에 따라 기존 README·AGENTS·이 문서·상품정책 사전을 연결했다. 기준 revision은 `002cb95`, 이전 의미 사전/진단 병합은 [PR #256](https://github.com/freepass-creator/freepass-data/pull/256)이다. 이번 정리는 탐색·인계 개선이며 운영값·업무 권한·정책·스케줄 변경은 없다. 아래 날짜 이력은 삭제하거나 현재 상태로 재해석하지 않는다.

---

## 날짜별 작업 이력

### 2026-10-31 비HKG 차량 추가 후보·제조사 대조

- **최신 추가 지시: 데이터 보유와 상품별 운영 개방은 분리한다.** 신용무관/신용심사에서 미운영이고 소득확인만 운영할 수 있어도 차량 데이터는 보존한다. visible-only 추출 조건을 제거해 전체247행/45원본모델명(표시201+숨김46)을 보존했다. BMW105/벤츠54/KGM64/르노22/VW2. visible/creditTypes 원문 보존, 운영 스위치 자동 개방0. 예시는 실제 유형 활성화 지시가 아니다. 원본247/247·7필드 차이0, 경계회귀6 PASS. 아래 201행 기록은 이전 범위이며 이번 지시로 대체된다. 운영 조건 코드/서버 견적 가드 연결은 후속 미완료.

- 최신 대표 지시: 현대·기아·제네시스 제외, BMW/벤츠/KGM/르노/폭스바겐의 카메치 모델·파워트레인·세부 트림 추가 및 제조사 확인. HKG 기존 정본·배타조건은 이번 변경 대상 아님.
- 작업선 `work/docs/vehicle-expansion-evidence-20261031`, 기준 main `5de2f5ec4b6cf9550178e045b903b1076b9df2a6`; pinned source Estimate `4f5aa3a80f562803f4a5b15d247da1f489c2a604`.
- [후보/공식 대조 패킷](references/vehicle-expansion-20261031/README.md): visible 원본 201행/40모델명, BMW105/벤츠54/KGM26/르노14/VW2. 원문 모델·lineup·trim·가격 및 원본 ID·snapshot SHA256 보존. lineup을 일괄 POWERTRAIN으로 승격하지 않고 연식·canonical ID 미확정은 null.
- 검증: 경계 회귀 5 PASS, 실제 원본 ID 201/201·5개 원문 필드 차이0·HKG0·finding ID 미연결0. 공식 대조는 PARTIAL: 발견10그룹/영향13행; 가격0·Z4/X4명칭·티볼리1.6/1.5T·ID.4중복 등 포함. 테스트 PASS는 전체 트림 정확성 PASS가 아님.
- 남음: 현재 ACTIVE stable ID/연식·차체·파워트레인 대조, KGM/르노 중복 방지, 나머지 세부 트림 공식 확인, 기존 capture→ingest→promote 및 consumer readback. 차단된 reference importer를 재개하지 않는다. 운영 쓰기/승격/배포0, 실제 정본 추가 미완료. 해당 계정 브랜드 메뉴는 HKG만 확인되어 raw visible을 판매 가능 판정으로 사용하지 않음. 기존 PR834 기아 파서·Estimate PR83/84 작업 보존.


### 2026-10-29 Firestore 비용 수정 main 병합·운영 활성화

- 정식 PR **#826**, main `2d625871bb963a8e6959e26189fcf9375279525c`(구현 `3ea46a3a`, 숫자 집계 `1fa968f1`). 처음 #825는 가지 규칙 실패로 닫혔으며 같은 개발선을 `work/freepass-data/firestore-read-cost-20261029`로 정정했다. #826 canon PASS, Linux Core CI `40813555415` SUCCESS, Vitest **4,632 PASS/기존13 SKIP/실패0**. Windows의 기존 배포검증5초 timeout은 단독 재현되며 Linux 성공으로 Windows 실패를 지우지 않는다. 테스트 기대·제한 변경0.
- 실제 Claude 설계/구현/숫자집계 검토 ANSWERED/exit0. PC3 기존 Claude가 이번 비용 반영의 단일 writer를 Codex로 확인했고, 완료 신호 전 E 빌드/checkout을 하지 않겠다고 실제 응답했다. 원Task/owner를 자동 인수하지 않았다.
- PC3가 F05 원본9 dirty+추가6파일과 dist를 지문으로 보존하고 별도 후보에서 기존 APPLY_UNCERTAIN 복구 보완을 유지한 채 최소 통합했다. F05 후보 관련272 PASS/기존1 SKIP. 운영 원본 source15파일은 변경하지 않고 두 경로의 컴파일된 모듈4개와 parity 스크립트2개만 교체했다. 활성 컴파일은 main 비용 변경+각 경로 기존 로컬 보완의 조합이므로 순수 main checkout 배포로 표현하지 않는다.
- F05 `C:/dev/fd-f05-source-head-20261019`: **12:57:25~26 KST 활성화**, 관련 프로세스 부재/다음 예약95초의 안전창 확인. 강제 실행 없이 **12:59 정상 회차 완료**, `fullListRequests=0`, `supplierQueries=23`, 반환 문서362, JSON 재직렬화 약2.82MB. 종료 코드와 공급사별 처리 상태는 직전 회차와 동일. 이 계수는 해당 회차의 catalog 조회 누계이며 Firestore 청구 단위나 wire bytes가 아니다.
- E `E:/freepass-data/runtime`: 기존 RP031/13:00 일반회차/후속 사진 점검이 종료된 뒤 **13:02:21~23 KST 활성화**, 다음 예약까지 약12분의 안전창 확인. 일반회차에 기존 HOLD1건이 있었음을 반영 전 증거로 보존. 이 기록 시점에는 13:15 최초 정상 회차의 후속 검증 대기이며, 최신 실제 결과는 아래 status.json을 읽는다. 수집·사진 프로세스 강제 종료/예약/계정/권한 변경0, Cloud Run read 서비스와 ACTIVE release 변경0.
- 관측/판정: F05의 공급사별 전체 목록 재조회 제거는 실제 정상 회차로 확인. E 정상 회차·이후 Monitoring은 별도 단계이고, 월 청구 절감 금액/비율은 아직 확정하지 않는다. OAuth 지표를 특정 사용자/PC의 전량 과금으로 귀속하지 않는다. RTDB는 폐기 정본 유지/API 비활성 metadata403·실인스턴스 미확인, 복원/연결0.
- **next_start_here / 최신 증거**: PC0 `D:/dev-artifacts/freepass-data/read-cost-20261029/status.json`을 먼저 읽고 상태와 최신 영수증 포인터 확인. PC3 후보·원복·지문·반영 안전창 증거는 `E:/freepass-data/cost825-stage-20261029/`(이름의825는 준비폴더 역사이며 정식PR826). 원래 dist/원본15파일/후속 영수증은 삭제하지 않는다. rollback은 준비된 이전 compiled/parity 파일 지문을 같은 안전창에서 복원하는 별도 조치이며 데이터 원복이나 기존 HOLD 해소를 뜻하지 않는다. 다음 재빌드 전에는 원본 source에 보존된 로컬 보완과 비용 patch를 다시 대조해 활성 compiled 개선이 유실되지 않게 한다.

### 2026-10-29 Firestore 반복 조회 비용 — 공급사 범위 읽기 준비

- 목적/원건: 대표 PC0 `01a141fa-b09a-7151-bbd8-b15b25a01878`, 비용 전용 작업방 `01a185ab-1803-7a82-818a-f510e868bb85`. 원본 C checkout/dirty/Claude/서비스/예약 보존, 별도 D worktree 사용. 중앙 진입은 `INSTALLED_FILE_DRIFT` HOLD로 자동 인수하지 않았고 이 직접 지시 범위에서 작업. 최신 main `e6ab6b51e690b647250d56f0aa54974c72992c79`, Issue24/open PR 중 구현 경합 없음, Academy READY. 구현 커밋 `3ea46a3a4f099e41f909132cb695607c98be53fa`.
- 실제 관측: 2026-10-29 12:20 KST 기준 직전 24h Firestore QUERY 문서 읽기 26,777,599, LOOKUP 66,952. 별도 API 응답 크기 집계에서 일반 OAuth GetOrListDocuments 약159GiB/97,728호출, ERP5 reader 서비스 계정 약21GiB/54,706호출. 이는 서로 다른 지표/관측창이며 청구 전송량·원인별 문서 수와 동일시하지 않는다. 600건으로 제한한 Cloud Run 요청 표본(02:20~03:15 UTC)에서는 erp-com/catalog-compat 58회/328,271,552bytes. 원문 응답/고객 정보/비밀은 증거에 저장하지 않았다.
- 운영 원인 근거: PC3 기존 로그에서 최근24h F05 286회+기타82회, 코드상 전체 상품 목록 조회에 대응하는 단계 약6,358회. 공급사마다 계획·적용 전 전체 products를 읽으며 다른 공급사 소유 충돌 확인 때문에 기존 단순 공급사 필터만으로 대체할 수 없었다. 6,358은 코드/로그 계산이며 실제 RPC/청구 수가 아니다. PC1 과거 수집 예약은 비활성이고 10-23 이후 기록 갱신 없음. 일반 OAuth의 PC/계정별 전체 귀속은 아직 미확정.
- 변경: 기존 CycleCommands/list와 runner/apply를 확장. runtime의 scopedProductReads에서는 provider_company_code 동등 쿼리로 자기 공급사 전체+동일 필드 선택, 이미 소유하지 않은 incoming UID만 100개씩 batchGet하여 foreignUids 확인. 소유자 칸 없는 문서도 foreign, 누락/중복/오류 응답·새 자기소유 문서는 fail-closed. 적용 직전 재조회·부재 하향·CAS·백업·되읽기·단일 writer 유지, TTL/예약 변경 없음. documents(source)도 자기 공급사만 읽음. 옵션 없는 이전 adapter 호출은 기존 경로 유지.
- 별도 중복 제거: supplier-value-parity는 공급사별 전체 조회를 한 CLI 실행의 lazy 단일 관측으로 공유하고 비교에 필요한19개 최상위 필드만 선택. price/원문 map은 보존. 실제 반복 실행 담당/운영 활성 사본은 미확인이므로 이 수정만으로 비용 주원인 해결이라 하지 않는다.
- 검증: 합성104문서 사례에서 scoped 읽기5문서로 동일 계획/부재 하향/foreign 및 소유자누락 충돌 유지. 관련 Vitest250 PASS/기존1 SKIP, parity Node9 PASS. Claude 설계/구현 실제 ANSWERED/exit0, 한글 ID 응답명 우려는 RP006 실조회 limit1+batchGet1의 동일 name/owner로 확인. RP031도 각1건 확인, 운영 전량 조회/쓰기0. 전체 check의 첫 신규 테스트 타입 오류는 수정했고, 이후 전체 Vitest4619 PASS/7 FAIL/19 SKIP는 jq 부재·병렬 자식프로세스 시간초과로 대상 재검증 중. 전체 PASS를 선언하지 않음.
- 운영 HOLD: Cloud Run read는 `freepass-data-read-00057-brc` 100% 그대로. PC3 E:/freepass-data/runtime은 clean main이나 5분 F05 C:/dev/fd-f05-source-head-20261019는 `2e956f95`+dirty9/추가6, 비용 패치와3파일 경합 및 APPLY_UNCERTAIN 되읽기 보완이 있으므로 통째 main 덮기 금지. 기존 담당자가 보완을 보존해 운영 dist 밖에서 통합·시험 후 회차 종료/공유 프로세스 부재를 확인하는 반영 절차를 준비한다. 현재 코드 준비와 운영 절감을 구분.
- RTDB: 폐기/재연결 금지 정본 유지. 관리 API metadata 조회는 quota-project 헤더 보완 후에도 API 비활성403으로 실 인스턴스 상태 미확인. API 활성/RTDB 데이터 조회/복원0. Firestore 비용 관측으로 RTDB 실폐기 여부를 대신 판정하지 않는다.
- 증거/next_start_here: `D:/dev-artifacts/freepass-data/read-cost-20261029/` monitoring.json, transfer.json, hourly.json, request-summary.json, bounded-live*.json, claude-cycle-implementation.txt, cycle-tests.txt. 다음은 전체 검사 대상 재검증→PR/기존 PC3 dirty 보완 통합→기존 정상 주기 활성 코드 지문·읽기 범위·응답/계획 동등성 확인. 실제 청구 절감은 지연된 비용과 이후 집계로 별도 확인하고, 이전 빌드/dirty 보완을 rollback 자료로 보존.

### 2026-10-28 영업자 지급수수료 박제 규칙 확장 — ledger 59c7c3ba

- 목적 / 대상 revision: `work/freepass-data/payout-nonstandard-terms-20261028` @ `2e612b3fb1339247ed7c533db367bfca39ce933c` 기준. 대표 2026-10-28 「제안대로 채워」 결정을 기존 F04 수수료 엔진·`precomputeOfferEconomics`·지급수수료 박제 job에 확장한다.
- 변경: 사다리 공급사의 영업자 `PAYOUT`에만 12·24·36·48·60 중 가장 가까운 짧은 표준 기간 요율을 적용하고 `ledger:59c7c3ba`·`NONSTANDARD_TERM_NEAREST_SHORTER_STANDARD(원기간→적용기간)`을 남긴다. 12개월 미만·이안카 단기·구독 예외·청구는 기존 경계를 유지한다. 뮤카 60개월 선납은 48개월과 같은 120만원 + 추가보증금 10%(최대 40만원)으로 확장했다.
- 박제 job: Firestore `products` 전체 입력·`provider_company_code` 우선·`listable` 표시 보존을 재확인했다. 기존 `PayoutFeeEvidence[]`와 `plate/가격원/확신도/근거URL/carName/연식` 신차 가격 배열을 받고, 낮음은 제외하며 일치 `NEW_RENT` 차량에만 `NEW_PREDELIVERY`를 준다. `--mewcar-prepaid-default`는 명시한 때만 PREPAID·추가보증금 0을 증거로 취급한다. 계획 출력에 증거 종류별·공급사별 비정형 기간 적용 건수를 ID 없이 추가했다.
- 검증: `npx tsc --noEmit -p .` PASS; `vitest` 관련 181 PASS; `check-data-access-boundary` PASS; `check-architecture` PASS; `git diff --check` PASS. 네트워크·Firestore 읽기/쓰기·커밋 없음.
- 남음 / next_start_here: 운영 증거 파일 경로로 dry-run 계획을 만들 때 `docs/READ-RUNTIME.md#상품별·기간별-영업자-지급수수료-일-박제`를 따라 증거 적용 건수·UNKNOWN 사유·planDigest를 대조한다. 이 작업은 실제 운영 데이터와 apply를 수행하지 않았다.

### 2026-10-27 PC3 — 원천 명시 인승을 기존 spec-refill로 전달

- 원건 `Mmvq7z9p8-81b743`, 기준 main `e2b07c99d327ec860325b0c0d42dac5258da56e4`. RP004 장기 차명과 RP031 완전한 현재 ONE 상세의 독립된 단일 `N인승`을 `raw.spec.seats`로 전달한다. 모델 추정·범위/대안/부정/개조/미확정 표기는 제외한다. 이안카 구조화 원천의 기존 인승(해석 불가 값 포함)과 원문 spec은 보존한다.
- 기존 spec-refill의 빈칸·계약 잠금·회차 상한·CAS/백업/되읽기 경로만 사용한다. 새 writer/DB 통로/수집기/예약은 없다. F01은 대표 결정으로 폐기 상태를 유지하며 이 변경은 내부 정제/ERP 소비용이다.
- 검증: 관련 9파일 276 PASS / 1 기존 조건부 SKIP, build/architecture/data-access-boundary PASS. 기존 Claude PC3 독립 검토 `Mmvqj7yry-d63e0d` 수령. 현재 단계는 CODED/TESTED이며 운영 적용/실제 인승 반영 완료가 아니다. 첫 병합 시도는 자동 승인 검토가 검토 근거 없음을 이유로 차단했으며, 미적용 상태로 정확한 선행조건을 확인 중이다.
- next_start_here: PR #797의 exact-head 검토/CI 및 정상 통합 절차 → dirty 13개를 보존한 기존 fd-cycle 런타임의 제한적 적용 및 실제 dist 검증 → 현재 원천의 새 계획/빈칸·잠금 검증/기존 writer 적용/ERP 되읽기. private 후보 4건은 자동 쓰기 허용 목록이 아니며, 원천의 현재성·충돌을 다시 확인한다. 사진 복사 진행 작업과 겹치지 않으며 공유 Drive 폴더 이름 변경은 별도 실제 사용자 응답 대기다.

### 2026-10-28 공급사 정책 공통 적용과 공급사별 일괄 갱신

- 대표 직접 지시: 차량별 규칙을 만들지 않고 공급사별 정책 하나를 해당 공급사 상품·기간 전체에 적용한다. 구현 source `b9ae9c523575ed5b4cd1513b9009f17597f610fa`, 기준 main `10993057e71ea0254708553d7bada4a1a091c6b4`, PR #798.
- 기존 `KAKAO_COMMISSION_POLICY`를 정본으로 `getSupplierCommissionPolicy`/`listSupplierCommissionPolicies` 배정표를 제공한다. 표준 기간별 요율을 실행 함수에 중복 기재하지 않고 같은 규칙에서 읽는다. 공급사 기본값 선택을 원천·Canonical에 공통 적용하며 명시적 출고 유형·개별 합의는 우선한다. 새 정책 DB·계산기·예약 없음.
- `recompute-offer-economics.ts`에 `--supplier-ids`, `--changed-only`, `--out`을 연결했다. 같은 공급사 모든 상품·기간을 한 계획으로 고정하고 적용 시 범위 변경을 거부한다. 기존 writer 소유권·revision·감사·멱등성·가격 보존·되읽기를 유지한다. 저장 수수료에는 규칙 사본 대신 공급사 정책 digest를 붙인다.
- 검증: 공급사 공통 변경→여러 상품·기간 갱신→다른 공급사·가격 보존→재계획 0건을 포함한 관련 249 PASS. TypeScript·architecture·data-access boundary PASS. PC3 운영 계획은 28 공급사 배정 중 정본에 있는 13 공급사·174 상품·613 기간·청구/지급 1,226 정책 참조, 금액·확정 상태 변경 0을 확인했다. 실제 PC3 일괄 적용 174/174·저장 되읽기 174/174, 정책 참조 1,226/1,226·반복 변경 계획 0건을 확인했다(2026-10-27T23:53:06Z). 금액 확정 520/미확정 93은 보존했다. source의 Core CI 40604633573 SUCCESS: 전체 4,476 PASS/13 SKIP, frozen photo 3,170 PASS/12 SKIP; Canon 40604629140 SUCCESS. main 병합·상시 수집기 배포는 PR 검토 대기이며 실행 완료로 확대하지 않는다.
- 남음 구분: 미확정 정책·입력 93기간과 아이카/손오공/뮤카 최신 원문 차이, 전체 period fee ledger 최신화, GNA 다른 owner의 소비처 연결을 이번 공통 구조 구현만으로 완료라 하지 않는다. PC3 `fd-cycle`의 기존 dirty/다른 owner 변경을 보존하며 상시 수집기 코드·배포와 수동 일괄 적용은 구분한다.
- 증거: PC3 private `supplier-fee-policy-20261028`와 PC0 `D:/dev-artifacts/freepass-data/supplier-fee-policy-20261028`. `reviewed-plan.json`은 상품 before-image가 있어 비공개 보관한다. next_start_here: PR #798의 같은 source와 적용 영수증을 확인하고 공급사 정책 변경 때 기존 일괄 경로를 사용한다. 차량 ID별 정책이나 새 상시 writer를 만들지 않는다.

### 2026-10-27 PC3 supplier held-contract policy publication — C1026-563c22ec

- Representative authorization: PC3 remains the Data main owner; PC0 executes remotely on PC3 under the bounded child of C1026-827079b8. The currently held final supplier contract is the company standard, not an individually issued customer contract. Existing per-contract supplier preapproval remains in esign.
- Source: supplier numeric catalog 2026-10-26.1 + freepass-complete-20261026-v1, held-source commit 5eb4cd64d19ac6b812124a7730c4850e7786ed16. Original supplier facts, FreePass standard supplementation, conditional variants and explicit blanks remain distinguishable. No original files, customer/account fields or private paths are included in the public business bundle.
- PERSISTENCE VERIFIED on PC3: 23 immutable Canonical policies through CatalogStore, existing writer ownership, command receipt and audit. Source registration plan digest e9bf2ff243a5eb4a27430edcb2193efce2e425510fa2e6d708747c85898d4e61. Legacy policy corrector: 31 existing policies +17 explicitly registered supplier-code defaults;443 changes/readbacks/audits, aggregate plan digest 8da1465ee2dd9d4163e252b3a3421f474affe8e5de4e5ed627e7f251fd09ddea. Private before-images and per-plan receipts are retained on PC3 under .codex/private/policy-link-20261026 and the existing corrector backup folders.
- Read contract: authenticated catalog-capability GET /v1/consumers/:consumerId/contract-standards returns validated immutable business editions. Existing selected-product compatibility reads include the validated native standard bundle. A missing product policy reference can use only the exact registered STD-<supplierCode> default with corrector ownership and matching supplier scope; broken explicit references are not repaired by guessing.
- ERP renders the Data-owned projector, including staged annual late fees, source age/vehicle-class alternatives and the KH explicit blank general self-damage rate. Prices/deposits, offers, ACTIVE releases, sheet values, Firebase/IAM bindings and esign execution are not changed by this packet. The optional data-api catalog-mode experiment remains inactive and outside the release.
- Local validation: architecture/data-access boundaries and TypeScript pass; focused policy/correction/point-read/consumer tests pass. ERP full suite1180 passed/1 skipped. Windows Data full run4445 passed/17 failed/19 skipped (shell execution/environment and temporary-directory cleanup); Linux CI must confirm the release. Standards checker retains the pre-existing PARTIAL capability list.
- DEPLOYMENT VERIFIED: Data PR#794 source commit 2a15f180cf7052cd56e4d981fc87241a9ba02fa7, read runtime freepass-data-read-00057-brc, image sha256:2b7429b1b305d1cf83e50bfede946a324d7fb280c376fb898d13633829d7896d,100% traffic; existing deployment workflow run40359106008 succeeded. ERP PR#336 source commit82e13745d1f113cb55e572820b3de4a8ececd918, production Vercel deployment1ksx6dLWjaySnSWnrn4YZbrDYh8C READY. Linux Data CI40358002786 passed4469 tests/13 skipped; its frozen photo environment also passed3170/12 skipped. ERP release checks and production build passed.
- PRODUCTION READBACK VERIFIED 2026-10-26T16:34Z: authenticated contract-standards returns23 editions (22 bound,1 unlinked); selected-product101호3376 returns35% under-one-year and its native bundle;13수0234 correctly returns null for rental-only rates on a subscription product. All110 public details match the Data projection exactly, with no failed reads.107 have an applicable held standard;3 expose a product-kind evidence gap. Rendered ERP screens confirm Iron35%/35%, Billincar40%/30%, property10억원 and staged annual12%→20%. All5444 public rate rows preserve rent/deposit/state; only7 mileage facts across4 products were filled from the policy standard. Iancar RAV4 133호5345 remains60m910000/deposit5000000 and12m1170000/deposit2000000 at20k/year, both KNOWN.
- Authority HOLDs, not invented values: Billincar13수0234/58마8818/69주5498 are subscription products referencing a rental-only held contract. Their scope warning is visible and rental rates are suppressed. Tago's source business-registration hash was independently compared with all64 registered partners, with zero matches; its standard remains available as UNLINKED_SUPPLIER and no foreign supplier code is assigned. Original117 /125호8983 HOLD is unrelated and remains unchanged.
- Final evidence: PC0 D:/dev-artifacts/freepass-data/policy-link-20261026/final-public-verification.json,production-policy-api-proof.json,catalog-regression.json,iancar-rav4-regression.json and rendered iron-policy-after.png/billin-policy-after.png. PC3 private policy-link-20261026 contains source plans, backups,443 readback/audit receipts,production-policy-api-proof.json,read-runtime-after.json and tago-business-match-proof.json. GitHub deployment had an initial pre-job queue; a prepared fallback Cloud Build d02db63f-34f9-4f56-97cc-dd0252e4ee46 was CANCELLED when the existing workflow started. No fallback image update was executed; no duplicate runtime deployment, IAM/account/schedule change or global consumer transport cutover occurred.
- next_start_here: retain PC3 parent ownership and the existing source/freshness cycles. Do not replay the23 registration or443 corrections. When authoritative subscription contract evidence or a registered Tago identity arrives, create a new reviewed source edition and use the same CatalogStore/corrector/readback path; never fill the gap from a different company's policy. The optional data-api catalog experiment remains uncommitted and inactive in the ERP task worktree.



### 2026-10-24 계약 원본 단일 기준 — 남은 구형 수치 정정

- 대표는 ERP5의 기존 값이 잘못된 데이터이며 계약서 원본이 항상 기준이라고 재확정했다. 기존 정책 정정기에서 구형 지연 이율·단일 초과주행 요금·보증금 연체 회차 세 칸을 근거와 함께 정정하도록 확장한다.
- 숫자 타입은 유지한다. 단계별 이율/국산·수입별 요금을 한 수치로 표현할 수 없는 구형 scalar만 명시적 null로 퇴역하며, 같은 원본 해시의 원문 조건·구분별 요금이 먼저 보존돼 있어야 한다. 백업/트랜잭션/감사/readback/이전값/근거 최신성/멱등성 경계를 유지한다.
- KH POL-0018의 선행 9칸 정정은 운영 적용·되읽기·감사 9건과 ERP5 PR238 배포 후 공개 소비자 검증까지 완료됐다. 이번 추가 세 칸은 별도 계획 digest와 실제 저장·되읽기 증거가 있어야 완료다. 다른 공급사 정책/차량별 견적/기발행 계약은 변경하지 않는다.

### 2026-10-23 계약 원본 기반 정책 정정 — 명시적 공란과 적용 조건 보존 준비

- 대표 직접 기준은 계약서 원본의 수치와 적용 기준이며, 일반 자차 비율과 중과실 특례를 섞지 않는다. 기준 main `e5d58557ba4d9ace462b978fc778c97ae345117f`, 작업 가지 `codex/contract-source-policy-20261023`. 기존 정책 정정기만 보완하며 새 writer나 수집 경로를 만들지 않는다.
- `own_damage_repair_ratio`의 공급사 조건 층에만 명시적 `clear`를 지원한다. 일반 null/빈 값 거부는 유지하고 명시적 공란·원본 근거·재실행 멱등성·readback·감사 검증을 추가했다. 필드·문서 물리 삭제 대신 null 표식과 이전 값 백업·감사 이력을 보존한다. 원문 추가 조건과 시세 기준 보상한도는 원본 hash·근거 위치·적용 대상이 있어야 저장한다.
- 로컬 관련 58개 시험과 TypeScript 빌드를 통과했다. 공급사 일치·expected-from·계획 digest·백업·트랜잭션·기존 writer 경계는 유지한다. 과거 writer의 소유 필드 보호는 명시적 공란 필드에도 적용됨을 시험했으며, 모든 운영 수집 경로의 배포·호출 여부를 검증한 것은 아니다.
- 실제 ERP5 정책 조회·수정·사후 API 대사는 이 코드 검증과 별개다. 기존 PC3 담당에게 정확한 정책코드/원문/현재값을 확인해 같은 정정 경로로 적용하도록 인계한다. 원격 담당의 폴더 접근/명령 승인과 실제 운영 write 권한이 확인되기 전 적용 완료로 보고하지 않는다.

### 2026-10-20 사진 20장 절단 복구 — 코드 검증 중, 운영 반영 대기

- 대표 직접 요청: 원본과 전체 대조하고 20장에서 잘린 사진을 복구. 손오공 어댑터 maxPhotos와 원천 RAW 사진 목록 검증 상한이 모두 20으로 남아 있었다. 두 곳만 ERP5의 현행 공개 상한 50에 맞춘다. 원본 순서/중복 제거/HTTPS/길이 검증, 사람 등록·승인 사진 보호와 기존 writer·CAS·백업·readback은 유지한다.
- 공개 목록 기준 702대 상세 전수 조회(1건 초기 503은 재조회 200 확인), 20장 응답 324대. 공개 원본까지 비교한 72대 중 차량번호가 일치하는 46대에서 누락 709장을 확인했다. 공급사 보호 API·폴더 원본 전체 대조는 기존 수집 owner가 계속해야 한다. 702대 원본 대조 완료 또는 운영 복구 완료로 세지 않는다.
- 근거는 PC0 C:/dev/freepasserp5/.local/photo-full-audit-20261020/audit.json(비공개). 원본 데이터/사진/인증 자료를 Git에 복제하지 않는다. 관련 63개 합성 회귀검사·빌드·architecture·data-access 검사를 통과했다. 코드 검증과 운영 수집·저장·ERP5·실제 앨범 readback은 구별한다.



### 2026-10-18 확정값 정정 전용 경로 — 로컬 구현, 운영 미적용

- 목적 / 대상 revision: `f286e4036c10a7df32f59dfe5b189c7a23504bbb`, `work/vehicle-identity-correction`. 기존 수리기·비공개 백업·감사 컬렉션을 확장했다. Academy READY. 원격 조회·커밋·푸시 없이 PC1 Claude 검토용 작업 트리로 남긴다.
- 변경: `kind: PRODUCT_IDENTITY_CORRECTION`, 명시적 `projectId`, `productIdentityCorrections` 전용 계획. 일반 수리 배열은 빈 배열이고 다른 수리·생성 키와 혼합 불가. 최대 10건, 중복 ID 거부. `vehicleNameRepairPlanDigest`가 kind/대상 프로젝트/계획 전체를 묶으며 `AUTHORIZE_PRODUCT_IDENTITY_CORRECTION` 승인만 적용기에 전달한다. 기존 일반 수리 승인과 동작은 유지한다.
- 계획 각 항목: `id`, `from`/`to`(maker/model/sub_model/trim_name), `expectedUpdateTime: {seconds,nanoseconds}`, `reason`, `evidence`, `master`. from은 저장값 그대로이고 누락 키/null/빈 문자열을 구분한다. 정정 to는 네 칸 모두 정규화된 활성 마스터 이름이어야 한다. master에는 `id`, `trimId`, 두 문서의 `contentDigest`/`trimContentDigest`를 고정한다. 활성 마스터와 그 마스터의 동일 트림 후보가 각각 하나일 때만 허용한다.
- 근거 계약: 상품의 보존된 `원문`·`원문_정정` 객체 전체 지문을 각각 `evidence.original`/`correction.contentDigest`에 고정한다. 각 근거는 `source`, `authoredAt`, `retrievedAt`, `archiveRef` 필수이며 correction.source는 지지오토다. 차량 동일성은 이름이 아니라 번호로 묶는다(2026-10-18 보완 — 정정 원문에는 차량번호 칸이 없고 차명은 정정이라 원문과 달라 옛 공통 칸 방식은 모든 차를 거절했다): `evidence.vehicleNumber` == 상품 문서 id == 보존 원문의 차량번호 칸(`원문.전체.차량번호`·`원문.차번` — 목록은 적용기 `ORIGINAL_PLATE_FIELDS` 한 곳, 하나 이상 있어야 하고 있는 칸은 모두 같아야 함)(상품에 `car_number`가 있으면 그것도) == `correction.archiveVehicleNumber`(archiveRef가 가리키는 지지오토 보관 기록에 적힌 번호, 검토자 선언)이어야 한다. 정정 원문은 지문으로만 대조한다. 번호판이 문서 id가 아닌 상품(RP004:MONTHLY:…·RP023_… 형식)은 이 경로 대상이 아니라 명시적으로 거부한다. `correctsOriginalDigest`, `correctedFields`, `resolvedIdentity`, 빈 `conflicts`는 검토자가 원문 대조 후 작성하는 선언이다. 자동 텍스트 추론이 사실을 입증하지 않는다. 원문에 공통 식별 근거가 없거나 상위 증거 충돌·복수 후보·트림 불명이면 계획을 만들지 않고 HOLD. 근거를 맞추려고 기존 원문에 필드를 추가하지 않는다.
- 보호 / 검증: 계약 잠금·노출 철회 무조건 거부. 비공개 백업 성공 후 트랜잭션 안에서 상품 버전·네 칸·전체 백업 상태·근거·마스터를 재검사한다. 상품에는 달라진 차종 칸만 쓰며 원문/철회 표식/확정 표식은 보존한다. `PRODUCT_IDENTITY_CORRECTED` 감사에는 이전/이후, 지문, 근거 참조, 승인 식별자, 실행자, commit 시각을 함께 기록한다. 재실행은 전체 감사 내용·실제 문서 지문·commit 시각이 모두 맞아야 이미 적용됨이다. 부분 감사 묶음은 거부한다.
- 복원: 새 전용 계획에서 from/to를 뒤집고 `rollbackOf`에 원래 감사 eventId, expectedUpdateTime에는 정정 직후 버전을 넣어 새 digest로 승인한다. 근거/master 핀은 원래 감사와 동일해야 한다. 원래 정정 이후 문서나 버전이 달라졌거나 잠금·철회되면 거부한다. 변경했던 칸만 복원하며 누락 필드는 삭제 sentinel로 복원한다. 잘못된 옛 이름 복원을 위해 활성 마스터 일치 검사를 우회하는 것은 검증된 역방향 감사 계획에만 한정된다.
- 모의 실행: 기존 job의 `--apply` 없는 경로는 대상 프로젝트·건수·전후 값·승인 지문·거부 조건을 출력한다. `liveChecks: NOT_CHECKED_OFFLINE`이며 운영 상품 상태를 검사했다고 주장하지 않는다. 실제 승인 전 별도 최신 원문/상품/마스터 조회가 필요하다. 계획과 실행 출력은 비공개 경로에만 둔다.
- 검증 결과: 관련 두 파일 143 PASS(기존 97 + 신규 46), `npm.cmd run build` 타입 검사 PASS, `git diff --check` PASS. 전체 `npm.cmd test -- --maxWorkers=2`: 4,163 PASS / 19 FAIL / 19 SKIP, 파일 248 PASS / 9 FAIL / 4 SKIP. 기본 병렬 실행도 실패했으며 동시 실행 수를 줄여 재검증했다. 실패 로그에는 샌드박스의 사용자 경로·jq 실행 권한 거부, 자식 tsx의 `uv_os_get_passwd ENOMEM`, 시간초과 및 로컬 서버 연결 실패가 있다. 전체 통과로 판정하지 않는다. 실제 43건 근거 검토, Firestore 쓰기/되읽기, 배포 없음. 독립 검토는 지시대로 PC1 Claude가 수행한다.
- next_start_here: PC1에서 diff·기존/신규 시험·타입 검사 확인 → 각 실제 차량의 보존 근거와 유일한 마스터/트림 검토 → 최대 10건씩 비공개 계획/모의 출력 검토 → 각 묶음의 별도 승인 → 실제 되읽기. 운영 미검증과 전체 시험의 환경 실패를 PASS로 바꾸지 않는다.

### 2026-10-17 21시 실측 반례 / 개별 수신 시각 분리 — 후속 후보, 운영 미반영

- 목적/정본: PR738 운영 main `544c16288ddd81e68e55b6c8b878f1090ef22ccd`의 실제 21시 진단을 기존 작업선에서 재현한다. 원 writer의20:25:47반영과 Codex20:27:34독립 조회는653해시·4자산·전체이전빌드·import/network0/env불변 일치였다.20:50실제116건/원천109=노출109와 동일2키 SDK→ERP5 이름·가격·200/404가 일치했다(비공개 증거 SHA `5e13bfbeddbca9577f7d3014b3b024bbcd59acd929996868083b81fc18515e96`).
- 실제 실패:21시 목록=상세=가용 원천 시각20:47:31.055, 시작21:00:04.459(age753404ms), 최초 검증21:02:39.693(age908638ms). 재조회20·캐시96 중14>한도4, EXPIRED28봉투/형식·stale·미래·목록보다뒤처짐0. 익명 증거 SHA `9f22139156ff7a00cd84daebe869bd720337740bfc9061be10e6d40a96cff615`. 과거19/20시까지 같은 원인으로 소급 확정하지 않는다.
- 시각 계약: 원천 `synced_at`은 공급사 관측, 시작 시각은 전체 읽기의 기준, 각 응답의 JSON 수신 완료는 그 응답의15분·미래60초 검사 기준, 전체 검증/완료는 관측 창의 끝이다. 현재738의 `checkedAt`은 세 응답을 모두 기다린 뒤의 검증 시각이며 각 HTTP 실제 수신 시각은 미기록이다. 요금이 느리면 제때 받은 상세를 만료로 오인하고, 미래 상세가 기다리는 동안 통과할 수 있는 별도 코드 반례를 확인했다.
- 후속 최소 변경: 각 응답 수신 시각을 따로 보존해 해당 시각으로 기존 기준을 검사한다. 진단의 기존 `checkedAt`/`ageMs` 뜻은 유지하고 선택 `receivedAt`/`receivedAgeMs`를 더한다. 끝 목록15분·stale·미래·실제뒤처짐·20%·429 우선·신원·가격 매회 재조회·이전 완전 관측 보존은 유지한다. 원천/완료 시각을 현재 시각으로 덮지 않으며, 끝 목록도 오래됐으면 계속 불완전이다. 실패를 exit0/정상으로 재분류하는 제안은 최신 직접 지시와 충돌해 반영하지 않는다.
- 가격 시각: `rates.updated_at`은 요금 개정일이며 매번 GET한 수신 시각과 다르다. 개정일을 현재로 바꾸거나 오래됐다는 이유만으로 확정 요금을 버리지 않는다. `rateRequestEvidence.captured_at`도 요금 JSON 수신 시각을 보존해 느린 상세를 기다린 시간을 가격의 새 관측으로 기록하지 않는다. 가격의 잘못된 귀속/누락은 견적 오류, 오래된 재고의 정상 판정은 출고 불가 차량 노출 위험이므로 신원·형식·미래·끝 목록 신선도는 그대로 차단한다.
- 검증: 실제116/96/20/14/4·908638ms를 가상 HTTP로 재현하고 새 원천에서만 회복한다. 느린 요금/늦은 상세, 수신 당시 미래/stale/뒤처짐/만료, 끝 목록 만료, 가격116회 재조회·옛 개정일/실수신 증거 보존과 회차 상태 보존을 포함한 관련3묶음128PASS. 각 응답 수신도 실제로 늦었는지는738 진단만으로 분리할 수 없으므로 후속 운영 결과가 필요하다.
- 남음/next_start_here: 후속 후보 검토·CI·공식빌드·main·원 writer 단독 idle 교체 후 기존 정규 회차에서 실제 수신/검증 시각·완전 원천 진전·SDK/ERP5를 대조한다. 개발 dist는 새 후보이므로738 운영 빌드로 취급하지 않는다. 추가 provider 호출·새 감시/스케줄·강제 수집·TTL 연장·실패 재분류0. 기존5분 문서와 실제:50 trigger의 결정 근거는 원 owner가 확인하며 임의 cadence 증가는 하지 않는다. 전체 업무는 미완료다.

### 2026-10-17 이안카 시각 HOLD 진단 — 운영 반영 전

- 목적/정본: RP031의 시각 보류 원인을 사후 추정하지 않고 기존 읽기·상태·heartbeat 경로에 남긴다. 기준 main/운영은 PR735 `aab788892b1acb2ce8f7df744c6010def6ee58c9`, 진단 초도 코드 revision은 `0e7f6652d165bb420a03d952e9c031fc5114aff1`이며 최신 검증 대상은 PR738 head다. 실제 source/API와 원본 백업은 저장소 밖 비공개 증거다.
- 운영 검증: 원 writer가735를18:21:28에 적용했고 Codex가653파일(빌드650+부속3)·필수4자산·현재/원복 import를 독립 대조했다.18:50정규는18:56:02 exit0/원천109=노출109, 동일2키의 SDK→ERP5 노출·차종 표시도 일치했다. 임시 원문 세부모델을 공개에서 숨기는 기존 변환을 그대로 검사했다.
- 미완료:19시 전체 회차는19:19:28 exit1/fresh19/RP031:ERROR였다. RP031은 IANCAR_ONE_DETAIL_SOURCE_DRIFT로 상품 쓰기0/이전 완전 관측 보존. 손오공 하향2·AP 원문/관측 갱신46의 총48건은 원본→receipt→현재SDK→ERP5 전수 대조 차이0, 가격·차종 이름 변경0이었다. 이안카 어댑터·캐시·runtime은 bfbc→aab 변경0이다. 과거19시 응답 진단 메타가 없어 목록/상세의 구체적 시각 차이는 가설이며 확정하지 않는다.
- 변경: SourceClockDiagnostic은 회차 port의 선택적 운영 메타다. 목록/확인 시각, 실제 재읽기·캐시·보류 수, 실제 한도, 응답 봉투별 사유와 최대4개 시각 표본만 기존 CycleRead→CycleState→heartbeat로 전달한다. 잘못된 시각은 원문 대신 null, 정상 시각은 ISO로 기록한다. 정상 읽기 뒤에도 최근 진단을 보존하며 checkedAt으로 이력과 현재 건강 상태를 구분한다. 차량번호·ID·API키·본문·가격을 싣지 않는다. 새 수집기·로그 파일·writer·예약·업무 스키마는 없다.
- 보호/판정:15분 신선도·미래60초·목록/상세 순서·실제 재조회 분모의20% 한도·가격 매회 재조회는 유지한다. 같은 목록 syncedAt으로 정시 읽기를 생략하는 안은 요금 누락 반례로 총괄이 보류했다. 기존 onlyWhenSynced의 동일 시각 error 초기화도 별도 미해결로 기록한다.90초 재시도·STALE 재분류·가드 완화는 이번 변경에 없다.
- 검증: 관련119검사, 공식 build, architecture/data-access boundary 및 diff-check 통과. 캐시 적중10/재조회20에서 한도4를 그대로 기록하는 반례, 오류가 RAW/상품 쓰기에 도달하지 않는 보호, 잘못된 시각·임의 오류의 본문/키 유출 방지를 검사했다. Core/Canon·독립 검토와 진단 코드의 운영 로그 실증은 아직 남음이다.
- next_start_here:19:50·20:00 기존 예약의 실제 RP031 완전 읽기·원천 시각 진전·SDK/ERP5를 확인한다. 코드가 있는 것과 운영 적용을 구분한다. 진단 PR 검토/CI 후 main 반영·적용은 기존 원 writer 한 명만 하고, 실행 중 빌드 교체·새 감시·강제 수집·캐시/잠금 삭제를 하지 않는다.55후보·MUCA는 총괄의 별도 후속이며 전체 수집/정제/출력 정상화 완료로 처리하지 않는다.

### 2026-10-17 17시 회복 실소비 검증 — PR707 선통합 / PR735 정합

- 실제 수집: 기존 runtime bfbc4c7의 정규 회차 08:00:03.565~08:18:11.749Z(17시 KST)는 exit0, HEALTHY/fresh20/unhealthy0/exempt0이었다. RP031은 재노출1/되읽기1, RP012는 하향1·재노출1/되읽기2였다. 원천별 source/exposure 수는 회사 업무 정본 대수로 확대하지 않는다. 직접 runtime·예약·차량 DB 쓰기0.
- 정확 3건 실대사: 같은 RP031/RP012 plan digest의 정확 새 백업3개를 08:21:32.114Z 동일 read-only transaction으로 되읽었다. RP031 false→true·가격변경/API200, RP012 false→true·가격불변/API200, RP012 true→false·NOT_IN_API·가격불변/API404였다. 모두 4단 이름 보존/예상HTTP 일치. NOT_IN_API는 완전 목록 부재이며 명시 판매완료나 삭제가 아니다. 하향 차량의 옛 원천 관측 시각 보존을 현재 전체 수집 실패로 해석하지 않는다.
- 시각/정책: RP012 실제 source observedAt 08:08:55.558Z와 직전06:37:46.656Z의 간격은5468.902초=91분8.902초(당시90분 경계68.902초 초과)다. 새 heartbeat/전체 종료는08:18경이라 source 관측과 collector 완료·알림 시각을 구분한다. 이후 원운영 Claude가 커맨드 승인/PR737·C1017-16391a60 근거로 무기한 SONOGONG_LOCKED 면제를 제거하고 다음 프로세스부터135/240 임계값을 적용했다. Codex는08:23:45Z 현재env literal/백업 존재·SHA를 독립 조회했을 뿐 수정하지 않았다. 새135를17시 역사 판정에 소급하지 않으며18시 실제 적용 확인은 남음.
- 코드/검증: PR707 exact dffd7978은 혼재 모델 null 안전 보완36PASS/build 및 독립 동의·Core/Canon SUCCESS 뒤08:29:54Z 정상 merge(main d38ddbdb)했다. branch/원래commit/기능 범위를 보존했다. 배포 trigger 파일 변경0으로 운영 배포와 구분한다. 기존 PR735의 차단3건 보완2e795f84는 독립 차단0/23 PASS, 로컬157PASS/build 및 실제 CoreCI SUCCESS였다. 최신main 결합은 NEXT 인계 문서 한 충돌의 양쪽 기록을 모두 보존했고 기능 충돌은 없었다. 새 결합 head의 Canon/Core 재검사와 아이언 최초 갱신 계획 검증이 남음.
- 품질 잔여: FUEL_UNRESOLVED는 손오공 원천 연료 미확정 행, DEPOSIT_RULE_DIFFERS는 기간별 API 원문과 기존 정책 산출 대조 항목이다. 회사 차량/정산 건수로 세지 않는다. PR735는 아이언 파싱·AP EV 별칭·F01 실제 조건 선택만 보완하며 손오공 정책·인수형 공급, ERP5 PR115/169 실반영, 직원 권한 Excel/수수료 연결, F01 실publisher는 별도 미완료다.


### 2026-10-17 PR707 인계 — 원산지 피드 계약 파일 한정

- 목적/정본: 총괄의 공식 소유 이관에 따라 기존 work/freepass-data/public-feed-origin-20261016 / PR707을 인수했다. 원래 8de44d95를 보존하고 latest main d7e64014를 정상 merge한 b8552ab8이며 force/rebase/이력 재작성은 없다. 실제 기능 범위 4파일 중 계약 변경은 contracts/public-product-feed-v1.schema.json 하나다. contracts/ 전체나 F01 규격을 소유·변경하는 PR로 취급하지 않는다. 이 범위 명시는 guard 우회가 아니며 원산지 기능을 삭제하지 않는다.
- 기존 변경: 공개 피드의 optional origin은 제조사 정본 표기/별칭에서 국산·수입/null로 읽기 전용 파생한다. DB·원문·차종 마스터에는 쓰지 않는다. 제조사 단위이므로 같은 제조사의 모델별 차이는 판정하지 못한다. 실제 차량별 원산지 확정이나 소비처 연결·운영 배포 완료로 표현하지 않는다.
- 독립 검토 보완: 제조사만으로 국내/수입이 섞이는 알려진 모델을 국산 확정하지 않도록 기존 함수에 null 안전 제외를 추가했다(볼트 EV/EUV·일부 쉐보레 SUV·르노 마스터/조에 등). 이 표는 수입 확정이나 차종 이름 변경을 하지 않으며 혼재 제조사에서 모델조차 비면 null이다. 원피드의 model을 같은 정규화 함수에 전달하고 스키마 설명에도 제조사 기준/혼재 확인 필요를 명시했다.
- 검증/남음: maker-origin 4/public feed 32 = 36 PASS, 새 exact CI와 이 보완의 독립 검토를 회수한 뒤 총괄 반영 관문으로 진행한다. PR735의 다른 F01 계약 파일과 내용 중복은 없으나 현재 canonical guard는 디렉터리 단위로 판정해 PR707 통합 전 PR735를 차단한다. 가드 삭제·임의 policy 완화·F01 spec 제외·PR707 닫기로 우회하지 않는다.
- next_start_here: 같은 PR707 최신 head의 코드·CI·검토를 확인하고 정식 반영 뒤 PR735의 canonical guard를 다시 실행한다. 운영 runtime pin/예약/Sheet/DB 직접 변경 0.


### 2026-10-17 16시 실회차 결과와 5개 표본 후속 — C1017-c3cf7649

- 수집 결과: 기존 PR732 runtime의 16:00:03~16:08:23 회차는 인증/preflight/CYCLE_ERROR 0, RP031 하향 2건 APPLIED/엔진 되읽기 2/2, 다른 18개 원천은 변경 0 적용 생략이었다. RP012는 45분 보호 간격으로 HOLD여서 전체 exit 1이다. freshness HEALTHY는 fresh 19 + RP012 exempt 1이며 20개 전부 신선 통과가 아니다. Codex의 운영 파일·예약·차량 DB 직접 쓰기는 0이다.
- 실소비 검증: 같은 RP031 plan digest의 정확 2개 백업과 현재 raw 부재 표식을 대조했다. 완전 목록에서 미관측된 두 건을 기존 정책으로 비노출 처리한 것이며 판매완료 명시나 삭제가 아니다. 16:10 동일 transaction의 Firestore readback에서 노출 true→false/상태 불가, 가격·4단 이름 보존을 확인했고, 같은 2개 상품 키의 운영 ERP5 API는 모두 404였다. 원천 관측/상품 관측/Firestore update/consumer 조회 시각은 구분한다.
- 손오공 간격: 실제 pass 15:37:34.561 → nextEligible 16:22:34.561, 원천 관측 15:37:46.656 → 90분 정체 시각 17:07:46.656이다. 기존 다음 17시 회차의 RP012 접근이 늦으면 정체 공백이 가능하며 무기한 SONOGONG_LOCKED exempt가 이를 숨길 수 있다. 원운영 owner/감독에게 전달했고, 보호 간격 우회·수동 수집·새 예약은 만들지 않았다.

| 표본 | 확인한 결함 또는 보존 상태 | 준비와 검증 | 정식 적용/되읽기 남음 |
|---|---|---|---|
| 손오공 K3 | Data paid 옵션 1개가 운영 ERP5에서 빠짐. RETURN 5개 금액은 보존. BUYOUT 실제 3개 조건/최신 fee ledger 연결은 미완료 | 기존 ERP5 PR169, exact 88cbb598의 공개 DTO·초기 HTML 보완/목록 배열 제외, 로컬 70 PASS, 자동 Preview build 864 PASS. 가격·보증금에 옵션비를 더하지 않음 | GitHub runner가 결제/한도로 미시작. Preview는 ERP4 feed, production만 Firestore/WIF여서 Preview 옵션 null은 환경 차이다. 동일 production reader 검증/정식 배포 뒤 readback, BUYOUT 계약·수수료 공급과 Excel/F01은 별도 |
| 오토플러스 니로 EV | 원문 덩어리 sub_model, 빈 trim·연료·연식 | 기존 master/trim 유일 pair, 원천 EV·2023·에어 근거 고정. 기존 fuelName으로 EV→전기/원문 별도 보존 후보. adapter 6/spec 4/TS scoped 0 error. 기존 정체성→트림 2단계 plan 순수 검증 | 각 단계 직전 원본·master 재조회/정확 digest 승인·backup/CAS/readback. RP023 원천 제원 fill opt-in은 변경하지 않음. AP 독립 Claude 검토 TIMEOUT은 PASS 아님 |
| 아이언 K8 | 기존 4단 이름/트림은 보존. Source의 실제 72개월이 운영 ERP5에서 누락. 현재 정규 수집 대상에 IRON이 없음 | 기존 adapter HTML page 구분자/금액 단위 후보, 실제 원천 42개 완전 읽기. ERP5 PR115 caeeb4f는 72개월 4개 표본 가격행 보존 후보, original/local/remote ref 보존 | Source 후보 검토/운영 owner의 기존 수집 대상 연결 승인·등록 및 다음 회차. ERP5 PR115 정식 채택/실운영 72개월 되읽기. PR169와 정적 patch 호환은 실제 통합 PASS가 아님 |
| 이안카 Ray EV | stored 더 뉴 레이 ↔ 원천/마스터 더 기아 레이 EV TAM 불일치. 에어·전기·2026·4인승은 보존 | 기존 master pair/원천 근거 확인. 현재 ERP5에는 4인승·기존 옵션 원문 문장 1개가 보여 이전 5석/옵션0을 현재 결함으로 쓰지 않음 | ERP4 d11d0ccb migration에서 기존 확정 문서의 차종 검사 block 위반 때 확정=false/legacy_confirmed=true/HOLD로 보존한 기원을 확인. 표본도 같은 provenance와 IDENT:옛 세부모델 master 부재 사유다. 현재 문서만으로 후속 사람 입력 부재는 증명할 수 없어 추가 이력 대사 필요. 기존 main/PR698 계약 모두 이 표식을 거절하므로 플래그 삭제·범용 override 없이 정확 beforeDigest/source/master 증거 결합 정정 계약 검토·승인·readback 남음 |
| 아이카 캐스퍼 | 48개월 실제 조건 보존. 세부모델/트림·세대 근거 부족 | 대표가 지정한 예외. 임의 이름·개발코드·제원을 만들지 않음 | 원문/정본 근거가 들어오기 전 미확정 유지 |

- 최종 후보 반례 보완: native Claude의 3개 차단을 수령해 PR735는 DRAFT로 유지한다. 아이언은 공통 NO_PRICE_TEXTS(문의/협의/대시)의 해당 기간만 제외하고 나머지 유효 가격 갱신을 통합 시험했다. 39원/007원/3,900억 등은 공통 월 대여료 범위 밖이라 UNKNOWN, 명시 천만원/억원은 단위를 정확히 해석하며 1.200만원은 모호해서 보류한다. F01 AP 단일 numeric 기간 키도 명시된 mileageLimitKmPerYear=20000을 받아들이되 원천·RETURN 근거는 필수다. 키/개월 불일치는 양쪽 기간을 HOLD, 보증금 null은 depositState UNKNOWN으로 일치시킨다. 변경 관련 5파일 157 PASS와 공식 build PASS; 새 exact code의 차단항목 재검토·원격 CI 남음.
- 개발 정합/검증: 소유 14파일 후보는 947464eb67e6eb89ed407ffe22544b2fcd9337fa로 보존했다. 철회된 인증 후보 두 commit만 정상 revert(729eb394/e7297bc5)했고 원본 commit·compiled2 정확 SHA 사본은 보존했다. 최신 main d7e64014e3b9bfc52aae72fbf7e9803f924c7ac8을 충돌 없이 정상 merge했으며 source-cycle 인증 source2는 main과 차이 0이다. 같은 범위 9파일 275 PASS/기존1 skip와 정식 npm run build(tsc+필수asset복사) PASS, 운영 runtime 변경 0.
- next_start_here: 최신 main의 PR705 explain:engine-refine을 기존 snapshot·master에 순수 재사용했다. AP NORMALIZED_CANDIDATE/이안카 VARIANT_MISMATCH/아이카 GENERATION_EVIDENCE_MISSING은 자동 MATCH로 올리지 않았다. 아이언은 저장 표시명을 조합한 입력의 모호함과 실제 공급사 원문을 구분한다. AP 정체성→트림 2단계 정확 plan과 이안카 migration provenance 정정 계약을 이어 검토한다. ERP5 옵션은 기존 PR169/같은 원격 가지에서 계속하며 새 가지·새 writer를 만들지 않는다. 운영 gate 미통과는 완료로 세지 않는다.

### 2026-10-17 16시 정규회차 관측 — PR732 원작성자 배포 복구

- 목적/대상 revision: C1017-c3cf7649를 유지한다. 운영 `C:/dev/fd-cycle`은 다른 담당의 PR732 `bfbc4c7b5499dfbde8904b879d332686691a2cbe`로 바뀌었다. 아래 `dd5b0df8` 기반 Codex 인증 재사용 후보의 적용 허용은 베이스 변경으로 철회됐으며 원본·백업·시험 증거만 보존한다. 두 인증 구현을 겹쳐 적용하지 않는다.
- 변경/검증: 원작성 Claude가 15:48:33 빌드 디렉터리를 교체했으나 정식 `npm run build`의 스크립트·계약 복사 단계가 누락됐다. 15:50 예약은 약 1초 뒤 exit 1, 새 엔진 결과 로그 없음; Codex 읽기 전용 import에서 `dist/scripts/supplier-input-sheet.mjs` 누락을 재현했다. 원작성자가 15:54:01 스크립트 2개·계약 2개를 복구했다. 이후 원작성자의 15:55:26 임시 원복과 15:55:36 취소 재적용 인계가 있으며, **15:56 독립 조회**에서 운영 HEAD `bfbc4c7b`, 네 자산의 source/dist SHA 모두 일치, runtime import 성공을 확인했다. 컴파일 mtime 15:46:20과 실제 교체 시각은 구분한다.
- 남음: import 복구는 정규회차 성공이 아니다. 기존 16:00:01 예약의 node 27960이 실행 중이며 원천 완료·RAW 적재·Firestore 적용·ERP5 실값을 이어 확인한다. 두 기존 예약은 enabled 상태를 유지했고 Codex의 운영 파일 변경·예약 조작·수동 수집 기동은 0이다. 운영 후속 작성자는 PR732 원작성자 한쪽, Codex는 독립 되읽기와 정제·출력 후보를 맡는다. 기존 10-14 운영 인계의 `tsc` 단독 지시와 정식 build 복사 단계 차이는 원작성자의 runbook 정정 대상으로 전달했다.
- 표본/next_start_here: 기존 비공개 5대 표본과 같은 정확 ID를 재사용한다. **07:01:40Z(16:01 KST)**의 동일 read-only transaction으로 이름·제원·가격 키·상품 관측 시각을 다시 고정했다. 이안카는 현재 4인승이며 ERP5 옵션 원문 문장 1개가 보이므로 이전의 5인승/옵션 0 관측을 현재 오류로 쓰지 않는다. 오토플러스 EV 별칭은 기존 `fuelName` 재사용, 원문 `source_fuel_text` 보존과 미인식 연료 미추정 후보를 같은 개발선에 준비했다(어댑터 6 + 제원 4 PASS, 어댑터→기존 fill 경로에서 `전기`·`2023`·`2023-06` 정밀도 보존 확인). RP023 운영 opt-in 확대나 차량 DB 쓰기는 하지 않았다. AP 차종 정정 2단계 계획은 순수 validator 확인까지만; 별도 Claude 반례 검토는 REVIEW_TIMEOUT으로 답변이 없어 PASS가 아니다. 정규회차 결과와 ERP5 대사 뒤 이 항목을 갱신한다.

### 2026-10-17 인증 재사용 최소 운영 후보 — 베이스 변경으로 적용 철회 / 증거 보존

- 목적/대상 revision: C1017-c3cf7649, 기존 원천 수집의 반복 gcloud 인증 프로세스 노출을 줄여 ERP5 원천 신선도 복구. 개발 `codex/erp5-source-delivery-20261017`의 `a2b9c741c47a499dd26a9c17b3da8ea1127ecc8a`와 `abb6561abbd80caf07bb449b141397a669204eb2`; 준비 당시 실제 수집기 `C:/dev/fd-cycle`은 detached `dd5b0df8f4d3505fca09efd67e92f0711e1c36fb`였다. 이후 운영 상태는 바로 위 PR732 인계가 우선한다.
- 변경/검증: 동일 gcloud 계정·권한·30초 deadline을 유지하는 프로세스 메모리 30초 재사용, 동일 context single-flight, credential metadata fence, 요청별 401 무효화만 준비했다. 관련 118 PASS / 기존 1 skip, TypeScript 5.9.3 scoped compile 오류 0, 최종 Claude 읽기 전용 확인 ANSWERED / exit 0. 첫 cold load의 30초 초과 가능성과 별도 공급사 원천 drift는 남는다.
- 적용 범위: 승인된 운영 후보는 `src/infra/source-cycle-firestore.ts`, `src/runtime/source-cycle-runtime.ts`와 대응 `dist/src` JS 두 파일뿐이다. 개발 커밋에 테스트 파일도 포함되므로 그대로 cherry-pick하지 않는다. source-only patch의 정상 Git commit과 compiled JS 두 파일 복사 방식으로 범위를 제한한다. 정상 hooks/gates를 우회하지 않는다.
- 남음: 06:40Z 실제 runtime root에 대한 academy operations 사전점검은 `DIRTY_WORKTREE_REVIEW_REQUIRED` HOLD다. tracked 변경 0과 기존 미추적 증거를 분리하되, 개발 source의 READY를 runtime operations READY로 바꾸어 해석하지 않는다. 정식 배포 경로 확인 전 운영 적용 0; 증거 삭제·이동·ignore·새 정책 완화 0. 두 기존 예약 모두 idle, 활성 writer/lock 없음, 다음 예약 2분 이상, 정확 HEAD/SHA/백업/원래 예약 상태 보존이 모두 필요하다.
- next_start_here: 같은 담당·장부에서 비공개 `C:/Users/admin/.codex/private/source-cycle/art/C1017-c3cf7649-token-runtime/`의 고정 release plan, 백업, 승인 릴레이, source-only patch, metadata-only inventory를 재사용한다. 15시 실회차와 15:50 RP031 예약 결과를 관측하고 정식 사전점검 회신을 받는다. 기존 회차를 강제 종료하거나 중복 수집을 수동 실행하지 않는다. 적용 뒤에도 원천 완료 시각·상품 관측 시각·발행 시각·ERP5 조회 시각을 구분하여 되읽기 전에는 복구 완료로 보고하지 않는다.

### 2026-10-17 ERP5 실제 공급 정합성 — C1017-c3cf7649 (진행 중)

- 목적/정본: 동일 작업의 실제 공급사 원천 → Data → ERP5/F01/Excel 전달. 기반 main `b2dd2204e1016445ddcb1f80a17d687f0d86fa90`, 작업 가지 `codex/erp5-source-delivery-20261017`. 원래 dirty checkout과 운영 `C:/dev/fd-cycle`은 수정하지 않았다.
- 준비한 변경: Iron HTML `&amp;page` 링크 해제(24행 반복 → 읽기 전용 실측 42행 complete), 원문 명시 원/천원/만원의 정확한 정수 처리와 원문 보존. 모호한 금액은 UNKNOWN. 가격 보류 때 기존 판매 가능 문서를 철회하거나 관측시각을 새것으로 바꾸지 않는다. 실제 판매 불가 상태는 기존 하향 경로를 따른다.
- F01 전용 선택 계약: 실제 RETURN, 1/6/12/24/36/48/60개월만. RP023은 명시 연 20,000km tuple만. 중복·충돌 HOLD, 부재 null, 월 주행 단위 보존. Data/ERP5 전체 기간 계약은 축소하지 않는다. 아직 발행기 연결·시트 쓰기 없음.
- 소비처 별도 변경: ERP5 기존 PR115 `caeeb4f`에서 72개월 누락을 수정했다. 실제 source/stored 4대의 16개 가격행 대사: 현행 운영 72개월 4행 누락, 읽기 전용 후보 차이 0. 커밋/시험과 운영 배포는 구분한다.
- 실제 손오공 한 대 재조회: 원천 생성 `2026-10-17T05:29:34.488Z`, 읽기 `05:37:41.220Z`. 차종 4칸은 기존 Data/ERP5/F01에 이미 일치. 원문 개발코드 생략은 새 자동 정제에서 NORMALIZED_CANDIDATE이므로 기존 마스터/연식·트림 pair 근거로 승인된 매핑 경로를 보완해야 한다. AI가 코드·제원을 발명하지 않는다.
- 전달 결함: 손오공 원천 선택옵션이 Data `api_options_paid`에는 있으나 실제 ERP5/F01 표시에서 누락. ERP5 기존 `work/freepasserp5/api-options-20261015` 자산을 발견했고 owner 조율 중이다. 신규 옵션 엔진을 만들지 않는다. 원천 인수형 가격은 수집 raw에만 있으며 현행 정규 terms/ERP5에는 누락된다. F01의 인수형 제외와 별개의 문제다.
- 수수료: 같은 실차의 과거 ledger와 현재 원천 금액이 달라 과거 계산값을 CURRENT로 사용하지 않는다. main `dbfee16a`/PR516/이 문서가 가리키는 PERIOD-FEE-LEDGER-DESIGN의 10/12 결정이 오래된 F04 10행보다 우선한다. 반납 24~60은 원문 F04 173행과 후속 결정 모두 UNKNOWN. 인수형 Q12 부재를 반납형 또는 옛 Q12로 대체하지 않는다. 실제 개별 상업값·개인 식별자는 비공개 증거에만 둔다.
- 검증: targeted source/F01 113 PASS, build PASS. 전체 시험 후 두 실패를 발견: 기존 시험의 가격 보류 재발행 기대는 관측시각 보존 요구에 맞게 수정했고 관련 36 PASS, 별도 무인 점검 timeout은 단독 재실행 3 PASS. 전체 final 재검증/최종 Claude 검토는 아직 남음(300초 검토 timeout은 PASS 아님). `exposure-apply.mjs`는 Node로 실행하는 기존 스크립트의 shebang을 주석으로 바꿔 Vitest import 파싱 오류만 해소했다.
- 실제 적용: 운영 DB/Sheet 쓰기·수집기 pin 변경·운영 배포 0. F01 현행 6탭 발행기/운영 pin 미확정, 옛 RTDB 발행 workflow는 disabled 상태이며 재활성화하지 않는다. Excel 실제 소비 경로도 아직 미연결.
- next_start_here: 같은 장부/기존 개발선을 유지한다. 비공개 `C:/Users/admin/.codex/private/source-cycle/art/C1017-c3cf7649-sonogong-*`에서 원문/정규결과/실제 ERP5·F01/정책/과거 ledger/수수료 dry-run을 이어 읽는다. 원천 보험·정책 충돌, 새 수집 차종 매핑, 옵션/인수형/내부 수수료 제공·Excel 연결, F01 owner와 실제 발행기, 최종 검증을 해결한 뒤 별도 운영 적용 게이트를 거친다.

### 2026-10-14 이안카(RP031) 단일 작성 주체 — 옛 발행 경로 폐기, 보증금은 엔진 근거

- 목적/정본: 대표 10-14 «옛날 구버전 거는 과감하게 폐기해, 겹쳐 쓴 거 덮어쓴 거 과감하게 폐기, 어설프게 양립하다가 다 망해». 가지 `work/freepass-data/iancar-single-writer-20261014`.
- 변경: 새 판정 `readIancarEngineDeposit`(엔진 표식 + `source_cycle_record.terms` 항과 price 금액 대사, 짧은 신선도 창 없음, ONE 0원=ZERO) 로 호환 응답·0원 감사·카톡 참고 3곳 전환, `readIancarPublishedDeposit` 삭제. 옛 writer(`publishIancarPhaseOne`·`restoreIancarPhaseOne`·`withdrawIancarPublication`·`iancarAbsencePatch`·`iancarFactsRefreshPatch`), runtime 래퍼, CLI `--sync` 계열, 감시 실행기, 직접 ERP 수집 삭제. 사진 경로는 `src/infra/iancar-photo-firestore.ts`(사진 전용 복원 포함), 백업 인코딩은 `src/infra/iancar-backup-value.ts`. 엔진 문서의 개월 별칭 키는 엔진 대표 항 기준으로 조건 목록에서 뺀다. 카톡 참고 스키마: depositRule.code `IANCAR_ENGINE_SOURCE_EVIDENCE`, 무보증 근거 field `source_cycle_record.terms` 추가, 옛 `publicationEvidenceReason`/`publicationDecision`(STALE HOLD) 삭제. Firestore 데이터 삭제 없음(코드만).
- 남음/next_start_here: ERP4 이안카 단계(옛 pin)를 ERP4 쪽에서 먼저 끈다. 엔진 미작성 옛 이안카 문서는 보증금이 UNKNOWN 으로 보인다(엔진 회차가 덮어쓰면 해소). 사진은 `--photos` 경로로만.

### 2026-10-13 원천 엔진 무인 회차 — ERP5 1시간 간격 자동 반영 (PLN)

- 목적/정본: 대표 10-13 「1시간 간격으로 업데이트 되는지 개발피시 돌아갈수 있게끔 해」(ai-ops 결정 장부 10-13 «원천 엔진 실행 기반»). 가지 `work/freepass-data/plate-mask-20261013`(PR #567 head `9ca4308` 기반), 설계·절차 [SOURCE-ENGINE-UNATTENDED-20261013](SOURCE-ENGINE-UNATTENDED-20261013.md).
- 변경: `runUnattendedSourceCycle`(계획→변경 있으면 같은 회차에 기존 승인 경로로 적용, 변경 0 이면 생략), runtime CLI `--unattended`(env `SOURCE_CYCLE_UNATTENDED=1` 옵트인 필수, `--apply`/`--plan` 혼용 거부), `scripts/run-source-cycle.ps1` 실행기(비공개 EnvFile·결과 jsonl), `register-source-cycle.ps1 -Unattended -IntervalMinutes 60`. 기존 blockers·백업·CAS·되읽기·3회 정지·수동 승인 경로 유지.
- 검증: 관련 3파일 137 PASS(신규 4건 포함), build/arch/boundary PASS, ps1 5.1 구문 0오류·등록 DRY_RUN 확인. 운영 등록·실제 적용은 미실행.
- 남음/next_start_here: B3Q(DEV)가 문서 절차대로 env 파일 준비 → 1회 수동 실행 → 60분 등록 → 두 회차 jsonl·ERP5 되읽기 보고. PR 은 gh 연결 PC 에서 생성.

### 2026-10-13 SOURCE-ENGINE SPEC3D + 3E 오프라인 구현

- 목적/정본: `SOURCE-ENGINE-SPEC3D-20261012.md`; 시작 revision `a044f43f60bc9172ef343154ab9fc93f2324d955`, 기존 WIP 보정 보존. SPEC 영수증으로 사전점검 갈음, 외부 도구 미사용.
- 변경: 아이카 MONTHLY_RENT 1개월 상품·차종 기반 UID·중복 보류 표시·장기/월렌트 별도 요약. 신규 편입 provider_name/policy_code 최빈값 및 기존 이름 설정 fallback, 이름 없으면 SUPPLIER_NAME_REQUIRED. UPDATE 두 필드 보존.
- 검증: 관련 5파일 260 PASS, build/architecture/data-access/diff-check PASS. 코드·시험·문서만 변경, 미커밋, 운영 쓰기0. 전체 시험/라이브/외부 독립 검토 미실행.
- 남음/next_start_here: [RESULT3D](SOURCE-ENGINE-RESULT3D-20261012.md) → SPEC3D → diff. 새 digest 계획 필요. 라이브 담당이 실제 월렌트 수·공급사 메타데이터·ERP5 출력을 확인한다. 정책코드 근거 없으면 null이며 운영 완료로 세지 않는다.

### 2026-10-13 SOURCE-ENGINE SPEC3C 빈 기간·번호미배정 보정

- 목적/정본: `SOURCE-ENGINE-SPEC3C-20261012.md`, 시작 HEAD `679c779d18f601c8e2124d71ff7f8999194da3bd`. SPEC 사전점검 영수증 사용, 기존 미커밋 변경 보존, 커밋 없음.
- 변경: 빈 기간 제외 회귀 고정. 아이카/F05 공통 계획에 번호미배정 수와 비차단 `ABSENCE_DOWNGRADE_SKIPPED`; 정상 UID 동작 유지·SOURCE_ABSENT만 생략. 실제 읽기 불완전은 적용 전 차단.
- 검증: 관련 254 PASS, build/architecture/data boundary PASS. 전체 3276 PASS/18 FAIL/18 SKIP; CLI 권한·홈 경로·로컬 서버 실행 실패로 전체 통과 HOLD. 네트워크·운영 쓰기 없음.
- 남음/next_start_here: `SOURCE-ENGINE-RESULT3C-20261012.md` → 관련 cycle 시험. 허용 환경에서 전체 잔여 시험과 새 라이브 읽기 계획 확인. 과거 계획/digest 재사용 금지.

### 2026-10-13 SOURCE-ENGINE SPEC3B 아이카 실제 형식 보정

- 목적/정본: `SOURCE-ENGINE-SPEC3B-20261012.md`, 시작 HEAD `679c779d18f601c8e2124d71ff7f8999194da3bd`, 미커밋 작업 트리. 사용자 규칙대로 SPEC 사전점검 영수증 사용, 네트워크/외부 도구 생략.
- 변경: 장기보증 공통값, 36/48/60개월 값 있는 기간, E+F 차명/원문 보존, 출고불가만 판매 불가, 숨김 제외, 월렌트 관측 전용 및 기존 월렌트 문서 하향 제외. 기존 runtime gws/Firestore 백틱 미커밋 수정 보존.
- 검증: 관련 9파일 281 PASS, build/architecture/data-access/diff-check PASS. 라이브 읽기·운영 쓰기·커밋 0.
- 남음/next_start_here: [RESULT3B](SOURCE-ENGINE-RESULT3B-20261012.md)에서 파일·시험·HOLD 확인 후 연결 담당이 새 라이브 읽기 계획으로 기존 UID 대조. 아이언 실 envelope 적합성 HOLD, 운영 적용 미실행.

### 2026-10-13 원천 엔진 3단계 — REST runtime 코드·시험 / 라이브 적합성 HOLD

- 목적/정본: `SOURCE-ENGINE-SPEC3-20261012.md`; 시작 HEAD `3ac8cb283209eb9ae8c12bb55c49956b8359e9ee`, `work/freepass-data/source-engine-core-20261012`. SPEC 영수증으로 사전점검 대체, 커밋 없음.
- 변경: 기존 2단계 계획/제어를 재사용한 REST commands·전체 원본 백업/CAS/깊은 되읽기·receipt/복구, 차량번호 UID 및 미배정 HOLD, 여섯 원천 runtime 조합과 관측 전용 무쓰기. [결과·실행 한 장](SOURCE-ENGINE-RESULT3-20261012.md).
- 검증: 신규37/37, 관련265/265 PASS. 확장 ONE97/99: 기존 tsx `uv_os_get_passwd ENOMEM` CLI 실패2 재현. build/architecture/data-access PASS. Claude UNAVAILABLE. 라이브/운영 쓰기·외부 스크립트 실행·예약 등록·push0.
- 남음: 아이카 금액 헤더/아이언 listing 형식의 실제 적합성, F05/ONE private capture, 기존 UID 이행 및 전체 소비처 대조 미검증. 코드 시험을 운영 완료로 확대하지 않는다.
- next_start_here: RESULT3 → runtime 합성 시험 → 연결 담당의 비공개 live dry-run. 승인 digest는 외부 입력이며 예약 자동 적용은 아직 연결하지 않았다.

### 2026-10-13 원천 엔진 2단계 — 반복 사이클 코드·시험 / 운영 연결 HOLD

- 목적/정본: `SOURCE-ENGINE-SPEC2-20261012.md`. 대상 HEAD `91eff5ee57799e6d88d0638245bd00d5c259884d`, `work/freepass-data/source-engine-core-20261012`; 이번 커밋 없음. SPEC 영수증으로 오프라인 사전점검 대체.
- 변경: UID 기반 하향/편입/재노출/조건갱신 계획, digest 승인·전체 백업/CAS·키순서 무관 되읽기, 계약잠금/불완전 누락 방어/하향 비율 상한, 파일 잠금·3회 실패 정지·heartbeat, 설정형 원천 플러그인·F05/ONE 변환 연결, 15분 Windows 등록/제거 스크립트(실행 안 함).
- 검증: 신규41/41 및 관련7파일211/211 PASS, build/architecture/data-access/PowerShell 구문 PASS. 확장 ONE97/99: tsx 초기화 `uv_os_get_passwd ENOMEM` CLI 실패2. 전체 PASS 아님. Claude UNAVAILABLE.
- 남음: 실제 source mapping·UID live binding·CatalogStore command runtime·소비처 되읽기 미연결/미검증. 운영 쓰기·네트워크·배포·push·예약 등록0. [결과·실행 경로·정확한 HOLD](SOURCE-ENGINE-RESULT2-20261012.md).
- next_start_here: 결과 문서와 `tests/source-cycle.test.ts` → native 캡처 mapping/CatalogStore adapter → private dry-run UID 집합·digest 검증. 지휘통제실이 코드 검토/커밋하며 운영 연결은 별도다.

### 2026-10-12 원천 엔진 골격 — 오프라인 작업

- 정본/목적: `SOURCE-ENGINE-SPEC-20261012.md` 및 설계 사본, source-engine-core 작업선. 시작 revision `62906b2f2cc997aaba7dde2f1c6cdce2d08b1d93`.
- 변경: UID 기반 공통 계약·원천별 만료·source_runs heartbeat 투영·F05 기존 수집/정제 adapter·행별 반영 계획/백업/CAS/되읽기 골격·CLI HOLD JSON. [결과와 정확한 적용 경계](SOURCE-ENGINE-RESULT-20261012.md).
- 검증: 최종 관련 170/170 PASS, build/architecture/data-access/diff PASS. 전체는 3171 PASS/20 FAIL/18 SKIP(후속 시험1개 추가 전). 환경 제약 실패를 PASS로 세지 않음.
- 남음: BLOCKED_NETWORK — 실제 F05/Firestore 103건 대조; UID live 열·binding 이행·실제 CatalogStore command adapter 및 소비처 연결 미완료. Claude UNAVAILABLE. 운영 쓰기/push0.
- 커밋 BLOCKED_FILESYSTEM: Git metadata가 허용 범위 밖 `C:/dev/freepass-data/.git/worktrees/fd-engine`이라 index.lock 권한 거부. 새 커밋 없음, 작업 트리 보존. next_start_here: 결과 문서의 9파일 diff를 검토하고 Git metadata 쓰기가 허용된 환경에서 커밋 후 명시된 연결·실측 순서로 진행.

### 2026-10-13 공통 시트 15분 예약 적용 연속 실패 원인·완화 (shared-sheet-refresh-fence)
- 원인(비공개 증거 apply.json 으로 확정): 10-11 22:03Z `ec840d36` 가 넣은 operationalRefresh 울타리 `maxObservationAgeSeconds=900` 을 적용 단계 자체 소요(사전 재계획+RAW 적재+listOffers, 실측 17분)가 넘겨 첫 CHANGE 명령부터 `CANONICAL_COMMAND_REJECTED`(held 1·remaining 174). 10-11 22:15Z 이후 예약 적용 전부 실패, 마지막 성공은 10-11 16:42Z 수동.
- 완화: 울타리 상수 `OPERATIONAL_REFRESH_MAX_OBSERVATION_AGE_SECONDS=3600`. Codex(gpt-6-astra) 검토: 원인 동의, 단 «임시 완화» — 라이브 재캡처 대조가 긴 전처리 «전»이라 첫 명령 시점 신선도 보장이 아님. 정식 해결 = 전처리 후 재캡처·검증시각 결합 또는 적용 단계 지연 축소(중복 preflight·반복 listOffers·직렬 저장 계측). 01:32Z~23:47Z 회차의 출력 없는 `SHARED_SHEET_JOB_HOLD` 는 별도 예외(원인 미확정) — PR #571 의 사유 코드 노출로 확정.
- next_start_here: 반영 후 다음 예약 회차 apply.json 이 APPLIED/PARTIAL_HOLD 인지 확인 → 적용 단계 구간별 계측 → 정식 해결 설계.

### 2026-10-12 수수료 미확정 분류·아이언/우리캐피탈 신차 선출고 기준

- 상세 표: [FEE-UNCONFIRMED-TRIAGE-20261012.md](FEE-UNCONFIRMED-TRIAGE-20261012.md). 계획 재실행(쓰기 0) 확정 4,880→4,976, 미확정 8,942→8,846.
- 코드: ① 원문 「구분」 «신차(선출고|견적출고)» 명시분 읽기 ② 아이언(RP006)·우리캐피탈(RP020) 신차렌트는 선출고 규칙(F04 139·50행)으로, 차량가액은 원문 전체.차량가격(신차렌트만). 손오공 차량가액 판정은 변경 없음.
- 남은 HOLD: 이안카·아이카 «대표 협의/확인 대기»(자동 질문 금지), 아이언·우리캐피탈 차량가격 없는 상품 76행, 아이언 중고렌트 비표준 기간 13행. apply 는 하지 않았다.
### 2026-10-12 수집 15분·이안카·손오공 (collection-health-pipeline)
- 감시 스크립트 `scripts/collection-health-watch.mjs`(gh 읽기만)+작업 스케줄러 등록 스크립트 추가, 첫 실측 7일 준수율 4.0%. 마지막 예약 실패 원인은 관문이 아니라 적용 HOLD(CANONICAL_COMMAND_REJECTED, 18대) — #490 의 가드 종속 서술 정정. 가드 완화는 하지 않음. 이안카는 코드 문제가 아니라 스케줄러 PAUSED/pending 운영 항목, 손오공은 RAW→후보 정규화 미연결. 상세 [COLLECTION-HEALTH-OPS](COLLECTION-HEALTH-OPS.md). next_start_here: 지휘통제실 승인(보조 트리거·이안카 대사·손오공 읽기 시험) 뒤 진행.

<a id="limited-open-readiness-20261012"></a>

### 2026-10-12 비UI 한정 오픈 readiness / 권위 설명 정착 / 최종 QA HOLD

- 범위·소유: 대표가 승인한 기존 legacy 공개상품 목록/상세/공유/정보용 견적 범위만 인계한다. OTP·로그인·수수료·정식견적 발행·계약·정산·신규Canonical 전체cutover는 별도 HOLD이며 이 표가 오픈 PASS나 전체Data완료를 뜻하지 않는다. 01은 기존 Work에서 최신 main `604dbc85adbad395e8fffbf3e675a9554dbaf16b`의 privacy520·fee/source 섹션을 보존해 NEXT1파일만 기록한다. 실제 QA/서비스/문서 관측은00·각 owner 제공근거이며01의새운영조회가 아니다.
- 운영 시점 분리(00/20 영수증): Data `freepass-data-read-00034-6r7`, source `2ebdb18822416847b2019f6506b7b0d65daf0ee2`, image `sha256:6becfc2456536d17f5b44c236e5e5d37b8dae1873e9fc120825649bbe18b7d62`의07:34 배포·fact200/401/403 PASS는 [기존 실행 패킷](#single-product-runtime-readback)에 보존한다. 08:21:12.942 KST control-plane GET1에서는 created/ready revision·traffic100·source/image 결속 TRUE만 확인했고 현재 Ready 상태 enum은 UNKNOWN이다. 과거Ready PASS를새현재상태로소급하지 않으며 runtime변경0이다. 문서main과실serving source를혼동하지 않는다.
- 저장 권위·분모(00/B3Q 인수,01 원본미열람): legacy mirror의 GitHub run `38172608462`/workflow source `b5462911390020b11345e779f85edecba31318d9`와 B3Q 제공 selected engine `fb35bfb6a0257e973e93403ab4c67a0c90a46619`/snapshot `20261011203652649-2cd3156e00f2`/관측05:36:52.649 KST는 한정legacy조회 근거이며 현재Canonical 또는현재공급사신선도 증거가 아니다. engine/fullsnapshot/parity는B3Q영수증범위이고01새전량되읽기·모든소비처cutover검증이아니다. 후속run `38173031361`은RP031전용FAIL이며현재LKG보존은UNKNOWN이다. B3Q readback의원천07:16:56.462/accepted07:21:53.049/readback08:10:01.358 KST와headstable/RAW175·candidate175·lineage5089·Canonicalcommit0는각각다른시점·분모/판정이며 CURRENTmetadata를공급사신선도·legacy소비증명으로확대하지않는다. Canonical FAIL·commit0을숨기거나합산해전량정제·ACTIVE발행 PASS로세지 않는다. supplier freshness는별도UNKNOWN이다. 이번인계에새원천수집·writer·DB권한은추가하지 않는다.
- 판매 판정(00/14 source검토 인수): 알려진 RP031 `publication_withdrawal` 두객체형은 해당상품의 공개판매중단 HOLD(사진만중단하는표시·삭제·다른공급사전량중단 아님)이며임의marker는UNKNOWN으로보존한다. ERP5 server mask가필드를수신하는 CODE근거와실판매predicate가그의미를전부반영하는지는별개로갭을기록한다. 객체존재만으로승인·정상판매·전량불가·현재liveflag를추정하지않으며이력/계약삭제0을보존한다. 권한profile은publicDTO가아니며수수료/사진전용권한을자동확장하지 않는다.
- 서로다른 QA 관측(00/ce96 실행·20 횟수관리 영수증 제공,01 원본문미열람): FIRST_GO_11 문서GET1은09:26:37.729 KST, SECOND_GO_12 추가GET1은09:42:11.718 KST이며누적2/retry0이다. SECOND 원문의현재top-level `p.image_url`은같은상품 ERP4 `/api/img` 구조이고 `p.image_urls`는ARRAY/URL구조유효47·무효0이다. 같은SECOND 원문의nested 과거저장필드 `p.iancar_photo_source_original.image_url`과`.image_urls`는각각VALUE_TYPE NULL이다. ONE 검사값은비어있지않은STRING이며현재 `p.photo_cache.urls`는ARRAY/구조유효14이다. `p.photo_cache.src`와 `p.photo_link`에서선택한첫scrapable link의trim동등은true지만각존재는UNKNOWN으로유지한다. 실제주소/원문은기록하지않고구조검사를실HTTP성공이나사진존재로확대하지 않는다. FIRST의provider/status와SECOND의image를하나의atomic snapshot으로결합하지 않는다.
- QA 판정 한계: 사용함수3개의정의가로컬Git `9a767e79b8a825ddb8a6317ae63fa8446c142185`와동일하다는확인은 CODE결속이며실운영origin/HTTP사진/전체DTO는UNKNOWN이다. ERP5 후보 `9a767e79b8a825ddb8a6317ae63fa8446c142185`의기존대표사진404는실패이력으로보존하고원인확정·복구·최종production/public QA PASS로바꾸지 않는다. 기존originallist 재사용은표시용기존경로의근거일뿐새Data승인/DB권한이아니다. 실helper/root최종검증은그영수증전UNKNOWN이며추가live사진조회0이다.
- 권위 설명 정착: 원래 [PR519](https://github.com/freepass-creator/freepass-data/pull/519) head `bdae775fadb4e7dc8abec297a39109768e39b786`의정적28/독립28 PASS와Core38184834914 SUCCESS·Canon38184834980 actor가지/당시516 contracts claim FAIL은 [대체 인수 영수증](https://github.com/freepass-creator/freepass-data/pull/519#issuecomment-6115780422)에보존한다. 516·520 정상병합후본인기존Work에서동일4파일만인수해 [PR521](https://github.com/freepass-creator/freepass-data/pull/521) head `52738335ffd371d86718eadec33d3daa656fd493`/base `63114cadd8fbb0ed867ae947d5391d3f679a69a1`를일반merge `604dbc85adbad395e8fffbf3e675a9554dbaf16b`로09:50:38 KST 정착했다. Core38189422187/job114618761111 SUCCESS09:50:08 KST,Canon38189422569/job114618762950 SUCCESS09:48:39 KST,12·21·00 내용동일성review PASS·검토tree diff0·기존bdae4파일diff0이다. profile은POLICY_DESCRIPTION_ONLY/effectiveGrant=false,ERP5 pinned28 코드참조CODE_CONFIRMED vsliveIAM/집행UNKNOWN이며28정적검사를runtime권한검증으로세지 않는다. 기존Canon실패를소급PASS로바꾸거나guard를수정하지 않았다.
- next_start_here: root가한정legacy scope의최종production/public QA 영수증과기존helper/사진parity결과를결속하고대표404·predicategap·freshness/CANONICAL HOLD를지정owner범위에서판정한다. 정보용견적을정식견적/수수료/계약완료로승격하지않는다. 현재사진원인·권한집행·DataReady enum·전체cutover가미확인인동안미확인을0/정상으로채우지않는다. 이문서작업은source/contracts/workflow/IAM/secret/DB/서비스deploy·원천probe·사진GET·워밍0,원본checkout dirty185줄과다른owner의기존섹션을보존한다.

<a id="single-product-runtime-readback"></a>

### 2026-10-12 단건 fact 통합 / revision32 실패 / revision33·34·35 배포·실 단건 검증 성공

- 현재 판정: 단건 fact 코드는 CODED/TESTED, 후속 runtime source7a02/revision33·source2eb/revision34 및 아래 source57/revision35는 DEPLOYMENT VERIFIED와 고정 상품의 단건200/401/403 실검증 PASS이다. 사진 진단의 실 event·실사진 복구·원인은 별도 미확인이다. 전체 소비처 CUTOVER VERIFIED·성능 개선·전체 상품 충족은 HOLD이며 앞선 실패를 후속 성공으로 소급하지 않는다.
- revision35 진단 변경/소유: 10의 Domain observer와 12의 비공개 serializer/runtime 연결을 01이 통합하고 21이 privacy·공유 요청 실패 분류를 독립 검토했다. 공개 응답·승인·TTL·cache clock·DB/원천 호출 수는 보존한다. `vehicle_photo_read_failure`는 고정 operation/phase/reason과 제한된 시간값에 event를 더한 6필드만 기록한다. 공유 요청의 검증/원천 오류를 구분할 근거가 없으면 UNKNOWN으로 남기며 원문·식별자·URL·토큰·사진 hash 출력은 없다. 타이머 실패의 0은 합성 fallback일 수 있어 실제 0ms나 정확한 HTTP 지연으로 해석하지 않는다.
- 코드·main CI 분모: [PR527](https://github.com/freepass-creator/freepass-data/pull/527) final head `d118f611ad1fe75531aa5d72bf08dedd4e1a73ea`, merge `8f8a3e201e7f5fd80a6c482650f6a01dfbf91af6`(13:07:11 KST). Core `38202363895`/job `114658312590` 및 Canon `38202362605`/job `114658309191` SUCCESS, main 통합 Linux unit2928 PASS/12 외부환경 SKIP이다. 진단 6파일과 trusted source/helper/사전검증 5파일만 변경했고 selected source는 아래 2eb 기준 6파일로 분리했다. 사전검증은 인증 전에 정확한 source/tree/parent/ancestor→Linux 필수 검사·focused153→local Docker OCI label/consumer entrypoint를 검사하고 성공 flag 없이는 이미지 재사용도 허용하지 않는다. 실제 push 전 label 검사와 기존 baseline/private/pins/환경·3GET guard를 유지한다.
- 첫 사전검증 실패(20 실행,01 GitHub 상태 대조): [run38202567275](https://github.com/freepass-creator/freepass-data/actions/runs/38202567275)/deployjob `114658938936` FAILURE, 13:09:28 KST. trusted workflow `8f8a3e201e7f5fd80a6c482650f6a01dfbf91af6`에서 exact source57/tree/parent/ancestor·checkout은 성공했으나 git archive 폴더의 Git 정보 부재로 기존 공개 파일 검사 `git ls-files`가 exit128로 실패했다. selected Linux unit2567 PASS/1 FAIL/12 외부환경 SKIP이며 공개 ID 노출이 검출됐다는 의미가 아니다. focused153/local Docker/checked flag/인증/이미지 게시/서비스 배포/readiness/readback은 모두 미실행, verifyjob `114658940291`은 SKIP/steps0이다. 새 revision 및 서비스 변경0을 후속 성공으로 덮지 않는다.
- 환경 수정·최종 CI: [PR534](https://github.com/freepass-creator/freepass-data/pull/534) fix `8f51af7ee4c5f6b3ceb02192a6b4f5b6bd764705`, final head `7811c9383e61f647473ec064388e3a43c1f9cf28`, merge `1ea3e43acdaad8ffe28189f35164d7b0c8dd4fb9`(13:19:14 KST). 기존 workflow/test 2파일만 수정했다. source의 NUL 파일 목록을 RUNNER_TEMP archive 밖에 보존하고 새 임시 Git 인덱스에는 literal/force pathspec으로 그 목록만 등록한다. npm ci 전에 cached NUL 목록과 전체 write-tree가 승인 source와 정확히 같아야 한다. tracked-but-ignored 원본은 포함하고 후속 생성 dependency는 등록하지 않으며 remote/credential/임시 commit0이다. 기존 공개 검사·gate·skip과 source57의 사진6파일은 변경하지 않았다. Git 부재 재현/복원·ignored 원본·생성 dependency 제외·remote 없음·목록 불일치 NPM/게시 전 STOP 회귀와 기존 공개 검사 합13 PASS/skip0, build/diff-check PASS이다. final head Core `38203143680`/job `114660714174` 및 Canon `38203142548`/job `114660711584` SUCCESS, main 통합 Linux unit2932 PASS/12 외부환경 SKIP와 sheets106/smoke13/shadow10/delivery15 PASS이다. 병합 시 별개 fee/docs 변경을 보존했으며 수정2파일은 tested head와 merge에서 동일하다. 이를 merge 전체 새 tree나 selected source의 전수 CI로 확대하지 않는다.
- 수정판 별도 1회 실제 성공(20 실행,01 GitHub 상태 대조): [run38203515251](https://github.com/freepass-creator/freepass-data/actions/runs/38203515251)/deployjob `114661844923` SUCCESS, 완료13:25:41 KST. Root의 수정판 추가single1 GO로 20 단일 담당이 실행했으며 자동 retry/추가 dispatch/rollback0이다. actual trusted workflow `d2f2665fac7d54df72b189d1e4dbaf70118d54ea`는 위 merge 이후 공급사 관측 코드3파일이 추가됐으나 deploy/helper/환경수정/사진 진단은 동일했다. selected source `57abb8a978457b87068c3c9c9d76cc8116934bd5`, tree `712c286a842dea616e7360b421fdd5e068540a40`, parent `2ebdb18822416847b2019f6506b7b0d65daf0ee2`의 exact checkout/ancestor를 확인했다. selected는 기존 배포2eb 위 진단6파일만이며 infra observer import/options/constructor3곳 외 main의 UID·fee·Admin·SOURCE_ONLY 변경은 이미지에 포함하지 않는다.
- selected source 실 Linux/이미지 분모(20 영수증): 원본 NUL 목록→임시 literal 인덱스→목록 cmp/write-tree712c→Node22/npm ci/architecture/standards/access/sheets/build/fullunit2568 PASS/12 외부환경 SKIP(158파일 PASS/3 SKIP)/runtime-smoke/shadow/delivery→observer23+privacy26+withdrawal104 focused153 PASS/skip0→local Docker OCI source label/consumer entrypoint가 모두 인증 전에 실제 통과했다. `SELECTED_PHOTO_SOURCE_CHECKED=true`, 실제 immutable image build/digest/OCI 검증도 SUCCESS이다. main CI2928/2932, 첫 selected 실패2567+1, 수정 selected2568, focused153은 서로 다른 tree/검사 모수로 합산·소급하지 않는다.
- DEPLOYMENT VERIFIED/보존 범위(20 영수증): 새 revision `freepass-data-read-00035-n8q`, image `sha256:e963c5436954d155119fa0d44a3bcc1c67b0cb38d4b996c886b18187d6f3cb42`. 기존 baseline34/source2eb/image6bec 일치와 resource/environment guard 뒤 private deploy를 수행했다. `READ_RUNTIME_BASELINE_VERIFIED=true`/`READ_RUNTIME_ENV_PRESERVED=true`, post Ready True/traffic100/기존 SA·URI/private IAM/pins consumer5·ONE1/timeout300/concurrency8 assertion PASS이다. max10/512Mi/8080/빈 volumes·mounts/F04·비관리 환경은 baseline 및 배포 보존 근거이며 새 post 별도 실측으로 확대하지 않는다. rollback 기준은34/source2eb/image6bec 보존, 실제 rollback0이다.
- 실제 readback/실행 제외(20 영수증): IAM 무인증403/fullcompat200/schema/migration headers PASS, 고정 fact200→소비처 무인증401→사진전용403 각1 총3GET PASS이다. helper `OK=true`/`PHASE=SUCCESS`/`REQUEST_COUNT=3`/`LAST_STATUS=403`/`REASON=NONE`이며 exact selection/nanotimestamp/version/linked/deposit shape/1MiB/private-no-store/nosniff/migration 경계를 확인했다. verifyjob `114661846143`은 SKIP/steps0, public invoker/public smoke SKIP이다. [활성화 영수증](https://github.com/freepass-creator/freepass-data/issues/209#issuecomment-6117730584)은13:25:34 KST이다. 01은 GitHub 상태만 대조했고 새 운영 fact·사진·원천 조회/DB/IAM/secret 쓰기0이다.
- Root 후속 관측(00 제공,01 원문·이미지 미열람): 배포 실행과 별도로 동일 ERP5 후보의 사진 index0을 Data35에서 실제 HTTP GET1로 읽어200/JPEG image branch를 확인했다. 앞선 native curl의 지원하지 않는 global flag 오류 두 건은 각각 local exit2/실 HTTP0이며 서버 실패로 세지 않는다. 최초 로컬 import 오류로 오프라인 검증 미완료를 기록했으나, 후속 수신 영수증에서 같은 응답 바이트가 JPEG1920×1213/332094bytes/EXIF 없음임을 추가 GET0으로 확인했고 Root가 요청 대상 번호판 일치를 확인했다. 응답의 선택 헤더를 보존하지 않아 requestID/duration은 UNKNOWN이다. 실 실패 응답이 없으므로 새 Data LOG query는 대기/0을 유지한다. byte 원문·로컬 경로·사진 hash 값·번호판 원문은 기록하지 않는다.
- Root 후속 모바일·파일 관측(00 제공,01 추가 조회0): ERP5 후보 `4328542f8d08bb49f2ad589569c24d7c787e99b6`의 대상 단일 모바일 상세에서 첫 사진 HTTP200/natural1920×1213/응답18.8초를 확인했고, 별도133 표본 PNG/PDF 파일 저장이 각각 성공했다. 단일 사진·표본 파일 확인이며 앨범 전체 decode·전체 사진 충족률·일반 성능 분포의 증거가 아니다. 공개 대여료·번호판·사진 주소/hash·로컬 이미지 경로는 재기재하지 않는다.
- ERP5 운영 반영·부분 검사(00/Root 제공): 2026-10-12 13:47:50 KST 기존 ERP5 운영 주소의 promote1/alias GET으로 deployment `dpl_G7SSNCJ422Mab7qTyQmFbZPKX18B`/위 source432 연결을 확인했다. Root 제공 main과 후보 tree 동일·main CI `38204744650` SUCCESS는 별도 코드 근거이며 Data35 runtime 배포와 혼동하지 않는다. 익명 운영 verify-live1은66항목 중65 PASS/1 FAIL,실패 항목은 사진 주소82건 검사였으며 이력을 보존한다. 후속 Root 코드 검토에서 정상 상대 사진 경로를 옛 도메인으로 resolve하는 검사기 판정 오류를 확인했다. 검사기2파일 보완/focused23 PASS는 CODED/TESTED 근거이며 Data 사진404 원인이나 제품 runtime 변경이 아니다.
- 검사기 보완 한계(00/Root 제공): 정확히 인코딩한 동일 차량 ID의 정규 사진 경로와 index0..199만 허용하며 잘못된 차량·경로·query/fragment·다른 채널·index200/00·옛 명시 host 거부를 유지했다. 과거 후보의 공개 catalog 오프라인 replay는 기존82 FAIL→보완0 FAIL/PASS였지만 현재 운영 재검사 PASS를 대체하지 않는다. 현재 운영 최종 재검사 영수증은 아직 미수신이며 전체 운영 검사·전체 오픈 PASS로 올리지 않는다. 원문 검사 URL·사진 경로·금액은 추가하지 않는다.
- HOLD/next_start_here: single index0 HTTP200/JPEG·동일 응답 오프라인 확인·모바일 단일 사진·133 표본 파일 및 ERP5 운영 source 연결은 각 관측 범위로 보존한다. 운영65/66·사진 주소 검사1 FAIL 이력과 검사기 보완 후 현재 운영 재검사UNKNOWN을 분리한다. 과거404 원인·앨범51장/94대 전체 사진·새 진단 event·요청 연결·공급사 신선도 apply·ERP4 workflow 담당 인수·전체 cutover/성능은 UNKNOWN/HOLD이다. 기존 직접 문서 진단 DOC5/LOG1은 마감하며 새 LOG0 및 배포 fact3GET과 합산하지 않는다. SOURCE_ONLY 원천 관측과 freshness/금액 갱신 apply는 별도이며 이 진단 배포로 승인·완료되지 않는다. 다음 담당은 정상 병합 뒤 Root의 최종 운영 안전 영수증을 후속 기록으로 결속하며 자동 사진 워밍/추가 GET·로그 probe/배포 반복/게이트 약화/새 source·가격 쓰기는 수행하지 않는다. 원본 checkout의 NEXT dirty185줄과 다른 source/fee/privacy 이력은 보존한다.
- fact 최종 코드: [PR492](https://github.com/freepass-creator/freepass-data/pull/492)의 검토 head `48f00f43b31126d6bd248fec86fcce49b84baf84`를 source8af ancestor로 결속한 최종 head `0a10538ae1872aa2588501d6caae2449f15b4869`는 tree 변경0이었다. merge `cf1415fa3d14f08b5a09426aef28a8c83c1c6825`, 05:51:19 KST. 최종 Linux Core38173779266/job114571725249 및 Canon38173776976/job114571718471 SUCCESS. 운영 후보 `8af86d3b84020a402e21ec3c34a8498bd3066148`는 실제 이전 runtime `08fd27afd3764210027e0001562923d59d4a4fea` 위 gateway/adapter/전용test 4파일만 포함한다. 새 handler/reader block·전용test의 Git 내용 동일성과 main ancestor를 확인했다. source 로컬 API182+사진/CLI127=309 PASS, build/arch/access PASS이며 source8af 자체 별도 Linux CI 실행으로 표현하지 않는다.
- trusted 검증 helper: [PR497](https://github.com/freepass-creator/freepass-data/pull/497) 검토 head `8745cb90b962907bcbb7f51c26c062a6ab1ac5c0`, merge `6333123565152cb6d6c4f0da7b98102d92ebaf7c`, 06:04:04 KST. 기존 deploy workflow/helper/test 3파일만 변경했다. trusted GITHUB_SHA의 helper를 선택 runtime checkout 전에 임시 보존하고 실행 SHA를 결속한다. source8af exact 조건에서만 이미 받은 fullcompat·동일 Cloud Run ID token·한 번 읽은 소비처 JSON을 재사용한다. 고정 상품 자체 부재/_key 불일치/명시참조 및 기존 관련문서 code 상충은 GET0; 관련 참조·문서 부재는 UNKNOWN 허용이다. 선택 성공 후 단건200/동일ID 소비처 무인증401/사진전용403 각1, 최대3 GET·retry0·사진GET0, streaming1MiB·전체30초/native abort·정리·안전 boolean 출력만 허용한다. positive fields/schema/exactID/nanos/version/linked ref·UNKNOWN/deposit amount-state/private+no-store/nosniff/migration4headers를 검사한다.
- helper 검증: 로컬 helper33+기존 API182=215 PASS, build/arch/access/diff-check PASS. 12·21·00·20 exact8745 검토 blocker0; 21은 helper33 독립 실행 PASS/skip0·외부HTTP0이며 기존 API182 재실행과 구분한다. 같은 head Linux Core38174695028/job114574495139 SUCCESS(06:03:38 KST), Canon38174695244/job114574496868 SUCCESS(06:02:29 KST). 병합 tree는 검토 head와 diff0, source8af main ancestor exit0이었다.
- 실제 단일 실행(20 제공,01 GitHub job/step 결과 대조): [run38175251751](https://github.com/freepass-creator/freepass-data/actions/runs/38175251751), deployjob114576178270 FAILURE, 완료06:12:16 KST. trusted workflow `4e40a404eab83db07f2f8099294cb0e092e2c651`, 선택 runtime source `8af86d3b84020a402e21ec3c34a8498bd3066148`, 새 revision `freepass-data-read-00032-sdr`, image `sha256:c1dd390cf5c5d1abb12e1bc3bb0d7d6914f9fd646435997b77b6b3035df77055`. resolve/ancestor/checkout/build/OCI 결속, private deploy와 readiness metadata step은 실제 SUCCESS이다. workflow main의 다른 금액·원장 코드까지 운영 이미지로 배포했다고 하지 않는다.
- 보존 증거 범위(20 영수증): baseline31/source08fd/image882c 및 resource/env guard는 deploy step assertion이다. privateIAM/traffic100/기존SA·URI/pins5+ONE1/timeout300/concurrency8은 post readiness 실제 assertion이다. max10/512Mi/8080/volumes/F04/비관리 환경은 baseline 및 배포 보존 assertion과 별도로 기록하며 새 post 실측 PASS로 확대하지 않는다. verifyjob114576179695는 SKIP/steps0, publicIAM/publicsmoke SKIP이다.
- 읽기 결과와 미확정(20 영수증): IAM 무인증403 및 기존 fullcompat200/schema/migrationheaders는 PASS. 같은 step의 helper `SINGLE_PRODUCT_READBACK_OK=false`로 전체 readback step은 FAILURE이다. 안전 boolean만 출력했으므로 실패 phase·고정 상품 선택 성공 여부·단건200/401/403 개별 상태·실제 GET 수는 UNKNOWN이다. 3회 모두 실행됐거나 첫 단계에서 멈췄다고 추정하지 않는다. [활성화 영수증](https://github.com/freepass-creator/freepass-data/issues/209#issuecomment-6113807516), 06:12:12 KST. 신규 단건 runtime PASS·속도개선·소비처 cutover로 세지 않는다.
- 안전 진단 최종 코드: [PR502](https://github.com/freepass-creator/freepass-data/pull/502) final head `95bb00f7a44d9b515fa846d74256212fe69436f3`, merge `b4e8750fe6c3d722fed109649954c1733e4251d6`, 06:27:36 KST. trusted helper의 허용 phase/reason·요청 수0..3·마지막관측HTTP100..599또는0·boolean만 env/summary에 남기며 원문/토큰/ID/URL/파일경로 출력0이다. 기존 verify-only에 같은 helper/fullcompat/IDtoken/secretJSON1회와 원래3GET·1MiB·절대30초 경계를 연결했다. 12·21·00·20 좁은 exact 검토 blocker0, 21의 helper49 독립 실행은 c53 head·내용동일범위, 최종95의 기존verify6 PASS/1 Linux전용SKIP 독립 실행과 구분한다. 최종 Linux Core38176291782/job114579273731 SUCCESS(06:27:02 KST), Canon38176289075/job114579266397 SUCCESS(06:25:27 KST). Linux helper49+verify7=56 PASS/skip0, 전체2708 PASS/12조건부SKIP; 로컬55 PASS/1 Linux전용SKIP은 별도이다. 초기 main타입오류와 b5 Linux요약1FAIL은 실제 실패 이력이며 최종기본값/명시source·8af true/false/missing 요약반례 보완 뒤의 성공과 구분한다.
- 승인된 검증 전용1회(20 제공,01 GitHub job/step 결과 대조): [run38176636989](https://github.com/freepass-creator/freepass-data/actions/runs/38176636989), workflow `b4e8750fe6c3d722fed109649954c1733e4251d6`, verifyjob114580314295 FAILURE, 완료06:31:00 KST. deployjob114580315386 SKIP/steps0으로 새배포0이다. trustedhelper/preauth/기존WIF/metadata/readbackidentity와 always정리/요약 step은 실제 SUCCESS였다. runtime32-sdr/source8af/imagec1dd/Ready·traffic100/privateIAM/기존SA·URI/concurrency8/consumer5·ONE1은 해당metadata 실제 assertion이며 timeout/max/memory/port/volumes/F04 새검사는 아니다.
- 후속 실제 진단값(20 안전 영수증): IAM 무인증403/fullcompat200/READ_RUNTIME_MIGRATION_SIGNAL_OK=true/READ_RUNTIME_READBACK_OK=true. 단건 `SINGLE_PRODUCT_READBACK_OK=false`, `PHASE=BODY_1`, `REQUEST_COUNT=1`, `LAST_STATUS=503`, `REASON=HTTP_STATUS_UNEXPECTED`. 이미 받은 fullcompat의 고정상품선택·authpreflight를 통과해 첫 fact GET1이503을 반환했고 bounded body 수신 뒤 기대200 불일치로 중단했다. 후속 소비처 무인증401·사진전용403 요청은 실행0이므로 실경계검증은 HOLD이다. 서버503 내부원인·응답코드·원문은UNKNOWN이다. 이 후속run의 phase/count로 앞선 deployrun의개별실행을 소급확정하지 않는다.
- 앞선 실행의 별도 로그 관측(00/기존ce96 ADC 제공,01 원본 미열람): deployrun window UTC21:12:10.267119(06:12:10.267119 KST)에 SINGLE_PRODUCT_FACT1건/HTTP503/0.091초가 확인됐다. 이는 앞선 실행에서도 실제 단건 요청이 서버에 도달한 근거이며 GET0선택실패만으로 해석하지 않는다. 후속401/403 수나503원인을 확정하는 근거는 아니며 비공개 trace/instance값은 기록하지 않는다.
- 결함 재현·수정: 00/ce96의 기존 감사 관측에서 앞선 단건503은 `PRODUCT_SELECTION_RESPONSE_INVALID` 검증 층으로 좁혀졌다(01 원본 감사 미열람). 설치 SDK의 Timestamp.toDate는 나노초→밀리초 반올림, toMillis와 gateway/helper exact 검증은 버림이었다. 01은 실제 SDK Timestamp 499999/500000/999999999·초 경계·이전 버전 회귀에서 수정 전3FAIL/19PASS를 재현하고 단건 reader의 read/update/linked update ISO 생성3줄만 newDate(toMillis).toISOString으로 고쳤다. exact seconds/nanos·SDK isEqual·버전 순서·gateway/helper 강도·전체compat·사진 경로는 변경0이다. 12의 실제 adapter→gateway native 회귀는 수정 전 정상 기대3FAIL/나노 불일치 거부1PASS, 수정 후 정상200/audit 성공 및 같은ms내1나노 불일치503·성공audit0을 확인했다. 재현 결함과 앞선 서버 검증 층을 결속하되 모든 상품/모든503 내부원인 확정으로 확대하지 않는다.
- 최종 코드·격리·CI: [PR510](https://github.com/freepass-creator/freepass-data/pull/510) 검토 head `a81491e409a888ddf687e3d279ea8dbec0cf35d0`, merge `ed6e2a794a04311fa4a261d226cd41567d7b1af5`, 06:42:03 KST. 선택 source `7a02e85475ffb4a3f1d417987403a3fa3e6b3be8`는 실제 이전8af 위 reader ISO3줄+adapter/GW 전용test2종의3파일만 변경한다. source API190+사진/CLI127=317 PASS, build/arch/access/diff-check PASS; source7a 자체 별도 Linux CI 실행으로 표현하지 않는다. main의 bounded reader block·전용test2 내용 동일성, tree 변경0의86da ancestor 결속, 최종 main ancestor exit0을 확인했다. trustedmain workflow의5 gate/helper 허용목록은8af+7a 정확 두 source만 허용해 새 source에서 검사 생략0이며 선택 이미지에는 workflow/helper/main의다른금액·UID 변경이 포함되지 않는다. 12·21·00·20 exact 검토 blocker0; 21의 adapter22/nativeGW4/양source검증7·summary1 독립 실행은 각 head의 내용동일범위 근거로 구분한다. 최종 Core38177325862/job114582352263 SUCCESS(06:41:45 KST), Canon38177326184/job114582354020 SUCCESS(06:40:28 KST). Linux 관련4파일138 PASS/skip0(52+7+22+57), 전체2719 PASS/12 조건부SKIP이다. main 로컬 API/helper242 및 verifier단독6 PASS/1 Linux전용SKIP은 별도이며 병렬 Windows bash5초 timeout1FAIL 뒤 동일 소스 단독 성공 이력도 보존한다.
- 승인된 후속1회 배포(20 제공,01 GitHub job/step 결과 대조): [run38177538792](https://github.com/freepass-creator/freepass-data/actions/runs/38177538792), deployjob114582996000 SUCCESS, 완료06:45:13 KST. trustedworkflow `ed6e2a794a04311fa4a261d226cd41567d7b1af5`, runtime source `7a02e85475ffb4a3f1d417987403a3fa3e6b3be8`, 현재 revision `freepass-data-read-00033-ptn`, image `sha256:b46e91ea3e20c39264b0a9ddc3a1bacf84a018ddb71af87ccd69532b3d51ecc8`. resolve/ancestor/selectedcheckout/build OCI 결속/private deploy/baseline32·8af·c1dd/resourceguard/readiness와 READ_RUNTIME_BASELINE_VERIFIED=true/ENV_PRESERVED=true/READY=True는 실제 PASS이다. 기존privateSA·URI/traffic100/pinsconsumer5+ONE1/timeout300/concurrency8은 post assertion; max10/512Mi/8080/volumes·mount/F04·비관리env는 baseline 및 배포 보존 assertion으로 구분하며 새 post 실측으로 확대하지 않는다. verifyjob114582996776 SKIP/steps0, publicinvoker/publicsmoke SKIP이다.
- 후속 실응답(20 안전 영수증): IAM 무인증403/fullcompat200/schema/migrationheaders PASS. 단건 helper `OK=true`, `PHASE=SUCCESS`, `REQUEST_COUNT=3`, `LAST_STATUS=403`, `REASON=NONE`. 같은 ID token·기존 consumer JSON1회로 고정 상품1의 순서200→consumer무인증401→photos-only403 세 응답을 모두 검사했다. 200 응답의 products1/SINGLE_PRODUCT/readScope/sourceauthority/readAt/readTimeExact·문서버전exact/order/linked KNOWN·UNKNOWN/count/deposit amount-state/긍정필드/stream1MiB/private+no-store/nosniff/migration4headers 실제 PASS이다. retry0/원본사진GET0/민감값출력0/newauth·IAM·secret/사업DB쓰기0, 승인 실행 외 재dispatch/rollback0. [활성화 영수증](https://github.com/freepass-creator/freepass-data/issues/209#issuecomment-6114126514), 06:45:06 KST. 이전 두 실패·미검사를 이 성공으로 소급하지 않는다.
- 후속 ERP5 검증 한계(00 전달,01 원본 QA/로그 미열람): bc 후보의 사진 검증창은 mobile hidden0/web5 순차200/served6 SHA/앨범index4/닫기 유지 기능 PASS였지만 자동 앨범 preview 실제16건/한도14건으로2건초과해 즉시 중단했다. 한도 FAIL을 기능 PASS로 소급하지 않는다. 별도 quote390 창 UTC2026-10-11 22:02:02.084~22:02:11.404(10-12 07:02:02.084~07:02:11.404 KST)은 첫 사진의 ERP4 fallback 후 ORB 차단으로 견적 미실행/ERP5 bytes0/API0이며 소비처 cutover HOLD이다.
- 사진 오류 관측 한계(00/기존ce96 승인 ADC 전달,01 원본 미열람): UTC2026-10-11 22:01:50~22:02:25의 Cloud Run 조회1회(limit≤10/pagination·retry0)에서 Data33 media manifest1건 HTTP503/6.015초를 확인했지만 ERP5 실패와 직접 trace 결속은 UNKNOWN이다. 별도 최소 projected 감사 조회1회에서 사진작업 STARTED2/FAILED2의 사유는 모두 VEHICLE_PHOTO_UNAVAILABLE였으나 manifest/개별사진·consumer·revision·ERP5 요청 결속은 UNKNOWN이므로503 원인을 확정하지 않는다. 00의 source7a 코드 분석에서는 fresh manifest가 공급사 getVehicle/metadata를 검증하고 원본사진 GET0이며, 공급사 HTTP/transport/timeout/JSON/identity/stale/list 검증 오류는 generic UNAVAILABLE로 가려진다(busy429/최종재검증404와 구분). 기본 timeout20초+환경 override는 코드 근거이며 실운영 timeout은 미확인이다.
- 비공개 metadata 진단 통합 준비: 00/ERP5 root의 후속 GO로 동결 source `2ebdb18822416847b2019f6506b7b0d65daf0ee2`(parent7a02)의 runtime callback/진단 module/전용test3파일만 인수한다. fresh=true/index없음 실패에 event `vehicle_photo_metadata_failure`·단계 FETCH_DETAIL/VALIDATE_METADATA·고정 사유·검증 HTTP100..599 또는null의4필드만 stdout에 남긴다. 독립manifest와 사진본문 최종fresh metadata 재검증이 같은callback이므로 원래route/consumer/trace 결속을 추정하지 않는다. 임의오류/원문/URL/ID/token/header/stack/operator값0, factory/request/metadata 실패당1관측·원래 동일error 재throw, sync/async sink실패가원결과를바꾸지 않으며 per-index bytes취득/디코딩 실패는 추가로그0이다. 원래7a callback 재생8FAIL/33PASS와 패치41PASS를 구분하고 관련355/build/arch/access PASS,12·00보안읽기blocker0/21same2eb 독립41PASS/skip0은 로컬 근거다. main에 source ancestor와3파일내용 동일성을 결속하고 trustedworkflow/helper의 기존8af+7a exact gate를보존해2eb만추가한다; 다른main금액·UID·사진Domain/approval·withdrawal/TTLcache/공개schema·errorcode/권한/pins/resource/env는선택이미지로확대하지 않는다. 준비당시33/source7a는유지했고 최종main CI·exact diff검토·별도00/20단일선택배포/실진단관측 전에는 운영원인해결 PASS로표현하지 않는다. 00/기존ce96의service envkey metadata1회 제공근거는 timeout override키ABSENT이며 실적용deadline 확정이나6.015초를6초설정으로추정하지 않는다(01 원본미열람).
- 진단 최종 통합·CI: [PR514](https://github.com/freepass-creator/freepass-data/pull/514) exact head `fa6c0f69a2948cc0a00941c17557cc3db1c63cc9`, merge `d6696a2df0d0f7a23be1f148d914abbf764fe927`, 07:30:39 KST. source2eb ancestor exit0/동결3파일과main Git내용diff0/검토head와merge tree diff0을 확인했다. 12·21·00·20 exact검토 blocker0;21 samefa6의sourcegate8+실bashsummary1 독립PASS(필터제외별도)는source2eb 독립41PASS와구분한다. Core38180563274/job114592040768 SUCCESS07:30:13 KST, Canon38180563452/job114592042086 SUCCESS07:28:46 KST. Linux 관련3파일101 PASS/skip0(53+7+41),전체2761 PASS/12조건부SKIP;로컬414 PASS/1 Linux전용SKIP은별도근거다.
- 진단 source 승인 단1배포(20 제공,01 GitHub run/job 대조): [run38180808448](https://github.com/freepass-creator/freepass-data/actions/runs/38180808448), deployjob114592769799 SUCCESS, 완료07:34:00 KST. trustedworkflow `d6696a2df0d0f7a23be1f148d914abbf764fe927`, 선택runtime `2ebdb18822416847b2019f6506b7b0d65daf0ee2`, 현재 revision `freepass-data-read-00034-6r7`, image `sha256:6becfc2456536d17f5b44c236e5e5d37b8dae1873e9fc120825649bbe18b7d62`. source/ancestor/selectedcheckout/build OCI/private deploy/baseline33·7a·b46/resourceguard/readiness와 BASELINE_VERIFIED=true/ENV_PRESERVED=true/READY=True는 실제PASS이다. post 기존SA·URI/privateIAM/traffic100/pins5+ONE1/timeout300/concurrency8 assertion PASS;max10/512Mi/8080/emptyvolumes·mount/F04/비관리env는baseline+deploy보존assertion으로구분하고새post실측으로확대하지않는다. verifyjob114592770601 SKIP/steps0/publicinvoker·publicsmoke SKIP이다.
- revision34 실검증과 한계(20 안전 영수증): IAM무인증403/fullcompat200/schema/migrationheaders PASS. 같은IDtoken·consumerJSON1회·고정상품1의 fact200→소비자무인증401→photos-only403 총3GET을검사해helper OK=true/PHASE=SUCCESS/REQUEST_COUNT=3/LAST_STATUS=403/REASON=NONE이다. products1/SINGLE_PRODUCT/exactID/nano시각·versions/order/linkedFacts/count/shape/deposit state/1MiB/private-no-store/nosniff/directmigration 실검증 PASS. [활성화 영수증](https://github.com/freepass-creator/freepass-data/issues/209#issuecomment-6114645755),07:33:56 KST. 이 fact검증은새사진실패event/stage/reason의실관측을증명하지않으며 manifest503원인/적용timeout/사진복구/전체cutover·성능은HOLD이다. 승인dispatch외재dispatch/retry/rollback/사진bytesGET/새원천metadata probe/워밍/newauth·IAM·secret/사업DB쓰기0,민감원문출력0이다.
- next_start_here: 현재34/source2eb/image6bec를고정하고ERP5root가별도후속GO로유한재진입·안전진단읽기를관리한다. 원래요청binding과실upstream사유는실관측근거전UNKNOWN이며관측enum을확정원인으로확대하지않는다. ERP5/각소비처owner는기존cataloggate·조건·공급사·정책판정을보존하고실UI/서버readback을결속하며 fact를사진binary의필수의존으로추가하지않는다. 견적HOLD·preview한도FAIL·사진503원인UNKNOWN 및전체cutover/모든상품동등성/성능/전체Data완료HOLD와이전32두FAIL/33성공이력을보존한다. 01은이번문서결속에서운영조회·사진GET·원천probe·워밍·DB·권한·배포0,QA pin해제는새배포승인이아니며원본checkout dirty185줄은계속보존한다.

### 2026-10-12 손오공 RAW→후보 정규화 1차 연결

- 목적/대상: RP012 손오공 원본 API RAW를 기존 SourceIngestionStore 후보 단계에 연결한다. 변경은 `normalize-sonogong` 신규 adapter, `ingestRawSourceBatch`의 normalize-null skip, `collect-sonogong --apply-raw` normalizer 주입과 문서/가짜 payload 테스트에 한정한다. 공급사 원문·RTDB·운영 배포·commit/push 없음. next_start_here: 실제 계정/실호출/15분 예약/수수료 기준은 HOLD로 남기고, 운영 적용 전 Vehicle Master snapshot과 RAW readback을 다시 고정한다.

### 2026-10-12 수집 마스터 충돌 보강 — 배기량 명목값·연식±1 (보류 153→101행, 식별 보류 144→75행)

- 대상: 공통 시트 수동 시험 실행 38156566502(175행)의 비공개 계획·수집 원문을 읽기만 해 같은 175행을 재판정(쓰기 0, 로컬 재생). 보류 원인 분류: 규칙으로 풀림 = ①공급사 명목 배기량(2000·1600·2500)과 마스터 정확값(1999·1598·2497) 불일치(사양 충돌 대부분), ②연식과 최초등록연도가 1년 어긋남(정상 범위). 원문 확인 필요 = 이름이 마스터에 없음(확인 필요 문자 5행·마스터에 없는 세부트림 약 20행), 같은 이름 트림이 인승·구동만 다른데 시트에 사양이 없는 경우, 연식 2년 이상 차이, 마스터 사양 값이 비어 있음.
- 규칙 변경(`src/domain/vehicle-identity-resolution.ts`): 공급사 배기량 == 마스터값 또는 마스터값을 100cc로 반올림한 값이면 같음. 연식–최초등록연도 차이 1 이하는 불일치 아님(단 다음 해 연식(+1)은 7월 이후 등록만, 2 이상 보류, 규칙 버전 identity/4, 정상화 함수 `yearRegistrationMismatch`를 정규화기 `normalize-shared-sheet.ts`도 공유). 이름 유일성·연료·구동·인승·연식 범위 검사는 그대로.
- 재판정 결과: 이슈 있는 행 153→101 / 175(87.4%→57.7%), 식별 충돌 144→75, 연식 불일치 23→8. 마스터·별칭·시트 쓰기 없음. 남은 식별 보류 75행은 별칭·마스터 보강 후보(이름 불일치 약 23)와 공급사 확인(나머지).
- 검증: 관련 시험 갱신(2000 대 1999 허용·2100 보류, 연식 ±1 허용·±2 보류), 전체 시험 중 이 변경과 무관한 4건(kakao-source-intake·read-runtime 2건·runtime-policy, 실행 환경/깃 참조 의존)만 실패.
- 남음/HOLD: 이 규칙이 main 에 반영·다음 15분 수집이 돌아야 실제 보류가 준다(PERSISTENCE 미검증). 이름 불일치 약 23행은 프리패스 데이터 별칭 보강이 필요하며 이 변경은 마스터를 쓰지 않았다.

### 2026-10-12 단건 compatibility fact 구현 / 운영 후보 분리

- 승인/소유: 대표의 전체 반영·병렬 작업 지시를00이 확인하고01 단일 adapter/공용type/NEXT 통합,12 gateway/전용test,10 사진계약 읽기,21 독립검토,20 단독 운영 실행으로 배정했다. 원본 checkout dirty185줄은 보존한다. 기존managed 통합선은 main c158f92 이후fb37873의 금액 변경을 일반merge로 보존했다.
- 최소 계약: 기존 catalog-compat/v1 형식의 상품단건 GET은 catalog 권한이 있는 erp-com/whitelabel만 허용한다. 사진전용/public-catalog/admin에는 새 권한을 부여하지 않는다. meta.selection/readScope=SINGLE_PRODUCT·selectedProductId와 실 readTimeExact/각문서updateTimeExact seconds/nanoseconds를 반환해 전체snapshot·canonical revision으로 오해하지 않게 한다. 제품·명시한정책/파트너문서만 기존Firebase target/layout/read-only transaction으로 조회하며 같은 readTime은 SDK Timestamp.isEqual로 검사한다. 전체scan fallback·새store·alias추정0.
- 사실/거부: 기존 asMap과같이 _key=exactdocID/product_code 보존. stored_key와docID 불일치,policy_id/code 상충,provider/partner 상충,관련문서code 불일치는503/HOLD이다. 없는제품404,없는정확relateddoc/참조는UNKNOWN이며 product원값을변경하거나0을발명하지않는다. 원문price/삭제/status/vehicle_status/provider/key/정책/partner.alias/DEFERRED priceAliases는긍정목록으로보존하되 private users·내부수수료·source자유본문·사진refs·비밀값은추가출력하지않는다.
- 정규화/안전: 기존withCompatibilityDepositEvidence(raw,같은readAt)를먼저적용하고금액/state/label/reason/basis/difference의허용필드만반환한다. 전체조회와단건의양수/명시ZERO/근거없는0 UNKNOWNnull/유료충돌/null 동일성회귀를유지한다. 가격키는한글variant/주행거리/slash원문을재작성하지않고수송안전경계만검사한다. metadata/linkedfacts/version의추가필드·URL/credential·과대1MiB는503·성공audit없음으로차단한다.
- 검증: 통합 관련182 PASS(adapter18+gateway53+기존gateway111),build/architecture/access/diff-check PASS. 이전1518의177 PASS 및21 adapter16·12부분회귀/metadata누출해소는각head근거이며최종182와구분한다. 최종PR exact-head 독립검토와Linux CI는후속결속한다. 현재CODED/TESTED이며 새endpoint운영배포·실응답·ERP4 cutover/속도개선은미확인이다.
- 경계/next_start_here: ERP4의mode별정규화·표시key/alias·partner/policy 전체판정동등성은별도HOLD이며 소비처가 기존판매조건검사를그대로재사용해야한다. ERP5 자체기존자격판정→photos-only binary 직접경로에 이fact를필수의존으로추가하지않는다. 실제serving08fd 위에이번순수fact/type/handler/test hunk만분리한runtime 후보를별도검증하고main tree불변ancestor로결속한다. 다른main금액/UID/internal-read 변경을이번배포로확대하지않는다. 최종검토·CI·00 exactsource GO 후20만실행하며업무DB·IAM·pins·consumer 범위변경0이다.


### 2026-10-12 사진 성능 소스 단일 배포 / 표본 실측 / 성능 미입증

- 소유/관측: 00의 별도1회 GO로20만 실행했다. run38151193658/job114504840394 SUCCESS,20 완료 영수증00:27:08 KST/01 조회한 GitHub run updatedAt00:27:09 KST. 01은 실제 실행 로그에서 아래 안전 상태값과 단계 SUCCESS를 읽기 대조했다. 원천 사진 GET·사업 재등록·01 추가 dispatch0이다.
- 정확 버전: trusted workflow/main `9fbf26080fdef12518b47ecd2f9c1f0f90b211a9`, runtime source `08fd27afd3764210027e0001562923d59d4a4fea`, revision `freepass-data-read-00031-shl`, image digest `sha256:882c051400ff1ab276640056a97c70af32368997b6dbf6cfe3b8809884d08c8c`, 기존 URI 유지. runtime source와 workflow source를 분리하며 후속 main의 금액·catalog·원장 변경까지 배포했다고 하지 않는다.
- DEPLOYMENT VERIFIED: preauth exact source/main ancestor와 checkout/buildHEAD/tag/OCI label/digest 조회가 성공했다. build 후 beforeJSON에서 baseline30/source1a32/digest5e68/Ready/traffic100/URI·SA/private300/concurrency8/max10/512Mi/8080/관리env/공식 known-none volumes·mounts/pins5+ONE1/F04를 검사해 READ_RUNTIME_BASELINE_VERIFIED=true. 같은 shell의 F04·비관리 전체 환경 전후 보존은 READ_RUNTIME_ENV_PRESERVED=true였다. post readiness에서 실제 revision31/source08fd/image digest/traffic100/기존SA/concurrency8/timeout300/exact pins5+ONE1/privateIAM을 확인했다. mandatory 비인증403·인증 compat200/schema/migration headers/readback 단계 실제 SUCCESS, 로그 상태값403/200/READ_RUNTIME_MIGRATION_SIGNAL_OK=true/READ_RUNTIME_READBACK_OK=true를01이 확인했다.
- 검사 한계: post max/memory/port/volumes는 새 별도 재조회 assertion이 아니다. before 검사와 해당 필드 변경 없는 배포 인수를 보존 근거로 쓰고 새 post 실측 PASS로 확대하지 않는다. public invoker/public smoke와 verifyjob114504841174는 SKIPPED(verify steps0). 새 IAM·키·브라우저 조작0, 재시도·rollback0, 다른PC 무응답을 동의로 해석하지 않는다. 상태 조회 이후 외부 동시 변경을 막는 원자적 잠금은 없다. last-good30 복귀는 별도00 승인 사항이다.
- 코드 근거: PR481 final `e485062fac7c4bfb5e159ece619d315ab8171ba9`의 Core38150445593/job114502620226와 Canon38150444467/job114502617341 SUCCESS,01 실제 Linux 로그 관련26 PASS/skip0(전체2432 PASS/12 조건 제외는 별도).12·21 final exact 검토 blocker0,20 blob 결속 확인. 초기12bf의 strict 누락FAIL/구CI와 최종 공식 생략 규칙/새CI/실배포 결과는 각각 다른 근거다.
- 영수증: [단일 배포 실행](https://github.com/freepass-creator/freepass-data/actions/runs/38151193658), [20 안전 활성화 영수증](https://github.com/freepass-creator/freepass-data/issues/209#issuecomment-6110584843). 원본 환경값·토큰·사진키는 공용 문서에 복사하지 않는다.
- 품질 초기 HTTP 표본(00 제공,01 원본 파일 미열람): 품질 작업공간 `.local/photo-cache-speed-20261012/quality/http-pair.json`의 ERP4 대표 사진 요청은00:33:16.971→26.372 KST 9400.935ms, 이어26.373→35.568 KST 9194.708ms였다(약2.2%차이). 둘 다HTTP200/JPEG·332094 bytes·동일digest/private,no-store/Vercel MISS. 이 두 요청에서 큰 속도 개선은 관측되지 않았다.30초 내 재요청이라는 사실만으로 Data 캐시 실제 적중·cold 상태·instance 동일·원본 GET 수를 확인한 것이 아니며 해당 값은 UNKNOWN이다. 초기 브라우저 상세10.7초/사진15.1초도00 제공 표본이며 전체 재고 성능 분포가 아니다.
- 후속 서버 요청 로그(00 전달/ce96 기존 ADC 읽기 총2회:시각·latency 요약1회와같은시간창route 분류1회,추가페이지·retry0,01 원본 미열람): revision31-shl에서UTC2026-10-11 15:33:18.335940 HTTP200/8.974초,15:33:27.553747 HTTP200/4.829초,15:33:32.904009 HTTP200/3.639초를 확인했고세 요청은동일instance였다. 서버 실제 요청에도수초가걸린범위근거이며 ERP4 pair와trace 직접대조가없어 matching UNKNOWN이다. 후속00 제공 route 분류에서4.829초는 CATALOG_COMPAT_LIST로 확인됐고8.974/3.639초는 OTHER로 구체 유형 미확정이다. phase·Data cachehit·원본GET수는미확인으로유지한다. 원본로그·instancehash·IP·비공개URL은공용문서에복사하지 않는다.
- 후속 로그 접근 한계(20 제공):20의 기존 환경에는 gcloud/표준 ADC/연결된 Cloud Logging 접근 경로가 없어00:33 후속 요청의 Data latency/cachehit/instance/phase를 확인하지 못했다.00:27 종료된 배포 로그는 후속 요청 근거가 아니다. 실제403 권한 거부 시험을 한 것이 아니므로 IAM 부족으로 단정하지 않는다. 기존 로그 접근 담당의 안전 필드 실로그가 필요하며 새 인증키·IAM·로그 workflow·원천 GET·warmup·배포 재실행은 수행하지 않았다.
- ERP4 경로 읽기 한계(10 제공): local ERP4 HEAD `9a3348ad07da318466aa4a9f9b2223661b3a4b21`의 product image bridge는 listing→identity→Data 응답/body→sharp 변환을 거친다. Data08fd cache warm에서도 DB3/audit2/최신 metadata1 작업은 남고 캐시는 consumer·process별로 분리된다. 이는 당시 로컬 코드 검토 범위다. 후속 운영 source 파일 동일성은 위 ERP4 운영 영수증에 별도로 결속했으며 당시 env 대상·Data revision·consumer·실 cachehit phase 확인으로 확대하지 않는다. 인계된15.1초 값을 actual warm hit·캐시 고장·원천만의 지연·DB scan 원인으로 확정하지 않는다. 기존 측정 영수증의 deployment/revision/consumer 범위와 requestID·hit/miss·구간 elapsed 결속이 필요하며 신규 조회·개발·배포는 수행하지 않았다.
- ERP4 운영 binding 영수증: 기존 `C:/dev/freepasserp5/.local/parallel-photo-20261011/deploy/erp4-bridge-runtime-evidence-20261012.json`을01이읽어 status `ERP4_ALIAS_AND_TWO_EXISTING_REQUESTS_BOUND_DATA_CHAIN_UNKNOWN`,관측UTC2026-10-11T15:41:51.215Z를확인했다. alias freepasserp4.vercel.app은실제deployment `dpl_GcSgc9c8prtEpizBQPpg15a8QmQm`/READY production/icn1/source `b5462911390020b11345e779f85edecba31318d9`에연결되며QA 두기존요청의Vercel ID가해당/api/img HTTP200/MISS 로그와직접일치한다. traceId/nested 연결이없어ERP4→Data31·cachehit·원본GET수·listing/identity/Data/transform 구간시간은UNKNOWN이다. 현재project production의Data BASE/readmode key 존재만확인했고민감값은복호화하지않았으며당시배포snapshot증거가아니다. 담당metadata읽기6회/추가사진GET0. 로컬검토9a334와실운영b546는SHA가다르지만10의기존Git object 읽기대조에서사진 route/transport/guest listing/catalog/product/화이트라벨/원천·사진·신원 관련14파일은동일함을확인했다. public-catalog와catalog-contract 두파일의보증금UNKNOWN/null·정책필드변경은있으나사진gate의key/listable/삭제·가격조건판정경로는동일하다. 실제배포source의전체listing→identity→Data응답→sharp 경로는코드확인됐으며실env BASE/mode/consumer/Data31 연결·phase·cachehit·원인확정으로확대하지않는다.10의이검토는새fetch/checkout/사진GET/배포없이수행한파일동일성범위다.
- 목록 조회 생략 검토(10 제공,로컬 코드 범위): ERP4의 host/화이트라벨 공급사 fence·consumer 연결,삭제/공급사/표시key/유효 priceList/vehicle_status 검사와 Data 사진의 public/listable/status_kind/사람승인·binding·철회 검사는 일부 겹치지만 동등하지 않다. Data 사진 허용만으로 ERP4 목록 검사를 대체하거나 권한·가격 유효성 검사를 삭제하지 않는다. 기존 연결 경로 중 전체 목록을 피하면서 모든 ERP4 조건을 동등하게 유지하는 경로는 미확인이다. 단건 소비처 읽기로 같은 대상 row를 확보하고 기존 ERP4 판정을 재사용하는 안은 설계 제안이며 새 endpoint/구현 승인·운영 동등성 검증을 뜻하지 않는다. 운영 ERP4 mode별 normalization·key alias·상품 revision 시점 확인이 선행해야 한다. 4.829초 목록 요청은 병목 후보이고 ERP4 pair trace와 직접 연결되지 않아 원인 확정 근거가 아니다.
- 최종 품질 영수증: ERP5 담당의 `C:/dev/freepasserp5/.local/photo-cache-speed-20261012/quality/result.json`을01이 새 요청 없이 읽어 status `THREE_SAMPLE_DELIVERY_PASS_SPEEDUP_NOT_PROVEN`, UTC15:30:47.619–15:38:30.124 관측 범위와 제한을 확인했다. 세 공급사 표본의 대표 JPEG 표시만 통과했고 이안카51사진/24조건·대표1920, 손오공24사진·대표4000, 오플26사진·대표640은 담당 제공 범위다. 손오공 Lotte direct와오플 Googlethumbnail direct는 Data byte cache 경유 대상이 아닌 기존 직접URL 표본이며 소비처 연결 확대 증거가 아니다. 전체 앨범 순회·51장 모두 decode·전체 재고·p50/p95·큰 속도 개선을 입증하지 않는다. 이안카 일반 재진입의 HTML10.668→10.271초/사진15.083→12.122초는 certified cold/warm가 아니다. 앨범 도구 간격이 포함된10.468초는 비교 속도값으로 사용하지 않는다. 무사진·한 장·아이언 표본 및 ERP4→Data 연결 mode/consumer/revision·cachehit는 UNKNOWN, pending-alt는HTTP실패로확정하지 않는다. QA는브라우저탭종료·viewport초기화·단독사용권반납 완료,원천등록·DB·코드쓰기0이다.
- next_start_here/HOLD: 기존 ERP4 운영 deployment/config와 HTTP trace/phase를 단일 담당이 대조한다. 세 대표 사진 delivery PASS와 speedup NOT PROVEN을 분리한다. 추가 표본 실측이나 수정은 지휘의 새 배정 범위로 수행한다. 배포 성공은 실제 속도 개선·모든 상품·전체 사진 충족률·모든 소비처 CUTOVER 완료가 아니다. 전체 완료 감사의 모수/미검사/실패/UNKNOWN도 별도 유지한다. 01은 위 기존 QA 파일 읽기와 배포 로그 대조 범위만 공용 NEXT 최종 문서 PR로 정착한다.
### 2026-10-12 전체 완료 감사

- 목적/기준: 00의 기존 증거 취합 및01 읽기 대조 기준 main05443076와10-11 운영 영수증으로 전체 완료 여부를 판정했다. 신규 DB/원천 API/사진 조회·등록0. 역할방23개 생성 완료와 데이터 플랫폼 전체 작업 완료는 구분한다. 현재 전체 완료는 아니다. 아래 UNKNOWN은 증거 미확보이며0건 또는 실패 판정이 아니다.

| 구간 | 확인된 범위 | 남은 확인 / 담당 |
|---|---|---|
| 원천 수집·15분 최신화 | 코드·회귀와10-11 07:00:12 KST RAW175 원문 집합 관측 | 최신 일정 회차의 capture/apply/changed/noop/HOLD/readback 및 신선도 UNKNOWN / 원천 담당·02·07 |
| 정제·차종·UID | 당시 RAW175=후보175, 지문 불일치0 및 색상 후보 dry-run | 전체 운영 색상 저장·중복/연식 HOLD 해소·현재 정제 coverage UNKNOWN /04·05·06·07 |
| Canonical·master | direct reader PR451 병합·코드·테스트 | 현재 전체 저장·승격 및 ACTIVE 상태 UNKNOWN;09-21 empty를 현재 상태로 단정하지 않음 /07 |
| Projection·Release | manifest·승격 계약 구현 | 현재 ACTIVE manifest와 등록 소비처 동일 revision 영수증 UNKNOWN /11 |
| 공개 출력·소비처 | ERP5 공통 경로와 기존11범위 가격 DTO 대사, 한 상품 사진·main 표본 연결 | F01·각 화이트라벨·Admin·Sales·Estimate·Kakao·내부AI 전체 전환·출력 UNKNOWN /12–17·각 제품 |
| 전체 재고·사진 | 승인 한 상품51장 저장 되읽기 및 한정 앨범 표본 | 전체 모수 UNKNOWN, 등록·검증 차량1, 미검사·전재고 실패·UNKNOWN 분류 미산출. 당시 DTO475/ONE94 및09-21의1659를 중앙 현재 전체 모수로 사용하지 않음 /10·14·21·원천 담당 |
| 수수료·계약·정산 사실 | 계산·불일치 차단·UNKNOWN 보존 회귀와source1a32 운영 설정 | 모든 offer 최신 저장·계약/원장 동일ID 대사·운영 backfill·미확정 해소 UNKNOWN/HOLD /08·09·07·원천 담당 |
| 런타임·사진 성능 | 초기service30 검증 후10-12 단일deploy38151193658의service31/source08fd DEPLOYMENT VERIFIED,세 상품 대표사진 delivery PASS | speedup NOT PROVEN;actual cachehit/phase·certified cold/warm UNKNOWN,전체 성능 미완 /20 실행,01 기록,ERP5 품질·운영경로 담당 |

- 완료 기준: 최신 직접 원천의 실제 수집→같은ID/term 정제·정본/승인master와UNKNOWN 보존→정식 출력·현재 등록 소비처 각각 대사→일정·권한·복구·신선도 운영 증거를 연결한다. 전체 재고·사진 범위는 총모수·검사·미검사·실패·UNKNOWN을 명시해야 한다. 정책 의미는 기존 [상품·정책 사전](COMMERCIAL-DATA-CONSUMER-ROLLOUT.md#policy-dictionary), 소비처 범위는 [공개 전달 계약](F01-F86-ERP-PUBLICATION-CONTRACT.md)을 따르며 새 사전·보고 원장을 만들지 않는다.
- next_start_here: 기존 source 운영 회차와 coverage 자료를 담당자가 취합하고21이 독립 대조한다. 성능의 단일 배포와 세 대표 사진 QA는 위 신규 인계에 기록돼 있다. 다음은 기존 운영 trace/config 대조 및 미검증 표본 HOLD에 대한 지휘의 새 배정이며 이 문구로 배포를 반복하지 않는다. 갱신된 실제 증거의 범위만 상태를 올린다.
### 2026-10-12 선택 소스 배포 전 현재 운영 상태 검사

- 목적/소유: 00 배정으로20이 workflow/관련 테스트를 작성하고01이 공용 NEXT와 단일 PR로 통합한다. baseline main `05443076f1d4d46433934fbcd4dee7fde9697ee7`, 20 commit `57652c037b68f609be88e85620e3a834b09cc2fe`를01의 `8e5805c`로 인수했다. 원본 작업공간 역할 지도와 기존 사진 source08fd/등록은 변경하지 않았다.
- 변경: runtime_source_sha를 지정한 경우 expected_baseline_revision/source_sha/image_digest 세 입력의 정확한 형식과 private flags/consumer entrypoint를 인증 전에 검사한다. trusted workflow가 build 후 기존 service beforeJSON에서 Ready/latestCreated/latestReady/traffic100/URI/SA/timeout300/concurrency8/maxScale10/memory512Mi/port8080/공식 JSON 생략 규칙에 따른 volumes·모든 volumeMounts 없음/단일 container/관리 환경/정확한 baseline image tag+digest/pins5+ONE1/F04를 검사하고 기존 전체 비관리 환경 보존 검사를 유지한다. 선택하지 않는 기존 main 경로는 유지한다. selected source08fd의 오래된 verifier를 새 검사로 사용하지 않는다.
- 검증: 01 통합본에서 2026-10-12 00:03 KST 관련26개 중24 PASS/기존 Windows 제외2, build/diff-check PASS. 새2개 테스트는 실제 workflow 블록을 실행해 누락·잘못된 입력/변경 revision·traffic·자원·이미지·환경·핀에서 배포 호출0과 유효 synthetic baseline의 배포 호출을 검사했다. Linux Core CI의26 PASS/skip0 및12·21 exact-head 검토는 아직 미확인이다.
- HOLD/경계: 초기12bf의 volumes 누락 실패 조건은 후속 공식 스키마 검토로 보완했다. 전체 gcloud --format=json 원응답에서 필수 spec/template/spec object·containers array1·각 container object와 나머지 자원·원천·핀을 확인한 경우에만 volumes 및 모든 volumeMounts가 각각 absent 또는 명시적 빈 배열이면 known-none으로 해석한다. null·잘못된 형식·비어 있지 않은 배열·필수 구조 누락은 실패한다. 부분 projection/fieldmask 응답에 이 해석을 적용하거나 //[]로 대체하지 않는다. beforeJSON에는 IAM 정책이 없으므로 새로운 사전 IAM 확인 PASS가 아니다. 기존 verify38148614746의 private IAM 영수증과 선택 private flags/기존 사후 IAM 검증을 구분한다. 실제 추가 배포 dispatch0/사진 원천 GET0/사업 재등록0이다. 이 검사는 조회 시점의 상태 일치 검사이며 조회 이후 동시 외부 변경을 막는 원자적 잠금이 아니다.
- 공식 생략 규칙 보완: 20 commit `e9a2c647b6ef42d7e6246ae2492f49fb2e16da88`를01의 `0b2b45d`로 인수했다(workflow/기존 baseline test 두 파일). 근거는 [Cloud Run v1 RevisionSpec](https://docs.cloud.google.com/run/docs/reference/rest/v1/RevisionSpec)과 [ProtoJSON presence/default](https://protobuf.dev/programming-guides/json/#presence-and-default-values)이다. absent/[] 혼합을 포함한 허용과 null/type/nonempty/상위 구조·container·memory 누락 반례를 추가했다. 반례 shell 실행이 기존5초를 넘긴 테스트 시간 제한 실패를15초 상한으로 보완했으며 운영 timeout 변경0이다. 01 통합본00:13 KST 관련24 PASS/기존 Windows 제외2/build/diff-check PASS, 새 Linux CI와 exact-head 검토는 별도 대기다. 초기12bf의 Core38149847929/Canon38149846753 SUCCESS·관련26 PASS/skip0은 이전 코드의 역사 근거로 유지한다.
- next_start_here: 단일 PR의 Linux CI와 독립 검토 후00이 현재 baseline source1a32/revision30/digest5e68 및 필수 자원 확인 범위·동시 운영 변경 금지 조건을 확정하고20 단일 실행으로 이어간다. source08fd의 실제 배포·cold/warm 실측은 여전히 미완이다. 전체 재고 모수·사진 검사대수·미검사·실패·UNKNOWN을 별도 범위표로 남기며 한 상품51장/ERP5 한정 CUTOVER를 전체 완료로 확대하지 않는다.


### 2026-10-11 상품 중심 저장 정본 조회 확장

- 목적/대상 revision: main 1a32a313 기반, 기존 query-canonical-by-plate job 재사용. 새 API/저장소/운영 쓰기 없음.
- 변경: private search-file로 상품 ID·등록 공급사명/ID·차명·차번을 검색한다. 차번 없는 상품과 offer 미연결 상품도 전체/상품 검색에서 보존한다. 저장 객체와 기간별 청구·지급을 그대로 읽고 누락은 UNKNOWN/null. 현재 탭 없는 공급사도 기존 등록부로 검색하며 공급사 미연결 수와 검색명 등록 여부를 구분한다.
- 검증: build 및 관련 81 tests PASS. Claude ANSWERED/exit0 독립 검토의 등록부·미연결 진단·빈 가격조건 상태 지적 반영.
- 실제 읽기: canonical 160 products/160 offers/568 terms, asset 미연결0, policy 미연결160, media contract 미연결160. 전체 products/원천행 수가 아니다. 사진 UNKNOWN은 운영 products 사진 없음이라는 뜻이 아니다.
- 남음/next_start_here: PR465 기존 읽기 계약 작업선과 결합. products/policy 및 SourceIngestionStore CURRENT_SOURCE_ROW 기존 경로를 보존하고 소비처에서 상품 사실·사진·저장 경제조건을 대사한다. operator job을 전체 소비처 계약으로 승격하거나 canonical/legacy/source 행을 실물 대수로 합산하지 않는다. 운영 DB/배포/권한 변경0.

### 2026-10-11 승인 사진 51장 등록 / ERP5 최종 전환 인계

- 목적/범위: RP031의 승인 상품 1건(***8099), 실제 검토본 사진 51장만 등록한다. 코드 통합은01, 실행 승인과 단일 writer 지정은00, 기존 B3Q ce96는 source/등록, ERP5 실제 화면·main alias 전환은root가 소유한다. 원본 shared checkout의 역할 지도185줄 dirty는 보존한다.
- 사람 승인: ERP5 root가 실제 검토 화면을 제시한 뒤 사용자 메시지 `01a12b11-19ac...`(2026-10-11T13:05:15.253Z)의 사진 확인과 `01a12b15-3f02...`의 “51장 모두 확인했어. 이 검토본으로 등록해.”를00이 직접 확인했다. 실제 사용자 승인 메시지·관측 시각으로 검수 필드를 전사했으며 추가 사람 확인이나 시각을 추정/조작하지 않았다.
- 코드/검증: [PR473](https://github.com/freepass-creator/freepass-data/pull/473), reviewed head `3931663b59c877ec73113eb9df97e65a0d13c422`, merge base `9aa9d8669214ab9cbc90a533260025226f618bef`, merge/writer pin `1a32a313341fd0695cb05b0fd88c164c060741bd`. 12/21 exact-head 독립 blocker0, Core38143729315/job114482653039 및 Canon38143729260/job114482653798 SUCCESS. 등록83+CLI23=106 PASS, gateway110 PASS, build/architecture/access PASS. 이 writer 보완은 runtime reader 재배포를 요구하지 않으며 Data 서비스는 아래 source551581/revision00028과 구분한다.
- 입력 결속: 당시 capture ID 배열 미보존은 CAPTURED_ID_ARRAY_NOT_RETAINED로 유지한다. 현재 ID를 과거 ID로 재구성하지 않았다. 원본 검토본/승인 영수증을 보존하고 SHA→photoSha256 명칭 매핑 및 동일 ordinal/대표/MIME/binding/당시 sourcePhotoIdDigest로 별도 typed plan을 만든다. 계약 photoSetDigest는 공식 iancarReviewedContentSetDigest로 유도하며 기존 preview.contentDigest와 다르다. preview helper의 원래 계산식은 별도 evidence의 정의 미확인 제약으로 남긴다. 이를 계약 digest와 같다고 주장하지 않으며, 공식 writer 함수·동일 승인 tuple·당시 capture digest 보존과 실제51장 raw/DB 되읽기로 확인한 PERSISTENCE VERIFIED를 등록 HOLD로 되돌리지 않는다.
- PERSISTENCE VERIFIED: ce96 실행 turn `01a12b33-f56c-78f2-8391-620ebb86336b`, final `msg_08db4b941808d961016acb938aa2708191b075aacd64c793e0`을01이 직접 읽었다. 2026-10-11T13:47:16.359Z(22:47:16 KST) PHOTO_ATOM_READBACK_VERIFIED/refs51, PLAN1/APPLY1, ONE metadata3/raw bytes51. 적용 중51장 raw SHA/MIME 일치 후 provider_company_code+photo_original_refs만 CAS 적용했다. fresh DB patchEqual=true, 기존 비대상 필드 보존=true, 신규 비대상 키0; 가격·재고·기존 iancar_one_photo_ids 보존. PLAN digest `7d768c9670addad2aeb07e68b3b64def0a0b042486f1c69807dfcc2231e9e38b`.
- 백업/복구: 기존 private typed backup photos-27079426-6fa9-4ec1-99ae-c2c8105c6bf7.json, schema iancar-photo-typed-backup/1/docs1, SHA256 `ee5146f11eb13beda8c141d1c9cc04a6a4d1e335295acc36f7bc3fc825ae7078`, Windows ACL unexpectedAllow0. 원문·credential·원천 ID는 공개하지 않는다. 복구는 같은 owner가 backup digest/현재 patch/상품 동일성 확인 및 별도 restore 승인하에서 수행하며 자동 복구0이다.
- 소비처 실제 검증(00이 root 영수증 인수): 후보65jtr의 strict detail 2026-10-11T13:49:11.076Z HTTP200/firestore/사진51/binding 정상. 13:49:29–13:51:05Z 전체11범위 DTO·가격행 diff0. 13:49:29–13:55:31Z 전체51 proxy bytes 모두200/JPEG/magic 정상, retry0/concurrency2/최대27.85초. 이는 후보 API·사진 응답 증거이며 모바일 상세는 완료 시 사진0(목록 대표 정상/요금24) 문제를 root가 확인해 ERP5 수정 중이다. 모바일 앨범·60초·운영 alias CUTOVER VERIFIED는 아직 아니다. 후보 ERP5 commit0301819/65jtr와 실제 Data source551581/revision00028을 구분하며 새로운 Data API/원천 수집/등록 재실행0이다.
- 후속 성능 보완 CODED/TESTED: 후보 실측 first24.176초/p50 12.923/p95 20.992/max27.852초를 바탕으로00이 승인한 최소 개선이다. CONTENT_ORDINAL/1의 exact consumer/product/connection/전체 refs proof/index만 검증 완료 frozen bytes를 원본 검증 시각부터 최대30초 재사용하고 같은 key의 진행 중 원본 조회를 공유한다. 32MiB/64entries/8pending, hit 만료 연장0, 오류·부분 결과 캐시0, 완료 캐시는 각 요청 audit 후 최종 DB/fresh 원천 membership 성공 이후에만 게시한다. 현재 권한/public/status/승인/binding 검사는 매 요청 유지하고 proof·철회·membership·만료/조회 실패는 제거·차단한다. warm hit는 raw GET0이지만 audit 후 fresh metadata 최소1회를 유지하며 현재 원본 재해시 성공으로 표현하지 않는다. 원본 miss SHA/MIME/magic 대조와 manifest 기존 경로는 보존한다. 등록/reader104+CLI23+gateway111 총238 PASS, build/architecture/access PASS; 아직 독립 검토·필수 CI·배포·cold/warm 실측 미완이다. 운영 source551581와 통합 main 사이 다른 미배포 변경은20이 분류하며, 무관 정책을 성능 변경으로 묶어 배포하지 않는다.
- 배포 소스 격리(서비스28 기준 당시 검토 이력): 서비스28의 baseline `551581dfe08fdb5532b26c015790d2861660ed52` 이후 main에는 수수료·public catalog·원장 등 별도 변경이 있어 이번 사진 성능 배포와 묶지 않기로00이 결정했다. 최소 runtime source `d276f8db570e1b2f501b010b006ab54b55993b68`(codex/photo-runtime-isolated-20261011)는 baseline의 직접 자식이며 Domain createVehiclePhotoReader 성능 hunk와 해당 테스트 두 파일만 바뀐다. writer optional capture 배열/CLI·수수료·catalog parser·jobs/스케줄·schema/package/lock/Dockerfile/workflow 변경0. source reader 함수는 PR474의 현재 main 구현과 정확히 동일, source build/architecture/access/diff-check PASS 및 reader92+CLI21+gateway110 총223 PASS(23:18 KST). integration mergeparent `66ef68f224f6f96c40d149125448078d183d70ec`는 eccefe6 main과 d276 source를 부모로 보존하며 연결 전후 main tree 동일/전체 diff0을 확인했다. 20의 workflow patch4846e184를01이6a327aa로 인수했다. trusted main full-history checkout에서 runtime_source_sha의40자리 소문자hex/exact commit/main ancestor를 인증 전에 검사하고 빈 값은 기존main을 사용한다. build/tag/OCI revision label/digest/readiness에는 선택 source를 일관 사용하며 workflow SHA와 분리 기록한다. 기존 main-only guard/private300/F04 사전·사후/typedfalse/secret pins/IAM/verify-only 경계는 유지한다. 새로운 source 선택3tests PASS·기존 verification4 PASS/1 Windows 제외를01이 확인했다. 기존 policy는20의12 PASS/2 제외이며 watchdog jq 부재 최초 실패를 숨기지 않고 Linux 필수 CI에서 전체 확인한다. 최종 통합PR의main merge 후 d276이 remote main ancestor인지 다시 확인해야 한다. branch 임의 배포/사업 재등록/새 IAM·credential0, 아직 이 source의 운영 배포·실측·CUTOVER는 미완이다.
- 운영 전제 변경/검증 핀 보완: 20의 추가 배포 사전 확인에서 latest 성공 run38145250518/job114487122800의 source `1a32a313341fd0695cb05b0fd88c164c060741bd`/revision freepass-data-read-00030-bfq/digest sha256:5e68caae244b2215919db5dc341a1eb5034f71965a86e8ec6deb0623d946eabb/readiness·readback·환경 보존 PASS 영수증과 현재 repository consumer pin5/ONE1을 확인했다. 이는 그 배포 영수증이며 fresh live Describe 완료는 아니다. 이전28/551/4 전제의 추가 배포는 실행하지 않았고 당시 격리 source d276으로 이미 운영된 정책을 되돌리지 않는다. 현재1a32가 live로 확인되면 사진 성능만의 후보는 reviewed `08fd27afd3764210027e0001562923d59d4a4fea`(1a32 대비 Domain reader/test/NEXT3파일만/main ancestor)이다. eccefe6에는 별도 원장5파일도 포함돼 사진 전용 후보로 쓰지 않는다. source1a32→08fd의 기존 PR474 exact CI/238 테스트·12/21/10 검토 근거를 재사용하며 새 source branch/사업 등록0이다.
- 검증 실패/수리 범위: verify-only38147655784/job114494286972는 stale consumer4 고정으로 preauth CONSUMER_PIN FAIL, 인증/live metadata/403·200 readback 전부 SKIPPED, deployjob114494287813 skipped/steps0이었다. 01/20은 서비스 pin 변경 대신 verifier를 고친다. trusted workflow의 verify-only 선택입력 expected_consumers_secret_version(빈 값은 trusted repo pin)을 EXPECTED_CONSUMERS_SECRET_VERSION으로 전달하되 실제 선언 CONSUMERS_SECRET_VERSION은 repo 값 그대로 유지한다. expected/declared 양쪽 positive integer·fixed name·정확한 일치와 실제 service/revision secret refs 일치를 모두 검사하며 ONE1/target/SA/IAM/URI/source/image 경계는 유지한다. 누락·0·별칭·선행0·불일치는 인증 전에 실패하고 버전 원문/토큰 로그0이다. 수정은 workflow/script/관련 verification test/NEXT만이며 새 운영 핀·IAM·배포 권한이 아니다. Linux 전체 검증/독립 exact-head 검토 후00이 지정한 verify-only1회로 current metadata를 확인하고 별도 새 deploy GO에서만 source08fd를 사용한다. 현재 actual deployment/성능 실측/CUTOVER 완료 주장은 없다.
- ERP5 연결 CUTOVER VERIFIED(root 실제 영수증): 제품 source `f77628b36e9ee4bf372bcf8965c5c81b61884efb`, PR70 merge `be60c077e3aec91d9cd83afec3798399036395e0`(2026-10-11T14:34:16Z). 동일 검토 후보 b22dth9v6/deployment dpl_ay8uZ2hyWmPXGJr3iyNQ8XqaKTTW READY/icn1을 promote했고 ProductionConfig CATALOG_READ_MODE=firestore UI 저장·되읽기를 확인했다. 14:36:54Z main be60/md1y1hpx8/deployment dpl_54RpyM1G5j3i62bL6C162Lx67TVu READY/icn1은 f776과 제품 tree diff0이었다. 공개 상세 14:36:08.904Z HTTP200/firestore/cache/사진51·요금24/정확한 RP031 상품·eancar photo URL scope/icn1, HTTP6531ms. root production-result.json의14:39:16.778Z 실제 Chrome QA는 카드→상세→앨범 끝51/51(index50 원본 decode 확인)→닫은 뒤 선택 유지까지 PRODUCTION_NARROW_BROWSER_PASS였다. counter51을51장 전부 브라우저 decode 입증으로 확대하지 않는다.
- ERP5 최종 문서 main 확인: PR71 merge `6291b5ad1ab8e6636bfc5eb9b38915bb7057bc90`(14:43:00Z)은 be60과 제품 diff0/docs7 변경이었다. 14:43:30.592Z alias6291/jz762hxu9/deployment dpl_44YQUxmKoZcN6XQH6w2e2V5SH7cQ READY/icn1. root의 기존 final-main-api.json 단일 공개 GET은 HTTP200/firestore/live/사진51·요금24/정확한 binding·photo URL scope/icn1, sourcefetchedAt2026-10-11T14:44:18.478Z/HTTP12340ms였다(이를 GET 완료 관측 시각으로 바꾸지 않는다). private 영수증은 root 작업공간 .local/parallel-photo-20261011/data/{production-api,final-main-api}.json, quality/production-result.json 및 production-config-saved.jpg에 보존한다. 후보의 같은 sourcefetchedAt을 재사용한60초 확인10047→78ms/만료 연장0은 ERP5 상세 캐시 증거이며 Data 사진 cold/warm 실측 완료가 아니다. bounded 회귀64 PASS/기존 약관·privacy404 두 건 PR35 HOLD를 분리한다.
- 현재 Data live 검증 DEPLOYMENT VERIFIED(설정 조회 범위): verifier 보완 PR479 merge `05443076f1d4d46433934fbcd4dee7fde9697ee7` 이후 verify-only38148614746/job114497134190/workflow05443076, 2026-10-11 23:48:09 KST SUCCESS. deployjob114497135038 skipped/steps0. 20이 실제 service+revision freepass-data-read-00030-bfq/source1a32a313/digest5e68caae244b2215919db5dc341a1eb5034f71965a86e8ec6deb0623d946eabb/consumer5+ONE1/traffic100/privateIAM/canonical URI/기존SA/concurrency8/관리env·원천 이미지 tag→digest binding을 검사했고 mandatory 비인증403·인증 compat200/schema/migration headers/readback을 실제 통과했다. 이번 script는 timeout/max-instances/memory/port/F04 plain env/volumes를 검사하지 않았으므로 해당 항목을 새 PASS로 확대하지 않는다. 기존38145250518 배포의 private300·환경 보존 영수증은 별도 과거 증거로 유지한다. 이번 run은 배포·사업 재등록·ONE 사진 source GET0이며, 00의 새 단일 성능 deploy GO 이전까지 serving은1a32/30으로 구분한다.
- CUTOVER 상태/next_start_here: 승인 상품 사진51장의 PERSISTENCE VERIFIED와 위 ERP5 연결 범위 CUTOVER VERIFIED는 확보했다. Data 성능 source08fd의 실제 배포·cold/warm 속도 및 fresh 상세12.34초 원천 대기 해결은 별도 미완이다. PR479 reviewed b384/merge0544307, Core38148218445/job114495949868 및 Canon38148218577/job114495951174 SUCCESS, 최종 Linux policy14+verification7+source-selection3 총24 PASS/skip0을01이 실제 로그로 확인했다. 현재 metadata/핀/source/revision/image/403·200 확인은 위20의 단일 verify-only로 완료했고, 별도00 성능 deploy GO와 배포 후 cold/warm 실측을 이어간다. 전화·클립보드 기기 동작, 51장 전체 브라우저 decode, 모든 상품·전체94대·화이트라벨/Admin 전체 완료는 미검증이며 중복 source 수집/등록·새 IAM/credential/RTDB0이다.
### 2026-10-11 역할 지도 정착 / private read runtime 최종 운영 인계

- 목적/소유: 대표 요청의00~22 역할방 지도와 실제 runtime 복원·검증 결과를 기존NEXT에 함께 정착한다. 원본branch codex/shared-sheet-dropdowns-before-rent/HEAD41a492 dirty 역할 지도는 보존했고01 격리공간의 추가hunk만 latestmain895cf49b6d908a77f29e8799e228da2ae7c7ca99에 통합했다. 최신main 수수료PR453 변경도 보존했으며 그 코드를 이번 배포 완료라고 하지 않는다. 이번packet은 docs만이고새배포trigger/원천IO/사진사업쓰기0이다.
- 현재 운영: run38140560573/job114473391833, source551581dfe08fdb5532b26c015790d2861660ed52, revision freepass-data-read-00028-kzb, digest sha256:3afae6985b666b40da32544ff8caded7adcbd54f356ce5dfe2b016781b7db97c, 2026-10-11 21:48:22 KST SUCCESS/traffic100. 00 단일정상WIF 실행·20 독립GitHub 영수증이며01 직접Cloud조회/배포가 아니다. actualmode=true·환경보존true·ReadyTrue·privateIAM·기존SA·concurrency8·consumer4/Iancar1·정확이미지/단일traffic100 검사와 private timeoutSeconds300 검사가 통과했다. 이번에는 F04repository==live 및관리외환경/secret refs 전후·controlled3 검사도 실제private분기에서 실행됐다. F04 원문/해시를 복사하거나 기록하지 않았다.
- 실제 인증: 같은 정상배포에서비인증403/기존 erp-com compat200/계약스키마/두migrationheader/readbacktrue가 실제통과했다. 앞verify38140443977/job114473056958/workflow551581은 service source24fd7/revision00027/digestb443의 metadata+mandatoryauth403/200/contract/header를 통과했고deploy0steps skipped였다. 이는 photo consumer의 실제앨범·등록·cutover 증거가 아니다.
- 실패/정정: 최초38138787782/source24fd7은00027을배포했으나missingboolean 느슨비교로actualmode=false/publictimeout30분기 및readinesssecret-empty 검사에서실패했다. deploystep성공을privateF04사전/사후PASS로해석한주장은철회한다. 후속38139978484/workflow06338은metadataPASS지만auth2skipped로인증완료가아니었다. PR468의typedfalse만public/누락private·resolvedmode·mandatoryverifyauth·성공summaryguard·private300으로수리했다. root실제이미지tag@digest는예상과같아태그제거가설을배제했고기존deployimageassert변경0이다.
- 코드/시험: PR463 mergec2b31 CONTENT_ORDINAL/1, PR464 merge24fd7 환경보존, PR466 merge06338 verify-only, PR468 merge551581 기본모드/필수읽기/300복원. PR468 finalc0e4e4c에서12/21 독립blocker0, Core38140309706/Canon38140310032 exactheadSUCCESS, Linuxruntime-policy14/verification5 PASS(unit153suitesPASS/3skip). source24fd7→배포551581 src/contracts/package/lock/Dockerfile diff0을01이확인했다. 코드main·workflowSHA·실서비스source를구분한다.
- 이 인계 당시 사진/소비처 미완(최신 사진 등록·최종 전환 상태는 위 신규절 참조): 20:22 RP031단건조회에서 photo_original_refs ABSENT/CONTENT_VERIFICATION 실패를 확인했다. 이후 기존B3Q 대상되읽기 target-readback-ab6ea558도 refsABSENT를 확인했다(그 관측 당시 실제등록0); 추가 관측시각은 추정하지 않는다. 동일원본owner의실51장 hash/MIME/ordinal대표구도전체 bounded 일치영수증은확보했지만사람확인값은생성하지않았다. 실제private실51검토화면·사람최종확인·정식단일B3Qwriter PLAN/exactdigest/CAS/typedbackup/readback·전체앨범/채널/60초·ERP5cutover는별도미완이다. 00인계 ERP5candidate0301819와 mainalias의ERP4연결은 Data28성공과구분하고root가현재실상태를확정한다. B3Q 특정 작업의 canceled 응답과 실제 UI 전달 미확인은 PC 전체 offline으로 단정하지 않는다. 해당 작업 연결·실source/UI실행권과privatebackup접근은지정owner가확인하며다른방중복수집/등록0이다.
- 복구/next_start_here: 이전00027/source24fd7/digestb443는actualauthverify38140443977을가진rollback후보이지만timeout30이력포함. 이전00026/source1067/digest1792는historical last-good이며현재serving으로표시하지않는다. 자동rollback/새IAM·키·로그인/RTDB0. 00은아래23역할지도에서담당1명/공유hunkowner를지정하고10·기존B3Q원본/등록owner·20·root가실사진관문을이어간다. 01은실제등록/ERP5전환exactreceipt를같은NEXT에갱신한다. DESIGNED/CODED/STATIC CHECKED/TESTED/PERSISTENCE/DEPLOYMENT/CUTOVER 증거를분리한다.

### 2026-10-11 작업방 세분화 — 프리패스 데이터 23방

- 대표 직접 요청: 현재 세션·폴더에서 FreePass Data 전체 업무를 상세하게 나누고 역할이 겹치지 않게 작업방을 만든다. 2026-10-07의 4방 통합은 당시 이력으로 보존하며, 이번 현행 역할 배정은 아래 23방이다.
- 앱 사이드바 `프리패스 데이터` section `c9d7130a-5108-48a0-96bf-031efe8f3127`에 00~22 순서로 배치했다. 현재 방을 00 지휘로 사용하고 22방을 현재 폴더의 same-directory fork로 만들었다. 실제 23방 모두 `C:/dev/freepass-data` cwd를 확인했다. 이 폴더는 조회한 앱 saved project 목록에 없어 다른 저장소로 연결하지 않고 현재 폴더를 그대로 이어받았다.
- 처음 편입했던 기존 공통 시트 `01a10ef3-e5bf-7660-bf5e-773c20c77465` / ERP 연동 `01a10f56-3680-7b91-8337-a1e907fc391a`는 실제 cwd가 각 10-07/10-09 Documents/Codex/new-chat이었다. 요청한 폴더를 정확히 연결하기 위해 새 03/14방을 같은 폴더 fork로 교체하고 기존 두 방은 원래 이름/Tasks 위치로 돌렸다. 기존 이력·라이브 실행권·ERP 읽기 모니터/예약은 보존하며 이번 구성으로 이전하지 않았다.
- 관측 기준: local HEAD `41a49213879027129f527bf31251c39300d56cab`, branch `codex/shared-sheet-dropdowns-before-rent`; fetched remote main `4b0690ed634dc188d168033a66b87b67338847e9`. Issue #24와 open PR #445/#437/#434/#394를 조회했다. 로컬 문서보다 최신 main 문서가 우선인 항목은 `git show origin/main:<path>`로 확인하고 다음 실행 전에 main/PR head를 다시 조회한다.
- 모든 담당방에 담당 업무·인계 경계·시작 문서·향후 완료 기준·공통 경계의 역할 설정 메시지를 전달했다. 개설은 기능 구현/운영 실행 요청이 아니다. 최초 메시지는 도구·구현·점검 재실행 없이 역할만 확인하고 다음 구체적 업무 지시를 기다리도록 했다. 기존 ERP 읽기 모니터의 범위/예약을 새로 생성하거나 변경하지 않았다.
- 공용 폴더에서 Git index/branch·공용 파일의 동시 수정은 금지한다. 00 지휘가 작업별 담당 1명과 파일/hunk를 배정하고, 01이 NEXT·package/lock·공유 route/schema·통합 Git 변경을 단일 통합한다. 각 번호의 경로는 향후 책임 경계이며 지금 파일 수정권/운영 실행권이 일괄 부여된 것은 아니다. 기존 다른 PC/채팅의 진행 목적과 writer를 확인한 뒤 후속 범위를 인수한다.
- 최신 main/대표 2026-10-08 지시: 상품 시트 발행은 F01 하나, F86은 원본·이력 보존. 공통 입력 UI는 03, F01 출력은 13, 읽기 화면/변경 조사는 22. 기존 제품/정책/차종 정본을 복제하지 않는다. 차종 판단은 ai-ops `docs/차종-기준-한장.md`만 따른다.
- 의존 순서: 02/03 원문 → 04 후보(05 차종·06 UID·08 정책 근거 참조) → 07 Canonical → 11 Release → 12 API/13 F01/14~17 소비처. 09는 수수료·정산 연결 사실, 10은 사진 제공, 18은 운영 Console, 19는 인증/중앙 경계, 20은 운영 계획/승인된 실행, 21은 독립 검증, 22는 시트 조사다. 00/01은 배정/통합이며 도메인 의미를 새로 정하지 않는다.
- 완료 보고는 목적 / 대상 exact revision·원천 관측시각 / 변경 / 검증 / 남은 HOLD / next_start_here. DESIGNED·CODED·STATIC CHECKED·TESTED·PERSISTENCE VERIFIED·DEPLOYMENT VERIFIED·CUTOVER VERIFIED를 분리한다.

| 번호·채팅 | ID | 단독 책임 |
|---|---|---|
| 00 지휘·조정 | `01a11f7e-40c7-71c1-8fd8-1cae426fc0ae` | 전체 요청을 실행 가능한 작업 묶음으로 나누고 담당 1명, 변경 파일, 의존성, 완료 조건, HOLD를 배정한다. 각 방 결과를 취합하며 업무 순서와 인계를 관리한다. |
| 01 PR 통합·공용 문서 | `01a12842-a4aa-72a1-8238-6533f1ff94c0` | 최신 main/열린 PR/충돌/필수 CI/branch guard를 확인하고 검토·통합 순서를 관리한다. package.json/lock/공유 route 등록/공유 schema의 여러 방 변경을 단일 담당으로 통합하고 NEXT 인계를 기록한다. |
| 02 공급사 수집·RAW | `01a12844-b7de-7540-af20-4717d6746416` | 이안카·아이카·아이언·손오공·웰릭스 등 직접/원본 연동의 transport, pagination, 원천 coverage·digest·관측시각, immutable RAW/source run lifecycle, 정책/사진 원문 수집을 맡는다. |
| 03 공통 입력 시트 | `01a12847-8813-70f0-91a0-a7002013b347` | 공급사 공통 입력 시트의 현행 machine spec, lightweight dropdown, 머리글·메모·필터·보호·열·행 표시, helper/종합/UI 소유권과 입력 원문 보존을 맡는다. 기존 담당의 증거를 확인해 업무를 인수할 준비를 한다. |
| 04 정규화·검수 후보 | `01a12844-cf04-78f0-bcbf-69259964d82f` | ERP5/공통시트/legacy RAW를 Catalog 후보로 바꾸는 필드 매핑·형식/단위 해석·source binding·검수 사유·candidate 생성과 빈칸 채우기 dry-run 입력을 맡는다. |
| 05 차종 마스터·제원 | `01a12844-de1b-7d32-a18c-e67bafcaac92` | 제조사→모델→세부모델→세부트림, 연료·배기량·구동·옵션 등 VehicleModel/reference의 규칙 적용·명칭/별칭·coverage·parity·검수·승격 계획을 맡는다. |
| 06 차량 UID·동일성 | `01a12844-ebc4-7810-9939-7be04def61fc` | VehicleAsset 불변 UID, VIN/공급사 외부 ID/차량번호 이력, CREATE/LINK 충돌·유효기간, 기존 ID 호환, UID 이전 계획과 보존 검사를 맡는다. |
| 07 Canonical·쓰기 권위 | `01a12845-1914-7c83-a179-dcd374d827f8` | 검토된 후보의 CREATE/LINK/승격, source refresh, expectedRevision, idempotency, field authority/writer ownership, 원자적 transaction·revision·audit·lineage·outbox 생성과 데이터 손실 방지를 맡는다. |
| 08 상품·요금·보증금·정책 | `01a12845-23b2-78d2-969a-a18a38d0f5c2` | Product/Offer/PriceTerm/Policy 상업적 사실, 공급사 정책 연결, 기간·거리·보험·연령·보증금 KNOWN/ZERO/UNKNOWN/NOT_APPLICABLE, 조건별 경제 근거 해석을 맡는다. 기존 policy dictionary를 사용한다. |
| 09 수수료·정산 연결 사실 | `01a12845-2fad-7b12-98a5-deac2a482508` | F04 수수료표 원천과 공급사/기간/조건별 내부 수수료 사실, 계약 줄→상품/offer/term/revision 연결, 정산 안정 ID 감사와 읽기 projection을 맡는다. |
| 10 사진·미디어 제공 | `01a12845-3ee5-7461-bd0f-e7845a4ee9bc` | 이미지 manifest·인증 transport·proxy·절대 URL·사진 순서/빈 응답 보존·typed backup/복구의 Data 제공 계약과 실제 bytes 검증을 맡는다. |
| 11 Projection·Release·Outbox | `01a12845-5001-7b93-a4fa-d4243e755ac5` | canonical input revision/digest 기반 projection, BUILDING→VALIDATING→READY→ACTIVE, 마지막 정상 ACTIVE 보존, durable outbox lease/retry/dead-letter/idempotent delivery를 맡는다. |
| 12 공개·공통 데이터 API | `01a12845-5bc2-78e2-bc9b-173a457b66d1` | Data Serving HTTP 요청/응답·allowlist·page/filter/error/compat 공통 계약, public catalog feed/quote의 최소 공개 surface와 공통 consumer gateway 동작을 맡는다. |
| 13 F01 상품 발행 | `01a12845-6d94-79a0-bbe4-fba666c647b6` | 중앙 승인 snapshot→F01 단일 상품 발행, supplier별 상품·상태·가격/조건·보증금·사진 링크, 표시 정본·publisher pin/ready-run/delivery receipt/전체 readback을 맡는다. |
| 14 ERP·화이트라벨 연동 | `01a12847-9cc4-74e3-b082-bb0c07377cb7` | ERP.com 및 등록된 각 화이트라벨의 Data 계약 수신·조건별 rate/deposit/policy/photos parity·version/release receipt·실제 응답과 UI readback을 맡는다. 기존 읽기 모니터의 결과를 활용하고 중복 예약을 만들지 않는다. |
| 15 Admin 데이터 계약 | `01a12845-a8c2-73e1-b0c9-3b62a8a5cbbd` | Admin catalog projection 및 source facts opt-in, nullable provenance/current-facts, contract-fee-links, field 권한/receipt와 Admin runtime 데이터 경계를 맡는다. |
| 16 Sales·파트너 데이터 계약 | `01a12845-b53a-7313-b9b8-e5ba265d87b6` | Sales 및 파트너/채널의 승인된 상품·정책·내부/공개 데이터 제공 계약, data-domain discovery·capability/field scope·소비처 readiness/receipt를 맡는다. |
| 17 Estimate 기준 데이터 | `01a12845-c30e-7881-94cc-bde23e72d115` | 신차/중고차 master projection·가격 입력 사실/버전·Estimate readiness·기존 immutable quote/share artifact 저장의 Data adapter 및 receipt 계약을 맡는다. |
| 18 Control Plane·Console | `01a12845-d116-7783-9f76-86bb498a6b68` | Data Explorer/entity detail/review queue/vehicle finder/revision ledger/health/control tower 등 운영 도구의 데이터 추적·명령 검수 UI와 사용성/접근성을 맡는다. |
| 19 인증·권한·Firestore 경계 | `01a12845-e52e-7bc0-8f6e-2e21a5bddb1d` | service/user auth·capability/field authorization·Data access audit, 중앙 Firebase target/layout·내부 경로 차단·read/write runtime 경계와 IAM 계획을 맡는다. |
| 20 런타임·배포·복구 | `01a12845-f65d-70e2-873f-0824f3b1464a` | private/public/admin/estimate runtime의 이미지 SHA·환경 binding·배포 계획/증거, 기존 schedules/pin/수집 실행 운영 연결, 백업/복원·장애 rollback·last-good 복구 계획을 맡는다. |
| 21 품질·회귀·독립 검증 | `01a12846-040d-7571-b45b-50141aed1357` | release/source/consumer health·coverage/freshness/lineage parity·standards/arch/access 회귀·결함 반례와 필수 CI 연결 누락을 독립 검증한다. 전체 검증 계획의 담당이다. |
| 22 시트 화면·변경 추적 | `01a12846-1684-7971-a27b-2294532bc030` | 공통 입력/F01/F86 보존 원본의 실제 화면·필터/보호/수식/링크·행 수 변화를 읽기 전용으로 조사하고 변경 주체/시간/실행 로그·동시편집 증거를 추적한다. |

#### 인계 경계·시작점·완료 조건

**00 지휘·조정**

- 인계 경계: 소스 수정·Git 통합은 01, 라이브 시트는 03/13, 운영 실행은 20의 별도 승인 범위로 넘긴다.
- 시작점: docs/NEXT-START-HERE.md, docs/DATA-DOMAIN-CATALOG.md, docs/BUSINESS-DATA-CONNECTION-MAP.md
- 향후 완료 조건: 목표별 담당·경계·선행 작업·증거 상태가 빠짐없이 지정되어야 한다.

**01 PR 통합·공용 문서**

- 인계 경계: 기능 의미와 개별 모듈 구현은 각 담당. merge/push/branch 변경은 구체적 업무 배정 후 기존 규칙으로 실행한다.
- 시작점: docs/NEXT-START-HERE.md, docs/REPO-STRUCTURE.md, .github/workflows/core-ci.yml, .github/workflows/canon-guard.yml
- 향후 완료 조건: 정확한 head·base·검사 결과·겹치는 파일·통합 순서를 제시한다. 현재 열린 PR445/437/434/394를 시작 단서로 삼되 실행 전 재조회한다.

**02 공급사 수집·RAW**

- 인계 경계: 수집 후 의미 변환은 04, 차종 판정은 05, canonical 쓰기는 07, 사진 제공은 10. 기존 source 경로와 SourceIngestionStore를 재사용한다.
- 시작점: docs/NATIVE-SOURCE-COLLECTOR.md, docs/IANCAR-ONE-API.md, docs/ERP5-SOURCE-CAPTURE.md, docs/SOURCE-RUN-SAFETY.md; src/adapters/*source-capture.ts, src/ports/source-store.ts, src/infra/source-firestore-store.ts
- 향후 완료 조건: 누락·실패·빈 원문·삭제를 구분하고 accepted head와 RAW 원문 되읽기 증거를 제시한다. PR394 필요성은 대표 결정 HOLD로 유지한다.

**03 공통 입력 시트**

- 인계 경계: 상품 F01 발행은 13. 원천→Data 수집/canonical은 04/07, 차종 기준은 05, 행 감소 원인 조사·독립 화면 검증은 22. 22의 결과만으로 라이브를 수정하지 않는다. 기존 라이브/단일쓰기 담당 01a10ef3-e5bf-7660-bf5e-773c20c77465의 실행권은 이번 방 개설로 이전되지 않는다. 실제 수정 전 00에서 담당 인수를 명시한다.
- 시작점: contracts/supplier-input-sheet-spec.v1.json의 changeControl/dropdownPolicy.lightweight/uiOwnership; docs/SUPPLIER-INPUT-SHEET-RUNBOOK.md 현행 절; scripts/shared-sheet-ux.mjs, scripts/shared-sheet-lightweight.mjs
- 향후 완료 조건: 전체 탭 fresh readback·값/수식 보존·표시 검증과 전후 이력을 남긴다. 없는 공급사 탭을 임의 복원하지 않는다.

**04 정규화·검수 후보**

- 인계 경계: 원문 수집은 02/03, 차량 이름/UID 기준은 05/06, 금액·보증금 판정은 08 함수를 재사용한다. canonical 승격/refresh transaction은 07.
- 시작점: docs/ERP5-PRODUCT-MAPPING.md, docs/ERP5-MAPPING-DECISIONS.md, docs/LEGACY-NORMALIZATION-RULES.md, docs/SHEET-BLANK-FILL.md; src/adapters/erp5-product-mapping.ts, normalize-shared-sheet.ts, legacy-normalizer.ts
- 향후 완료 조건: 0/누락/미해석·출고불가/계약중/취소를 추정하지 않고 후보 사유·원천·반례 테스트를 제시한다. 후보 PASS를 운영 정본 반영이라고 하지 않는다.

**05 차종 마스터·제원**

- 인계 경계: 차량 개체 UID/번호 변경은 06. 입력 UI 선택지는 03. 공급사 실제 차량 상품 승격은 07. ai-ops 차종 기준은 대표만 변경한다.
- 시작점: ai-ops docs/차종-기준-한장.md가 유일한 판정 권위; docs/VEHICLE-SUBMODEL-NAMES-V1.md, docs/VEHICLE-MASTER-REFERENCE-IMPORT.md, docs/VEHICLE-MASTER-NEW-USED-BOUNDARY.md; src/application/vehicle-master-*.ts, src/domain/vehicle-master*.ts
- 향후 완료 조건: 차종 기준·원천 증거·변경 계획·digest·되읽기를 분리한다. blocked vehicle-reference import를 우회하지 않고 더 나은 규칙은 결정필요로 올린다.

**06 차량 UID·동일성**

- 인계 경계: 차종 계층은 05, asset/canonical transaction은 07. 판정 모듈과 migration plan을 넘기고 다른 supplier writer를 새로 만들지 않는다.
- 시작점: 최신 main docs/VEHICLE-UID.md, src/domain/vehicle-uid.ts, src/domain/vehicle-plate.ts 및 PR434
- 향후 완료 조건: 번호 변경·미입력·중복·VIN 충돌·미래 효력 날짜의 반례와 migration digest를 확인한다. 옛 hash를 consumer readback 없이 제거하지 않는다.

**07 Canonical·쓰기 권위**

- 인계 경계: 후보 생성은 04, UID 판단은 06, 상업조건 함수는 08, projection/outbox 소비는 11, Firebase target/layout 및 인증은 19. 기존 CatalogStore를 재사용한다.
- 시작점: docs/CANONICALIZATION.md, docs/FIELD-AUTHORITY.md, docs/FIELD-LINEAGE.md, docs/REVIEWED-SOURCE-CHANGE.md, docs/WRITER-OWNERSHIP-TRANSFER.md; src/application/canonicalize-catalog-candidate.ts, reviewed-source-change.ts, catalog.ts, src/infra/firestore-store.ts
- 향후 완료 조건: 충돌/재실행/근거 소실/오래된 source 시점에 fail-closed이며 revision·audit·lineage·receipt 정합을 검증한다. 코드 시험과 실제 writer cutover를 구분한다.

**08 상품·요금·보증금·정책**

- 인계 경계: 수수료/계약연결은 09, source mapping은 04, canonical mutation은 07. Estimate 엔진의 계산/발행 계약을 흡수하지 않는다. 보증금 adapter에는 공통 domain 판정만 넘긴다.
- 시작점: docs/COMMERCIAL-DATA-CONSUMER-ROLLOUT.md#policy-dictionary, docs/OFFER-COMMERCIAL-TERMS-POLICY.md, docs/POLICY-CORRECTION.md; src/domain/deposit-evidence.ts, src/application/resolve-offer-commercial-terms.ts, product-condition*.ts
- 향후 완료 조건: 조건별 근거·원문 양수/무보증 확인·단위·모호한 정책 선택을 시험한다. 테스트된 금액과 공급사 확인/운영 readback을 구분하고 미해결 의미는 HOLD로 남긴다.

**09 수수료·정산 연결 사실**

- 인계 경계: 접수/계약 workflow와 사람 확정금액·정산 원장의 의미는 기존 Admin 소유다. Admin endpoint 통합은 15/12, shared gateway 변경은 01. 신규 정산 원장·자동 금액 확정은 만들지 않는다.
- 시작점: 최신 main docs/SETTLEMENT-COMPLETION-P0.md, docs/BUSINESS-DATA-CONNECTION-MAP.md; src/application/f04-commission-projection.ts, contract-fee-link.ts, settlement-id-link-audit.ts, settlement-ledger-view.ts
- 향후 완료 조건: 기록액/계산액/확정액을 구분하고 과거 offerRevision·단일 term 연결·모호성 HOLD·취소 원문 보존을 검증한다.

**10 사진·미디어 제공**

- 인계 경계: 공급사 사진 수집 RAW는 02, 상품 신원은 06, 사진 canonical write는 07, ERP gallery UI는 14, sheet link 발행은 13. 기존 B3Q 사진 발행 담당 결과를 인수 확인한 뒤 맡으며 그 담당에게 무단 실행 요청하지 않는다.
- 시작점: docs/IANCAR-SOURCE-CAPTURE.md, docs/ERP5-CONSUMER-RUNTIME.md와 NEXT 사진 운영 증거; 해당 photo transport/manifest의 기존 코드 위치는 시작 때 확인한다.
- 향후 완료 조건: 404/빈목록/삭제를 구분하고 URL뿐 아니라 대표 image bytes와 실제 gallery readback을 각각 기록한다. 다른 번호가 보이는 사진은 공급사 확인 HOLD로 보존한다.

**11 Projection·Release·Outbox**

- 인계 경계: canonical 쓰기는 07, 소비처별 schema 내용은 13~17, HTTP 제공은 12, runtime 배포는 20. src/worker.ts와 공통 projection/release 생성 구현 담당이다.
- 시작점: docs/PROJECTION-RELEASE-EVIDENCE.md, docs/DELIVERY-IDEMPOTENCY.md, docs/RUNTIME-BOUNDARIES.md; src/worker.ts, src/shared/projection-integrity.ts, projection evidence 모듈
- 향후 완료 조건: 부분 실패/중복/역순 event/HOLD 재시도/동일 digest 재사용을 검증하고 source→release의 exact receipt를 남긴다. ACTIVE 보존과 최신 원천 현재성을 분리한다.

**12 공개·공통 데이터 API**

- 인계 경계: 인증/권한 정책은 19, 조건 해석은 08, 소비처별 계약은 14~17, 공유 server/gateway 파일의 최종 편집은 01이 단일 통합한다. quote route가 Estimate 계산 엔진 소유를 바꾸지 않는다.
- 시작점: 최신 main docs/PUBLIC-PRODUCT-FEED-DESIGN.md, docs/PUBLIC-RUNTIME-PLAN.md, docs/DATA-ACCESS-GATEWAY.md; src/api/consumer-server.ts, consumer-gateway.ts와 PR437
- 향후 완료 조건: field allowlist·불필요한 내부/개인정보 노출·오류 응답·기간/거리/보증금 tuple을 시험한다. HTTP200을 상품 정합성/전환 완료로 판단하지 않는다.

**13 F01 상품 발행**

- 인계 경계: 공통 입력 시트는 03. F86은 대표2026-10-08 최신 지시에 따라 상품 발행/알림 완료조건에서 제외하고 원본·이력 보존한다. ERP UI는 14, release 생성은 11.
- 시작점: docs/F01-F86-SHEET-SPEC.md, docs/F01-F86-SHEET-RUNBOOK.md, docs/F01-F86-ONLINE-HANDOFF.md, docs/F01-F86-ERP-PUBLICATION-CONTRACT.md의 최신 F01 지시; scripts/sheet-presentation*.mjs, src/application/sheet-publication-bridge.ts
- 향후 완료 조건: 승인된 exact snapshot과 F01 전체 fresh readback·실제 화면을 대사한다. 표시 PASS와 모든 consumer cutover를 구분하고 운영 pin 미연결을 자동화 완료라고 하지 않는다.

**14 ERP·화이트라벨 연동**

- 인계 경계: Data 공통 API 구현은 12, domain 의미는 08, F01은 13, ERP 제품의 업무/페이지 구현은 ERP 전담으로 인계한다. 모니터 중복/신규 스케줄은 만들지 않는다. 기존 읽기 모니터는 01a10f56-3680-7b91-8337-a1e907fc391a에 그대로 남으며 이 새 방에는 예약이 없다.
- 시작점: docs/ERP5-CONSUMER-RUNTIME.md, docs/CONSUMER-READ-PILOT.md, docs/CONSUMER-SWITCHBOARD.md, docs/CONSUMER-OUTPUT-OWNERSHIP.md
- 향후 완료 조건: 소비처 각각의 정확한 버전·조건/권한·실제 응답/화면·receipt를 검증한다. 기존 이안카/손오공 monitor를 중복 실행하지 않고 skipped를 성공으로 세지 않는다.

**15 Admin 데이터 계약**

- 인계 경계: Admin workflow 의미/수정은 Admin 프로젝트 소유. 수수료 매칭은 09, 공통 gateway 등록·shared 파일은 01/12, runtime 배포는 20.
- 시작점: docs/ADMIN-CATALOG-CONSUMER-CONTRACT.md, docs/ADMIN-RUNTIME-ACTIVATION.md, docs/BUSINESS-DATA-CONNECTION-MAP.md; src/application/admin-catalog.ts, contracts/admin-catalog-view-v1.schema.json와 PR445
- 향후 완료 조건: 기본 docs/digest 호환·opt-in limit·필드 sourceValue·UNKNOWN/INVALID·명시적 ID 연결·조직별 권한을 검증한다. 원문 전체 개수와 실제 연결 완료를 구분한다.

**16 Sales·파트너 데이터 계약**

- 인계 경계: 고객/통화/영업 상태 workflow의 의미/이관은 Sales 소유다. ERP whitelist consumer는 14, Admin은 15, Estimate는 17, 공통 API/auth는 12/19.
- 시작점: docs/DATA-DOMAIN-CATALOG.md, docs/FIREBASE-CONTROL-PLANE.md, docs/FIREBASE-ACCESS-MIGRATION-MAP.md, docs/CONSUMER-SWITCHBOARD.md
- 향후 완료 조건: 데이터별 현행 source/authority/writer/consumer를 명시하고 미구현 범위를 HOLD로 공개한다. partner별 실제 필드/권한 receipt 없이는 전체 연결 완료를 주장하지 않는다.

**17 Estimate 기준 데이터**

- 인계 경계: Estimate 계산/견적 발행 엔진과 workflow는 Estimate 소유다. 차종 정본은 05, 요금/상업조건은 08, dedicated runtime 운영은 20, auth는 19.
- 시작점: docs/ESTIMATE-NEWCAR-MASTER-CONTRACT.md, docs/ESTIMATE-WRITER-RUNTIME.md, docs/VEHICLE-MASTER-NEW-USED-BOUNDARY.md; src/application/estimate-master*.ts, src/ports/estimate-artifacts.ts, src/infra/estimate-artifacts-firestore.ts
- 향후 완료 조건: 원천/digest/version/구조 검증·기존 quote/share immutability/동시성·canary 증거를 구분한다. synthetic canary를 실제 견적 전환 완료로 확대하지 않는다.

**18 Control Plane·Console**

- 인계 경계: 도구 화면이 canonical authority/domain 정책을 새로 정의하지 않는다. trace/command 핵심 로직은 07, serving/API는 12, health 판정은 21. 공개 제품 UI는 각 제품 소유다.
- 시작점: docs/CONSOLE-UX.md, docs/ui/U-01-*-UI-CONTRACT.md; console 관련 기존 UI 경로와 scripts/tests/*actual-route.browser.py
- 향후 완료 조건: 실제 route에서 RAW→candidate→canonical→release provenance·HOLD·권한·명령 충돌 표시를 검증하고 Console 실패 시 ACTIVE reads 유지 여부를 11과 확인한다.

**19 인증·권한·Firestore 경계**

- 인계 경계: Catalog field authority/writer 의미는 07, 실제 IAM/production binding 실행은 별도 승인 후 20, workflow CI/공용 등록은 01/21. 중앙 초기화 경로를 추가하지 않는다.
- 시작점: docs/IDENTITY-AND-ACCESS.md, docs/DATA-ACCESS-GATEWAY.md, docs/READ-RUNTIME.md; src/infra/firebase-target.ts, firestore-layout.ts, src/application/data-access-gateway.ts, contracts/firebase-access-authority.v1.json
- 향후 완료 조건: unauth/다른 조직/다른 field/잘못된 target/fail-closed 반례와 audit append 경계를 검증한다. 비밀값을 코드·채팅·공개로그에 기록하지 않는다.

**20 런타임·배포·복구**

- 인계 경계: 기능코드는 담당방, workflow 공용 CI는 01/21, auth/IAM 설계는 19. 배포/IAM/writer cutover/스케줄/DB·시트쓰기 승인 여부를 실행 단위로 확인한다. 이번 개설은 실행 승인이 아니다.
- 시작점: docs/READ-RUNTIME-DEPLOYMENT.md, docs/READ-RUNTIME-ACTIVATION.md, docs/DATA-DELIVERY-OWNER-ROLLOUT.md, docs/ADMIN-RUNTIME-ACTIVATION.md, docs/ESTIMATE-WRITER-RUNTIME.md와 PR437
- 향후 완료 조건: exact code/image/run/runtime/readback·복구 시간·backup/restore receipts를 제시한다. workflow success/skipped/실제 쓰기/되읽기를 각각 구분한다.

**21 품질·회귀·독립 검증**

- 인계 경계: 기능 수정은 각 소유방에 결함과 재현근거로 인계한다. 테스트 대상과 같은 구현 의미를 재정의하지 않는다. 공용 CI 수정은 01과 단일 통합, 운영감시 신규예약은 20 승인 범위다.
- 시작점: docs/DATA-HEALTH.md, docs/ERP5-CONTINUOUS-AUDIT.md, docs/CONSUMER-SWITCHBOARD.md; src/application/catalog-health.ts, consumer-health.ts, consumer-readiness.ts, scripts/check-*.mjs, tests/
- 향후 완료 조건: PASS/FAIL/HOLD/UNAVAILABLE·검사 범위·exact head·원천 관측시각·skip을 명시한다. implementation/test/persistence/deployment/cutover를 나눠 보고한다.

**22 시트 화면·변경 추적**

- 인계 경계: 공통 입력 수정은 03, F01 publisher 수정은 13, source/canonical 복구는 02/07, 권한변경은 19/20 별도 승인. 직접 복원·삭제·정렬·필터값 쓰기를 하지 않는다.
- 시작점: docs/SUPPLIER-INPUT-SHEET-RUNBOOK.md, docs/F01-F86-SHEET-RUNBOOK.md, docs/NEXT-START-HERE.md의 행 감소·실제 공급사 계정 검증 HOLD
- 향후 완료 조건: 전후 snapshot·본문/수식/표시 범위·감사 로그의 확인/미확인을 구분하고 원인 미확정은 HOLD로 둔다. 관리 계정 화면을 공급사 권한 검증으로 세지 않는다.

- 검증: 앱 fork/title/message/move/reorder 성공 영수증 및 section 전체 23개 ID·순서·제목 및 각 방 cwd/역할 확인 응답 되조회; 문서 `git diff --check`. 이번 변경은 역할 배정과 기존 NEXT 기록뿐이며 코드 테스트 대상 변경 없음.
- 남은 HOLD: 기존 PR/배포/원천·소비처 현재성/UID 이전/미확정 정책 의미/실제 계정 화면·행감소 writer 증거는 기존 상태 그대로다. 신규 모니터/예약/상시 자동 배정은 설정하지 않았다. 기존 B3Q 사진·발행 및 광범위 기능 담당과 실행권 인수는 각 실제 업무 시작 전에 확인한다. 개설 당시 기록은 미커밋이었으며 이번 공용 packet에서 최신 main에 통합한다. 기능별 운영 완료를 뜻하지 않는다.
- next_start_here: 대표는 00 지휘 또는 해당 번호방에 구체적 목표를 지시한다. 00은 기존 실행 담당·latest main/PR·HOLD를 확인해 담당 1명, 수정 범위와 완료 증거를 배정하고, 01이 공유 변경을 단일 통합한다. 이 절은 작업방 역할 지도이며 업무/정책 정본을 대체하지 않는다.



### 2026-10-11 기존 read runtime 검증 전용 경로 — 코드 준비 / 운영 검증 미실행

- 목적: run38138787782/source24fd7의 deploy step 성공 후 readiness 실패와 별개로 새00027-9kd의 실제 상태·인증 readback을 전체 재배포 없이 검증한다. root Console 21:24 healthy/traffic100 및 digest b443 관측은 root 증거이며 실패 assertion 원인은 아직 확정하지 않는다. 기존 timeout30 명시는 public 분기에만 있어 private timeout 변화 원인을 단정하지 않는다.
- 변경: 기존 workflow dispatch verify_only와 expected source SHA/digest/revision 입력, 별도 verify job을 추가했다. verify에서는 deploy job 전체를 건너뛰며 main/fixed private target/SA/pins를 인증 전 검사한다. 실서비스와 revision Ready/latest/traffic100/SA/concurrency/환경 binding/secret2/이미지 경로+digest, Artifact Registry expected-source tag digest, private IAM 및 canonical URL을 대조하고 기존 403/compat200/header/schema readback을 재사용한다. 태그 유무 표현차이는 같은 경로·digest일 때만 허용한다. 기존 배포 image 문자열 assertion은 변경하지 않았다.
- 검증: job 격리 정적1 PASS, build/architecture/access PASS. Linux 행동시험의 tag 표현/권한/버전/이미지/traffic/Ready/입력 오류 사례는 Windows jq 미설치로 로컬 미실행, 필수 exact CI에서 확인한다. 실제 verify dispatch/재배포/원천 조회/사진 business 등록0. readback은 기존 immutable audit append를 사용할 수 있어 모든 DB 쓰기0이라고 표시하지 않는다.
- 실 실행 후 보완: verify run38139978484/workflow06338은 metadata 단계 성공·deploy 전체 skip이지만 인증/readback2단계가 잔존 use_consumer_secrets 조건으로 skipped됐다. 따라서 그 run의 성공을 403/compat200/header/schema 완료로 확대하지 않는다. 고정 private verify의 두 단계만 해당 조건을 제거해 필수 실행하며 기존 deploy 조건은 보존한다. 정적 회귀에서 단계 조건 부재를 확인했고 local2 PASS/1 Linux metadata 미실행이다. 다음 exact CI·검토 후 00 단일 verify 재실행으로 실제 readback 증거를 확보한다.
- 동일 원인 수정: 실제deploy38138787782의 resolved USE=false 안전 로그와 root timeout30 관측을 대조했다. missing input의 느슨한 비교로 private 환경 사전/사후검사도 실행되지 않았으므로 앞 deploy step 성공을 그 내부검사 PASS로 해석한 주장은 철회한다. toJSON(input)이 정확 boolean false일 때만 공개 모드로 분기하고 미정의/null/빈 입력은 private 기본값을 유지한다. 모든 후속 auth/smoke 조건은 단일 resolved mode를 사용한다. private timeout300 명시 및 readiness300 검사를 준비하고 public 명시 false의30초는 보존한다. verify의 인증2단계는 필수이며 성공 summary는403/200/contract/header 실제 완료값을 요구한다. related local6 PASS/13 미선택, build/architecture/access PASS; 실제 timeout 복원 배포는 미실행이고 00/root의 구체 후속 rollout 범위로 분리한다.
- next_start_here: 12/21 최종 exact 검토와 CI 후 정상 통합, 00 단일 owner가 expected source24fd7/digest b443/revision00027-9kd로 verify_only를 실행한다. 성공 summary는 기존 서비스 검증이며 배포 성공을 새로 발명하지 않는다. 사진 사람 확인·등록·ERP5 cutover는 별도 후속이다.



### 2026-10-11 read runtime 기존 환경 보존 — 코드 준비 / 운영 미적용

- 원천 관측: root 본인 GCP Console 21:04 KST에서 기존00026/source1067 healthy·traffic100, plain3+F04 key 및 consumer4/Iancar1 secret2, 8080/concurrency8/max10/volume0를 확인했다. 01 직접 운영 조회가 아니다.
- 변경: 기존 전체 plain 환경 교체 대신 update를 사용한다. exact c2의 F04 repository env·필수 guard·append는 보존하며, 기존 private service F04가 nonempty이고 repository 주입값과 같은지 동일 bash step 메모리에서 배포 전에 확인한다. 초기 controlled3만/F04 제거 판단은 root의 오래된 코드 관측 정정 후 철회했다. 기존 추가 환경·F04·secret refs를 배포 전후 같은 step 메모리에서 비교하고 controlled3 production/firestore/freepasserp5를 확인한다. 계획한 secret2와 실제 참조도 배포 전 일치해야 하며 누락·불일치·extra secret는 차단한다. 원문/해시/환경 JSON을 로그·파일·GITHUB_ENV에 저장하지 않고 성공 boolean만 남긴다. public 신규서비스에는 private 기존 F04 검사를 적용하지 않는다. IAM/region/service/target 변경0.
- 검증: 기존 public/private gate 관련2 PASS, 새 jq 기반 환경보존·F04 누락/빈값/주입불일치·secret 불일치/추가·배포 후 환경변경/driver 오류 행동시험은 로컬 Windows jq 미설치로 미실행이며 Linux 필수 CI에서 확인한다. build/architecture/access PASS. 실제 dispatch/등록/배포0, CI와 독립 검토는 최종 exact head에 결속한다.
- next_start_here: 최종 workflow SHA 검증 후 기존 단일 실행 owner만 정상 배포한다. before/after 환경·binding·secret 보존 검증과 actual image/Ready/SA/privateIAM/traffic 확인을 별도로 결속한다. 불일치면 후속 등록/cutover를 중단하고 승인된 복구 절차로 인계하며 자동 rollback은 하지 않는다. 사람 사진 확인과 business 등록은 strict reader serving 확인 이후다.

### 2026-10-11 ONE 고정 사진집합 사람 확인 등록 지원 — CODED / TESTED, 운영 미적용

- 목적/소유: 00가 01에게 기존 photo-only compatibility bridge와 reader 관련 최소 hunk를 단독 배정했다. 기준 main `c1e2a15bff1e650347d3b7d1d42cb9e185140272`; 이 기록을 포함하는 구현 commit이 exact 준비 revision이다. 기존 `publishIancarPhotoReferences`/`runIancarPhotoPublication`은 존재하지만 사람 확인 입력을 지원하지 않았다는 점을 보완한다. 새 Canonical Product 필드·Firebase app·setter/store·source persistence 경로는 만들지 않았다.
- 변경: 순수 검수 patch planner와 명시 `verificationOnly` 입력으로 기존 `photo_original_refs` 및 `iancar_one_photo_ids`만 등록 계획에 포함한다(provider RP031 보존). 실제 사람 확인자/현행 방법/UTC 시각·ONE API version·exact 차량 binding·전체 source/serving 사진 순서·사진ID digest·실제 원본 SHA256/MIME를 결속한다. 기존 digest/updateTime CAS/typed 원본 백업/atomic patch/되읽기/동일 patch 복구 틀을 재사용하고 absent/null/빈 배열을 구분한다. 수집기 기본 호출은 확인 기록을 생성하지 않는다. 원래 preview 관측·사람 확인 시각과 적용 직전 신선한 동일 집합 관측은 분리하며 실제 확인 시각을 수정해 freshness를 연장하지 않는다.
- reader 범위/검증: 새 `sourceKind=IANCAR_ONE` 기록에만 binding·전체 집합/순서·원본 hash/MIME 대조를 추가했다. 기존 Drive/일반 소비자/인증·공통 확인 gate는 보존한다. 최초 원본 검사 → reader 내부 fresh 집합 재확인 → 성공 감사 후 전송 직전 fresh 집합·원본 hash 재확인이다. synthetic source call 순서는 index `[0, undefined, 0]`: 이미지 한 건당 detail3/bytes2, manifest는 detail3이며 실 latency는 아직 미관측이다. 전체집합 승인만 지원하고 부분 승인·0장 가짜 기록은 허용하지 않는다.
- 실제 실패 조건: 00가 전달한 2026-10-11 20:22 KST B3Q 기존 중앙 SDK/ADC 단일 owner의 상품1건/fieldmask9 조회 영수증에서 문서 존재·RP031·listable·상태·ONE binding은 통과했고 `photo_original_refs`는 ABSENT, `CONTENT_VERIFICATION`은 실패했다. 이는 제한된 UI 미표시 추정과 다른 실제 필드 조회 근거이며 Data01 직접 조회가 아니다. 해당 단건의 검수 기록 누락이 확정됐지만 ONE 사진0장이라는 뜻은 아니다. root 중복 predicate 조회는 중단됐고 동일 owner가 원본 preview 준비를 이어간다.
- 준비 증거/남음: 관련 테스트56 PASS, build/architecture/data-access boundary PASS, standards exit0/PARTIAL. 기존 consumer gateway110 PASS; 전체 로컬 회귀는 당시2246 PASS/16 SKIP/2 FAIL(local bash jq 미설치 및 기존 entrypoint5초 timeout), entrypoint 단건20초 예산 재검사는 PASS였다. CI의 최종 exact-head 결과는 PR 영수증으로 결속한다. 다른 상품의 원천 predicate/ONE 원본 preview·사람 확인·선택된 등록 plan/정상 writer 실행권한·Windows/private backup 권한·persistence·실앨범/latency·ERP5 cutover는 아직 미검증이다. 이번 준비의 source GET/등록/생산 쓰기/배포0이며 실제 확인값은 synthetic 테스트 외 생성하지 않았다.
- 후속 단일 실행/성능 준비: 준비 PR461은 head `e610d3020c467506f3ddbe30624b76d39d6732b3`에서 Core38135428045/Canon38135428218 SUCCESS 및12·21 독립 blocker0 후 merge `9a53cbd3365583a8a5c8caf2f0207b3796797310`(20:26:33 KST). 이어 기존 collector의 config/전체수집 이전에 `--reviewed-plan=<privatefile> --expected-digest=PLAN` 단일 상품 dry-run discovery와 `--expected-digest=<실제64hex> --apply`를 추가했다. 적용은 별도 `IANCAR_PHOTO_REVIEW_APPROVED=true`, exact plan/CAS를 요구하며 실행 이후 오류가 나면 실제 commit=true 또는 UNKNOWN을 보존해 미적용으로 오인한 재실행을 막는다. 승인 환경표시는 실제 사람 검수나 writer 권한의 증명이 아니라 실행 fence다. 이 경로는 기존 sync/photos/raw/restore 옵션과 혼용·중복·unknown 필드·복수 상품·미확인 사람 기록은 거부한다. 오래된 자료의 dry-run 및 모든 apply는 동일 ONE 집합/순서/모든 실제 raw SHA·MIME를 재확인하고 성공한 뒤에만 fresh row 관측 시각을 갱신한다. 원래 사람의 sourceObservedAt/VerifiedAt는 보존하며 날짜만 재포장하지 않는다. 첫 사람 확인이 승인한 동일 상품/필드 적용 범위 안에서 discovery→같은 digest apply를 수행하며 추가 사람 승인을 반복하지 않는다. dry-run도 immutable Data Access audit append를 사용하므로 business source 쓰기0과 audit create는 구분한다.
- 후속 성능 범위: 새 ONE image의 실제 raw bytes는 최초1회 받아 승인 hash/MIME 대조 후 frozen 복사본만 내보낸다. 내부 recheck는 DB/검수/철회·연결 검사, 감사 후 최종 revalidate는 DB와 fresh ordered source 집합을 검사한다. 같은 ID의 새 bytes를 뒤늦게 조회해 응답을 교체하지 않는다. source 호출은 image detail2/bytes1, manifest detail2/bytes0으로 줄였다(위 PR461의 detail3/bytes2는 당시 구현 이력). 기존 Drive·일반 소비자 동작과 실패 시 차단은 보존한다. 관련 CLI18/등록·reader56 테스트 PASS 및 build/architecture/access 검사 PASS; 실제51장 원본 preview는 같은 B3Q owner가 준비 중이라는00 인계이며 실 latency·manifest12초/상세25초 budget·전체 앨범·채널/60초는 root 후속이다. 실제 등록/배포0, 실행 writer 권한·private backup 보호 및 실제 사람 확인은 남음.
- ID 재발급 실측 후 content 기준 보완: PR462 final head `69d204b5b0f8dd372fb638864fd0ce2039b7a38b`, Core38136145994/Canon38136144939 SUCCESS·12/21 blocker0 후 merge `5d34ff0b5a9b7e0917eb06fb7dc6da5b26a9699c`(20:38:13 KST). 동일 B3Q 원본 owner의 20:39:53 KST 재조회에서 차량/count51은 같고 이전 ID 겹침0, 대표 사진 raw SHA는 같았다. 모든 사진 내용 동일이나 비대표 순서 안정성까지 증명하지 않는다. 00 배정 후 새 명시 `CONTENT_ORDINAL/1` 검수만 차량 binding·source/serving ordinal·실제 representative·MIME·원본 SHA로 집합을 결속하고 재발급 ID는 조회 handle 및 capture 근거로만 보존한다. 이 기준의 patch는 provider와 photo_original_refs 2필드이며 기존 iancar_one_photo_ids는 보존한다. 기존 ID 기준/3필드 기록은 분리 지원하고 unknown/mixed 기준은 차단한다. manifest는 현재 count/대표/순서만 확인하며 전체 원본 내용 검증 성공으로 확대하지 않는다. 각 image는 현재 handle의 raw hash/MIME가 승인값과 일치할 때 frozen bytes를 전달하고, apply는 전체 raw를 재확인한 뒤 기존 writer를 사용한다. 관련 등록71/CLI21/gateway110 총202 PASS, build/architecture/access PASS(20:50–20:51 KST); 이 보완의 운영 등록/배포0. 실제51장 재검증·사람 확인은 동일 source owner와 root가 이어간다.
- 승인 사진 등록 writer 보완: 기존4개 실제capture JSON에 당시opaqueID 배열이저장되지않아CAPTURED_ID_ARRAY_NOT_RETAINED가확정됐다는10/root/00 영수증을접수했다. 콘텐츠권위는captured ID preimage가아닌승인SHA/MIME·ordinal·대표·차량binding이며digest는당시provenance로보존한다. CONTENT_ORDINAL/1만두arrays 모두absent를허용하고 한쪽만없음/legacy IDbasis 누락은거부한다. arrays가있으면기존preimage대조유지,없으면원래64hex digest·완전ordinal permutation/대표우선순서·사람확인·내용집합digest를검사하며현재ID를과거배열로위조하지않는다. 기존2필드patch/CAS/typedbackup/되읽기·apply전체raw검증을유지한다. 등록83/CLI23 합106 PASS+gateway110 PASS, build/architecture/access PASS. runtime reader조건/배포변경0,실제source조회·사업등록0. 12/21 exact검토·CI 후새writerpin을기존ce96 단일owner에인계하고00 GO에서만적용한다. 대기중필드조회시각/B3Qtask표현정밀화2hunk는실제등록receipt와함께갱신한다.
- next_start_here: 12 단건 predicate와 10 단일 ONE 원본 preview를 기존 정상 owner 환경에서 확보한다. 실제 검수 범위와 등록/복구 plan을 완성해 사람의 최종 확인을 받은 뒤 지정 단일 writer만 적용·새 되읽기를 수행하고 root가 실앨범·채널·60초 및 cutover 증거를 결속한다. [Issue24 기존 최종 인계](https://github.com/freepass-creator/freepass-data/issues/24#issuecomment-6107735471)는 과거 packet 상태이며 이번 준비를 실제 운영 완료로 소급하지 않는다.


### 2026-10-11 PR437 main 통합 / 공개 부분 호환과 사전 승인 gate

- 대상: 기존 PR437 head `f1d4f892d5418fd679b6276117496676fb8fdb7f` + 확인한 main `f5e931889749ec869ae4b996725cc22aa8bf5784`; 격리 작업공간 `C:/Users/dudgu/.codex/worktrees/pr437-integration/freepass-data`. 최종 merge commit은 이 기록을 포함하는 Git commit으로 식별한다. 공유 checkout의 다른 작업 NEXT 변경은 보존했다.
- 변경: main 승인 사진 reader 두 번째 인자와 sourceScope/current-source 계약 보존, public readCollections 세 번째 인자, 한글 공개 ID·복수 alias/token fail-closed·보증금 KNOWN/ZERO/UNKNOWN/NOT_APPLICABLE·사진 배열 보존. public 서비스/entrypoint/SA 식별 또는 익명 grant 요청은 인증/이미지/배포 전 정확 target와 plan digest 검증, 배포는 private 후 별도 승인 grant. 기존 private consumer 기본 경로 보존.
- 검증: 최종 전체 Vitest 147 suites / 2154 PASS / 16 skipped; arch/access/sheets/build/read smoke/shadow/delivery-owner/dashboard PASS. standards 실행 exit0이나 의미 상태 PARTIAL 유지. 21 읽기 독립 검토에서 gate·alias 보완 확인, 운영 완료 판정 없음. plan JSON digest `ab7bd174b15ddfb8426614d3db447e0164f6d894dea212f13ab15456e676092f`.
- 원격 CI 후속: head `275529ce0fa057be58b3ed3193340f2f88d77286` Canon PASS/Core FAIL(기존 lease expiry 시험의 만료1ms 전+실제 경과시간 경계). 해당 시험만 performance clock 고정/restore로 결정적으로 만들었으며 projection-integrity54 PASS. 운영 코드/승인 gate 변경0; 후속 exact head CI를 다시 확인한다.
- HOLD: 공개 text 숫자/원/% 필터, type/status 변환, policy coverage 및 실제 전체 DTO 동등성; rate limit/current whitelabel registry/photo bytes; 원천 최신성/전건성/Data-to-ERP 운영 인과; 원래 task owner 미확인(원격 다중 writer 감시). 기존 head CI는 새 후보 CI가 아니다. A 공개 runtime 후보와 B 별도 count-only 관측을 분리하며 COLLECTED 공개/HOLD 해제/canonical cutover 포함0.
- 00 별도 안전 관측 B(12:50 KST): read 전후 head 동일 `run_61934839374a9d0d4f7d9b3164bc8487b587b680`, source `shared-sheet:fa91e570d9bb9b3b0667451e`, observed `2026-10-10T22:00:12.027Z`, RAW/candidate175/175, digest `76a64c4160c8f0b2735436db194df4e4db30fb618545824bdf1ea8e38f416fd6`. PT-0001 captured 상품행8/normalized supplier PT8/HOLD8/listable false/SOURCE_IDENTITY_NOT_CANONICAL, 공개·비공개 구분 UNKNOWN8. 판매상태 출고협의4/출고불가4는 별도 predicate 축이며 실물수·공급사 전건수·public 수가 아니다. RP007 관측0, namespace 대응 미확정. freshness350분/TTL30초 초과 HOLD, coverage PARTIAL 및 미관측 연카·스위치·플랜에스에이.
- 00 별도 기존 bridge 관측 A: Cloud Run compat200 `03:41:52.878915Z`/`03:43:17.905518Z`, revision `00024-w6g`; 중앙 erp-com READ_CONSUMER_CATALOG_COMPAT SUCCEEDED `03:41:56.461Z` req-24/`03:43:21.584Z` req-2c, 각각1776/metaDigest 존재. 기존 인증 bridge 운영은 확인했지만 correlation 부재로 특정 public GET 인과/mode/ACTIVE는 HOLD. 새 공개 runtime 배포 증거가 아니다.
- next_start_here: 최종 commit/PR437 새 head와 CI 영수증을 GitHub에서 다시 확인한다. 운영 ready HOLD; IAM/배포/consumer 등록/DB·시트 쓰기/원천 실행/main merge0. 원격 head가 기존 f1d4에서 달라지면 push 중단·취합하고 force push하지 않는다.

## 2026-10-10 신뢰도 점검표 읽기 전용 산출: `src/application/trust-scorecard.ts`·`src/jobs/audit-trust-scorecard.ts`·`docs/TRUST-SCORECARD.md` 추가, 기존 parity/deposit/fee/photo/status/source head 재사용, 검증은 종료 보고 기준, next_start_here: 운영 실행은 네트워크 가능 환경에서 `TRUST_SCORECARD_OUT_DIR` 저장소 밖 절대경로로 수동 실행.


## 2026-10-10 공개 상품 응답 설계

- `docs/PUBLIC-PRODUCT-FEED-DESIGN.md` 작성: ERP4 `/api/catalog/feed`·`/api/catalog/quote`를 FreePass Data 공개 route로 대체하는 v1 계약, allowlist, 보증금 재사용, 증명 계획, 10-14 ERP4 응답 종료 제안. 코드 변경·커밋·push 없음.
## 2026-10-10 Vehicle UID 10-12 발급 함수/Resolver 단위 테스트

- 목적: `docs/VEHICLE-UID.md`의 판정 알고리즘·충돌 처리표·이전 단계표·호환 순서를 코드로 내리되, 운영 쓰기와 소비처 cutover 없이 10-12 범위(새 UID 발급 함수 + resolver 단위 테스트)만 처리한다.
- 변경: `VehicleAsset.externalIds?: VehicleExternalId[]` 옵션 필드와 `src/domain/vehicle-uid.ts` 순수 모듈을 추가했다. 옛 shared-sheet 신규 asset 발급은 `issueVehicleAssetId` 기본 전략 `LEGACY_PLATE_HASH` 뒤에 보존했고, ULID 전략은 아직 기본 경로가 아니다.
- 검증: `tests/vehicle-uid.test.ts`는 ULID 형식/정렬/단조 증가/결정적 주입, VIN/공급사/번호 resolver 충돌표, `addExternalId` 이력, 입력 불변, 기존 24hex hash ID 구분을 확인한다. 전체 검증 결과는 이 작업 종료 보고를 따른다.
- 재사용: 기존 `VehicleAsset`/source binding 구조를 확장했다. 기존 plate hash 발급은 160개 호환을 위해 보존하되 번호 없는 신차·번호 변경을 표현하지 못해 새 순수 모듈 생성은 `CREATE_NEW_JUSTIFIED`.
- next_start_here: 10-13은 실제 products/assets에 `vehicle_uid`·`externalIds`를 붙이는 마이그레이션 계획/digest/readback으로 넘어가며, 10-14 소비처 readback 전에는 옛 hash 발급 삭제 금지.


## 2026-10-10 보증금 양수 원문금액 우선: 양수 가격행+계산 규칙 메모는 `SOURCE_AMOUNT` KNOWN으로 판정하고 규칙값 불일치만 `depositRuleDifference`로 노출했다; 검증 `vitest deposit/kakao/mapper/consumer 293 PASS`, `build`, `check:arch`, `check:standards(PARTIAL 유지)`, `check:data-access-boundary` PASS; 남음 운영 배포·live readback 없음.

## 2026-10-10 Admin contract-fee-links HTTP read endpoint

- HTTP update: `POST /v1/consumers/freepass-admin-catalog/contract-fee-links` added with `contract-fee-link-read`, request/response schema, Admin-only auth/capability/audit, max 500 items, duplicate key 400, invalid shape 400, per-item lookup failure.
- Verification update: `npm.cmd exec vitest -- run tests/consumer-gateway.test.ts tests/contract-fee-link.test.ts` PASS(43), `npm.cmd run build` PASS, `npm.cmd run check:arch` PASS, `npm.cmd run check:standards` PASS(exit 0, profile PARTIAL), `npm.cmd run check:data-access-boundary` PASS.

## 2026-10-10 차량 UID 설계서 추가: `docs/VEHICLE-UID.md`에 기존 asset UID 승격, 신규 ULID, `externalIds[]`, 이전 단계와 HOLD 질문을 문서화했다.

## 2026-10-10 보증금 ZERO 근거 축소 / deposit_free 확인 기록

- 목적: 대표 확정 규칙에 맞춰 보증금 상태를 `KNOWN / ZERO / UNKNOWN / NOT_APPLICABLE` 하나로 두고, ZERO는 공급사 원문 `deposit_note === '무보증'` 또는 `deposit_free_confirmation.source`와 ISO `at`이 있는 확인 답변으로만 좁혔다.
- 변경: `assessDepositEvidence` 입력에 `depositFreeConfirmation`을 추가하고, `deposit_free` true/`예` 단독은 근거 없는 0으로 보아 UNKNOWN 처리한다. 카카오 참조, ERP5 매핑, ERP5 compat reader, legacy/shared normalizer, 보증금 감사는 `depositEvidenceInputFromProduct` 공통 어댑터로 `product.deposit_free_confirmation`을 전달한다.
- 검증: 관련 vitest에서 원문 `무보증` ZERO, flag 단독 UNKNOWN, 유효 확인 기록 ZERO, source 공백/at 형식 오류 UNKNOWN, `0원`·빈칸·자리표시자 0 UNKNOWN, compat/안내/매핑 경로 동치 케이스를 추가했다.
- 남음: 커밋·push 없음. 운영 배포/소비처 live readback 없음.
- next_start_here: `npm.cmd run build`, `npm.cmd run check:arch`, `npm.cmd run check:standards`, `npm.cmd run check:data-access-boundary`, 관련 vitest 결과를 기준으로 이어간다.

## 2026-10-10 정산 줄 계약→가격행→내부 수수료 읽기 전용 조회

- 목적: 계약 기록 한 줄에서 차량번호·공급사·개월·월대여료·보증금으로 Catalog의 차량→상품→오퍼→가격행→내부 수수료를 한 번에 좁히는 읽기 전용 경로를 추가했다.
- 변경: `src/application/contract-fee-link.ts` 순수 함수와 `readContractFeeLink` 어댑터를 추가하고, `toInternalFeeLookup`에 `DUPLICATE_PRICE_TERM_KEY` 및 `TERM_MONTHS_MISMATCH` 보류 판정을 추가했다. 새 저장·새 API·쓰기 호출은 없다.
- 검증: `npm.cmd exec vitest -- run tests/internal-fee-lookup-contract.test.ts tests/contract-fee-link.test.ts` PASS(26). `npm.cmd run build` PASS. 남은 전체 check 계열은 이 작업 종료 보고의 검증 목록을 따른다.
- 재사용: 기존 `toInternalFeeLookup`, `CatalogStore.listVehicleAssets/listProducts/listOffers`, `Offer.priceTerms/internalEconomicsTerms`를 재사용했다. 기존 후보 `catalog-trace.ts`는 추적 화면용이라 정산 줄 조건 매칭을 대체하지 못해 새 파일 생성으로 정당화했다.
- next_start_here: 후속 PR에서 접수 줄에 `offerRevision`·`termKey`를 저장하고, 과거 `offerRevision`은 `catalog_entity_revisions`에서 복원해 당시 가격행을 읽는 스냅샷 조회를 붙인다.

## 2026-10-10 ERP5 compat 보증금 규칙 단일화

- 원인: `assessDepositEvidence`가 손오공 RP012 구독 원문 `price.*.deposit=0`을 자리표시자로 보고 UNKNOWN 처리하는 것은 맞지만, `deposit_note` 규칙(월 대여료 × 약정연수 최대 3개월 등)을 호환 응답에서 다시 계산하는 단계가 없었다.
- 변경: 보증금 규칙 해석과 ERP5 가격키 months 파싱을 `src/domain/deposit-evidence.ts` 순수 함수로 단일화하고, 카카오 참조·ERP5 매핑·ERP5/erp-com 호환 응답이 같은 함수를 쓰게 했다. 이안카와 무보증 ZERO, 양수 금액+규칙 충돌 UNKNOWN 경로는 유지한다.
- 검증: 손오공 픽업구독/오공구독 12/24/36/48/60개월, 규칙 없음/중고렌트 UNKNOWN, 카카오 참조 동치, 양수+규칙 충돌, ZERO, 이안카 불변 회귀를 추가했다. 전체 명령 검증은 이번 작업 종료 보고의 `검증` 항목을 기준으로 이어간다.
- next_start_here: 커밋·push 없이 현재 worktree diff와 검증 명령 결과를 확인한다.

## 2026-10-10 worker 테스트 훅 memory 전용화 / HOLD 재시도 지연

- 목적: Claude 검토 지적대로 `FREEPASS_DATA_WORKER_TEST_REPRICE` 시험 훅이 Firestore driver에서 실제 projection/price write를 실행하지 못하게 막고, HOLD 이벤트가 즉시 재클레임되지 않게 한다.
- 변경: `src/worker.ts`는 테스트 reprice 훅을 `FREEPASS_DATA_DRIVER=memory`에서만 허용하며, 그 외 driver는 store 생성 전 `FREEPASS_DATA_WORKER_TEST_REPRICE_REQUIRES_MEMORY_DRIVER`로 중단한다. `processOneOutboxEvent`의 first activation/source HOLD retry는 `nextAttemptAt`을 현재+30초로 둔다.
- 검증: `npm.cmd run build` PASS. `npm.cmd exec vitest -- run tests/projection-integrity.test.ts` PASS(54). `npm.cmd exec vitest -- run tests/catalog.test.ts tests/projection-integrity.test.ts` PASS(78).
- 남음: 운영 쓰기·push 없음. Firestore/운영 실행 없음.
- next_start_here: 동일 브랜치에서 이 amend commit의 diff와 위 세 검증 명령을 기준으로 이어간다.

## 2026-10-10 정산 안정 ID 연결 읽기 전용 감사 P0-2

- 목적: `settlement_rows`의 `contractNo`/`contractId`/`contractCode`/`intakeRequestId`/`sourceProductId`를 기존 `contract`/`products`와 읽기 전용으로 대조하는 감사 경로를 추가한다. 차량번호 후보는 확정이 아니며 번호를 만들어 채우지 않는다.
- 변경: `src/application/settlement-id-link-audit.ts`, `src/infra/settlement-id-link-firestore-reader.ts`, `src/jobs/audit-settlement-id-links.ts`, `tests/settlement-id-link-audit.test.ts`, `docs/SETTLEMENT-COMPLETION-P0.md`, `audit:settlement-id-links`.
- 검증: 가상 번호 데이터 테스트를 추가했다. 현재 checkout에는 `node_modules`가 없어 `npm.cmd run build`는 `tsc` 없음, `npm.cmd run check:standards`는 `ajv` 없음 환경 오류로 중단된다. 네트워크 금지라 설치하지 않았다.
- next_start_here: 실제 감사 실행은 `SETTLEMENT_ID_LINK_AUDIT_OUT`을 체크아웃 밖 비공개 절대경로로 지정한 뒤 수행한다. stdout에는 개수/digest만 남기고, 행별 보고서에는 차량번호·고객명을 넣지 않는다.


## 2026-10-06 F04 입력 화면 / 수수료 원천 수집 갱신

- 접수는 기존 열 순서·셀값을 보존하고 기본정보/계약/진행/청구·지급 헤더를 구분했다. 취소행 전체 연분홍+가운데줄, 금액 천단위 표시, 산출근거·비고 줄바꿈, 상세/증빙 보조열 숨김, 고정열 해제. 기존 경고조건 보존. 원본 전체 Drive backup 및 native metadata 재조회 PASS. 취소행은 표시하고 정산 대상에서는 기존 규칙대로 제외한다.
- 채팅 수수료 수집은 기존 ai-ops 공급사확인사실 장부에 USER_DECISION 출처로2개 사실을 추가하고, 기존 Data SETTLEMENT source intake로 F04 수수료표191행 원문과 대표확정2건을 수집했다. RAW 내용 전체 재조회 PASS, 기존 기록 삭제0. 개별 추가 수수료는 계약범위로 제한하며 기존 공급사 일반요율을 덮지 않았다. 수집 완료를 소비 계산기의 자동 최신화 완료로 확대하지 않는다. private 접수복구 실행영수증의 feeCollectionUpdate/intakePresentation에서 run/backup을 확인한다.

## 2026-10-06 F04 산출근거 / 사람 입력 보존

- 목적: 접수 기반 정산과 사람 입력 보존 기준을 Data 기존 규격에 고정한다. revision e49dfb9afa6d8203ed3bf388525179f122aed007 기반.
- 변경/검증: F04 접수 BT 산출근거 입력열 추가, 보호 예외와 헤더·확정 건 근거 재조회 PASS. 기존 사람 원문 수정 없음. 기존 Business Data Connection Map 및 AGENTS에 자동 삭제·덮어쓰기 금지를 명시했다. 고객·차번·개별 금액은 공개 저장소에 넣지 않는다.
- 운영 재확인: 기존 ADC와 중앙 target/AdminWorkflowStore 경로로 실제 Data 읽기·쓰기가 가능했다. 대표 지정 차량의 모델/렌탈료/보증금/추가금액을 전후 감사·digest expectation·재조회로 적용했다. 접수 원문에만 있던 신규4건은 검증보류로 복구했다. 실조회 9월35개 계약키의 Data 누락0/중복0, 취소 제외34건. private 실행영수증에 전체 원문·정정안·재조회를 보존한다.
- 변경/검증: 기존 정산 조회 계약에 calculationBasis nullable 원문 필드를 추가하고 Admin F04 reader가 BT 산출근거를 담는다. Data build PASS/정산조회4 PASS. AI-OPS 실행기는 사람 확인·정정 원문을 금액 변경·행 제외로 지우지 않고 충돌 시 중단한다(29 PASS).
- 남음: 기존26건의 청구월·금액·취소 불일치 정정안은 사람 입력 출처 불명으로 승인대기이며 원문 유지. Data API/reader와 AI-OPS 보호 코드는 PR상태이며 운영 배포/전체 기술적 접근 통제 완료가 아니다. BT34행 산출근거 미입력도 원본 확인 전 임의 채우지 않는다.
- next_start_here: private 접수복구 실행영수증의 dataCanonReview35 전후 대조표와 사용자 이번 정정 승인을 확인한다. 승인 후 최신 접수와 Data를 다시 읽고 백업·digest expectation·감사 이력·재조회로 실행한다. 사람이 입력한 계약정보/메모/산출근거는 자동변경하지 않는다.


## 2026-10-05 공통 시트 빈 칸 채우기 읽기 어댑터

- 목적: 기존 빈 칸 채우기 계획기의 입력 JSON을 공통 시트 + FreePass Data products/policy에서 읽기 전용으로 만든다. 시트·Firestore 쓰기 0, 커밋·push 없음.
- 대상 revision: `work/freepass-data/sheet-blank-fill-adapter-20261005` `106d565c788e8ef39cf8b136951eb8e55f069913` 기반.
- 변경: `src/application/sheet-blank-fill-input.ts`, `src/jobs/export-sheet-blank-fill-input.ts`, reader FORMULA 옵션, `export:sheet-blank-fill-input`, 가상 데이터 테스트 8개, `docs/SHEET-BLANK-FILL.md`.
- 검증: `npm.cmd run build` PASS, `npx.cmd vitest run tests/sheet-blank-fill-input.test.ts` PASS. 네트워크 금지로 실제 Sheets/Firestore 읽기와 push는 실행하지 않음(BLOCKED_NETWORK).
- next_start_here: 비공개 환경에서 export → plan → 줄확인 지원 시트고치기(ai-ops#62 이상)로 dry-run, 처음 2주는 사람이 `report.json`/줄확인을 확인. products 확정 기준은 `확정 === true` 그리고 `검수상태 === "확정"` 둘 다(하나라도 아니면 confirmed false).

## 2026-10-05 Iancar policy sync transaction hardening

- RP031 policy sync intentionally refuses missing policy documents: `RP031_S01`~`RP031_S04` must already exist, and the sync updates those documents instead of recreating the old `set(merge)` implicit-create path.

## 2026-10-04 Vehicle Master 직접 정본 전환

- 대표 결정: 차종마스터는 FreePass Data 안에서 직접 관리한다. 새 수집·정규화 경로는 F03을 읽거나 갱신하지 않는다.
- 신규 경로: `freepass-vehicle-reference/v1` → immutable RAW archive → `VEHICLE_REFERENCE_MODEL` normalized evidence → 기존 Vehicle Master canonical 승격 규칙.
- 내부 명칭은 `vehicle-reference` / `FreePass Vehicle Reference`로 통일하고 외부 사업자명은 브랜치·폴더·job·스키마 명칭에 넣지 않는다.
- 외부 원천 식별은 감사에 필요한 최소 정보만 opaque reference digest로 보존한다. 실제 원천의 이용권한·라이선스 확인 전 공개 웹사이트 전수 복제는 하지 않는다.
- 실행: **막힘(2026-10-04)** — `npm run ingest:vehicle-reference` 는 어떤 환경 변수로도 쓰지 않고 `VEHICLE_REFERENCE_IMPORT_BLOCKED` 로 끝난다(아래 «차종 레퍼런스 적재 실행기 막음»). 이 경로로 적재하지 않는다.
- next_start_here: 레퍼런스 데이터셋을 기존 차종 마스터 적재 경로(시험 실행 → 계획 digest 승인 → 쓰기 주인 검사·access.write → 되읽기)의 한 원천으로 합친 뒤에만 전량 적재·승격을 이어간다.


## 2026-10-04 F03 차종마스터 운영 규칙 고정

- 목적: 10-03~04 대표 결정(엔카 기준 4단계, 기아만 개발명, 제조사 엔카 표기, 별칭 탭, 불변 ID, 신규 행 추가 절차, 직접 쓰기 금지 예외)을 휘발되지 않게 정본 문서에 고정한다.
- 정본: `docs/ERP-COM-GOOGLE-SHEETS-SSOT.md` F03 절 「F03 차종마스터 운영 규칙」.
- F03 현재(되읽기): 1,678행, 제조사 17(엔카 표기), 세부모델 263, 원자ID 1,678/1,678·중복 0, `별칭` 탭 52행(조건 27, 확인 필요 1).
- 남음: 「확인 필요」 — 벤츠 「200」(확인 동선 C1004-0a2f64f8), 봉고 세부모델, 셀토스 2세대 개발명, 더 뉴 아반떼 CN8.
- next_start_here: F03에 없는 차가 공급사·공동 시트에 나오면 위 절의 「신규 행 추가 절차」대로.

## 2026-10-03 F03 엔카 정합 1회 정정 / 제조사 별칭

- 목적: 대표 오더 「차종 마스터를 엔카와 똑같이(제조사→모델→세부모델→세부트림, 기아만 개발명)」. 범위는 우리 취급 차종 + 공급사·공동 시트에 새 차가 나오면 그 차만 엔카 공개 화면으로 확인해 추가(엔카 API는 robots 전체 Disallow라 통째 수집 안 함).
- F03 반영(되읽기 확인, 의도 밖 칸 변경 0): 1,668→1,676행, 제조사 16→17·모델 114→118·세부모델 256→261. 상세와 기록 위치는 `docs/ERP-COM-GOOGLE-SHEETS-SSOT.md` F03 절.
- 이 PR: `canonicalVehicleMakerName`(옛 F03 제조사 이름 → 엔카 표기 별칭)을 차종 이름 대조(`vehicle-master-reference-parity`) 키에 적용. F03 제조사 이름을 엔카 표기로 바꿔도 옛 이름의 마스터·상품이 대조 범위 밖으로 빠지지 않는다. `포터 Ⅱ`는 기존 NFKC 정규화로 `포터 II`와 같다.
- 남음: 이 PR 머지 뒤 F03 제조사 이름 변경(공동 시트 드롭다운은 급한 작업 세션과 같은 날). 벤츠 「200」(공동 시트 원문으로 차종 특정 불가)·봉고(F03 생산기간 보류로 엔카 화물 세부모델 특정 불가)는 공급사·사람 확인. 셀토스 2세대 기아 개발명은 공식 보도자료에 없어 F03에 「개발명 확인 필요」 표시.

## 2026-10-03 고도화 전 정리 — 묶음 PR 안내

- 아래 네 항목(PR1a·PR1b·②·④)은 모두 이 문서와 일부 같은 소스 경로를 고쳐 따로 올리면 경로 경합으로 막히므로 main `7dbee2f` 위 한 PR(`claude/data-cleanup-bundle`)로 묶었다. 각 항목의 "대상 revision"은 처음 작업한 기준이며, 묶을 때 main의 새 아이카·아이언 어댑터(`supplier-source-capture.ts`)와 import 충돌만 해소했다. 묶은 뒤 `npm run check` PASS.
- F01 공급사 기준 개편 설계(`claude/f01-supplier-layout`)는 대표가 구성을 다시 정하는 중(구독사만 별도 탭, 이안카와 공동 시트 공급사는 합본 탭, 탭 이름 미정)이라 이 묶음에 넣지 않았다. F86은 공급사 공동 입력 시트이므로 Data 발행 대상이 아니다.

## 2026-10-03 고도화 전 정리 — 정책 연결·주행거리 해석(④, ERP5 매퍼 v5)

- 목적: 2026-09-30 감사에서 원인 후보로 남긴 정책 연결·주행거리 해석 한계를 매퍼/리더에서 고친다. 운영 쓰기 없음 — ERP5 매핑은 dry-run·감사 전용(HOLD)이며, 기록된 435/208/116/1,421은 오류 대수로 확정하지 않는다.
- 대상 revision: main `e49dfb9`(독립 브랜치 `claude/policy-link-mileage`).
- 변경(Codex 설계 상의 반영):
  - 정책 문서 디코드가 최상위 `updated_at` timestamp를 상품과 같은 metadata 문자열로 무손실 허용한다(`POLICY_METADATA_TIMESTAMP_FIELDS`). 허용 목록 밖(`created_at` 등 — 증거 없음, HOLD)이나 중첩 map 안 timestamp는 기존처럼 문서 skip·사유 집계.
  - `annual_mileage` 문자열 해석 `parseAnnualMileageText`: `30000`·`30,000km`·`연 30,000km`·`연간 3만km`·`3만키로` 허용(만 단위는 km 계열 단위 필수, 앞자리 0 불가), `3만`·`월`·`무제한`·범위/복수·0/음수·소수·`원`/`회` 등 기타는 미해석으로 남기고 사유를 `uninterpretedAnnualMileageReasons`에, 해석 건수를 `factsWithAnnualMileageParsedFromText`에 센다. B-2(가격 키에 주행거리가 없을 때의 의미)와는 별개 결정이다.
  - 정책 선택을 `selectErp5Policy` 하나로 모아 연결 판정과 주행거리 해석(`resolveErp5Mileage`)이 같이 쓴다. 같은 code 안에서 자기 회사 정책이 먼저이고, 회사 미기재 정책은 자기 회사 정책이 없을 때만 후보다(문서 순서와 무관). 같은 code가 모두 다른 회사면 `POLICY_LINK_COMPANY_MISMATCH`, 후보가 둘 이상이면 신설 `POLICY_LINK_AMBIGUOUS`이며 이때 정책 주행거리를 고르지 않는다(이전에는 첫 문서를 썼다).
  - `ERP5_PRODUCT_MAPPER_VERSION` `erp5-product-mapping/4` → `/5`(issue code 표면 변경).
- 의도된 기대값 변화: `updated_at`만 있는 정책은 이제 fact가 되고(skip 0), `연 30,000km`는 30000으로 읽힌다. 다음 감사 실행에서 `POLICY_LINK_NOT_FOUND`·`MILEAGE_FROM_COMPANY_DEFAULT`·정책 skip 수가 줄 수 있으며 이는 해석기 변경 효과다 — 이전 수치와 단순 비교하지 않는다.
- 검증: ERP5 테스트 165 PASS(신규: metadata 허용·허용 밖/중첩 skip, 텍스트 해석 허용 8·거부 15종, 동일 code 다회사 자기 회사 연결, 회사 미기재보다 자기 회사 우선(순서 무관), 모호 시 정책 주행거리 미사용, 동일 회사 중복 AMBIGUOUS). 선택 우선순위를 옛 방식으로 되돌리면 테스트가 실패함을 확인 후 원복. Codex 구현 검토 지적(회사 미기재 우선순위, 단위 없는 만, 문서 ID 대체 설명) 반영, `npm run check` PASS.
- 남음: 실제 캡처로 재감사해 새 수치를 기록(읽기 전용 Actions, 별도 실행). `policy_code`가 없는 정책 문서의 문서 ID 대체(`factsUsingDocumentIdAsPolicyCode`)와 `companyId`/`provider_company_code` 이중 필드는 그대로다.
- next_start_here: 다음 ERP5 continuous audit 결과에서 `policyFactCoverage`의 새 카운터와 issue 분포를 읽고 BUSINESS-DATA-CONNECTION-MAP 감사 절을 갱신한다.

## 2026-10-03 고도화 전 정리 — 차량번호 키·ERP5 재고 상태 사전 공통화(②, iancar 제외)

- 목적: 같은 차·같은 상태를 어댑터마다 다르게 판정하던 중복을 한 곳으로 모은다. 대표 결정으로 Codex worktree가 미커밋 수정 중인 iancar 파일은 이번에 건드리지 않는다.
- 대상 revision: main `e49dfb9`(PR1a/PR1b와 독립 브랜치 `claude/plate-status-dictionary`).
- 변경: `src/domain/vehicle-plate.ts` — `plateIdentityKey`(trim·공백 제거·대문자, 비문자열은 ''), `isStrictKoreanPlate`(매퍼 기존 정규식), `firestoreSafePlateKey`(시트 키 전용, `. $ # [ ] / -` 제거 — 동일 차량 판정에 쓰지 않는다). `src/domain/erp5-inventory-status.ts` — ERP5 `vehicle_status`→`status_kind`·`listable` 사전과 `resolveErp5InventoryStatus`. 사용처: `erp5-product-mapping`(사전·형식), `erp5-source-capture`(중복 차량번호), `supplier-source-capture`(sonogong/welrix identity), `sheet-publication-bridge`(사전·안전 키). bridge의 drift 계산은 기존 운영 증거와 비교 가능하도록 빈 상태=준비, 미검토 상태=불가 fallback을 `legacyExpectedStatusKindForDrift`로 명시 보존했다.
- Codex 설계 상의(read-only): 하이픈 제거를 identity에 넣으면 `12가-3456`과 `12가3456`이 합쳐지는 반례 → 안전 키와 분리. 매퍼 strict 형식과 consumer 렌트번호 판정(공백 허용, `consumer-output-contract.ts:43-47`)은 정책이 달라 렌트번호 판정은 그대로 둔다. Canonical `VehicleAssetStatus`에 `UNAVAILABLE`/`WITHDRAWN` 추가는 공개 스키마 3종(`catalog-v1`·`erp-public-view-v1`·`admin-catalog-view-v1`)과 `read-pilot` 허용 목록을 바꾸는 계약 변경이라 HOLD — 내부 우선 도입은 source/display 전용 필드로 두고 projection에서 기존 enum으로 매핑하는 길만 열어 둔다.
- 의도된 동작 변경 1건: ERP5 원문 감사의 중복 차량번호 수는 이제 대문자를 같게 본다(`ab12`·`AB12`가 중복 1). 유효 한글 차량번호에는 영향이 없고 영문이 섞인 비정상 번호에서만 수치가 달라질 수 있다(Codex 구현 검토 지적, identity 설계상 수용).
- 검증: 신규 테스트(사전 전체 값·미검토/상속 키, identity·strict·안전 키, bridge drift fallback 불변)와 기존 ERP5·bridge·sheet 테스트 PASS, `npm run check` PASS. 운영 변경 없음.
- 남음: iancar 쪽 plate 정규화 5곳과 하드코딩 상태(`iancar-one-api.ts:373·432·488-490·518·545·681`, `iancar-direct-source.ts:15·168`, `iancar-policy-sync-firestore.ts:10`, `iancar-publication-withdrawal-firestore.ts:151·222`)는 Codex worktree 정리 후 같은 모듈로 옮긴다. Kakao `점검중→MAINTENANCE` 등 소비처 상태 매핑은 별도.
- next_start_here: iancar 이관은 `commission-audience`·`period-economics-main` 미커밋 변경이 main에 들어간 뒤 시작한다.

## 2026-10-03 고도화 전 정리 — Admin workflow 교체쓰기 필드 보존(PR1b)

- 목적: PR1a에서 HOLD로 남긴 Data gateway `admin-workflow/commit`의 merge 없는 `set`(문서 전체 교체)이 저장된 계약·정산·전자서명 필드를 지우지 못하게 한다.
- 대상 revision: PR1a 브랜치 `claude/data-preservation-guard-pr1a` `c76fc73` 위(main `e49dfb9` 기준).
- 설계 근거: freepass-admin origin/main의 Data gateway shim(`src/adapters/freepass-data/admin-workflow-firestore.ts:143-146`)이 `docRef.set`을 gateway set으로 보내며, 런타임 merge:false set은 5곳 — `esign-repository.ts:257`(revoked)·`:304`(cancel repair)·`:362`(contract_cancelled)·`:442`(approved, `clean()`으로 undefined 제거) 결정적 ID 이벤트와 `settlement-repository.ts:454`(청구서 재발행, `{...existing, …, history}`). 같은 명령 안에서 교체 set과 같은 문서의 다른 mutation이 함께 오는 흐름은 Codex 대조에서 없었다. 그래서 교체 차단이나 "부재 기대 필수"는 청구서 재발행을 깨므로 채택하지 않았다. Codex 설계 상의(read-only)로 최소안을 확정했다.
- 변경: 교체 set 대상 문서를 트랜잭션 쓰기 전에 모두 읽고, 문서가 있으면 저장된 최상위 필드가 새 data에 모두 있어야 한다(값 변경 허용, 필드 제거 거부 → `ADMIN_WORKFLOW_REPLACEMENT_DROPS_FIELDS` 409, `resource`·`droppedFields` 포함, 명령 전체 미기록). 교체 set은 같은 명령에서 그 문서의 유일한 mutation이어야 한다(`INVALID_ADMIN_WORKFLOW_REPLACEMENT_NOT_EXCLUSIVE` 400). receipt 스키마는 바꾸지 않았다.
- 검증: 단위·gateway 테스트 7건 — 청구서 재발행 spread+history 통과, 이벤트 재실행·신규 문서 통과, JSON 전송에서 `undefined`로 빠진 필드 거부, 비배타 교체 400, 409 응답 형태. 거부 분기를 제거하면 테스트가 실패하는 것을 확인 후 원복. `npm run check` PASS. 운영 배포·쓰기 없음.
- 운영 영향(HOLD, 배포 승인 필요): Admin runtime write는 `FREEPASS_DATA_ADMIN_WORKFLOW_WRITE=on` 경로라 배포 즉시 적용된다. 기존 이벤트·청구서에 구버전/수동 추가 최상위 필드가 있거나 Admin이 값을 `undefined`로 보내면 재실행·재발행이 409가 된다 — 배포 전 Admin 담당과 대조한다.
- 남음: 중첩 map 키 제거(`detail`·`snapshot` 통째 교체)와 `update`로 map 통째 교체는 검사하지 않는다(HOLD). 교체 전 값의 보존(revision)은 별도 설계다.
- next_start_here: PR1c(iancar restore `FieldValue.delete` 축소)는 Codex `period-economics-main` worktree 정리 후, 그다음 상태 사전·plate key 통일.

## 2026-10-03 고도화 전 정리 — 삭제 금지 원칙 정적 검사(PR1a)

- 목적/결정: 대표 지시 "원본은 보존하고 삭제하지 않는다. 출고불가 같은 상태 전환으로 처리한다"를 코드로 강제한다. Claude 3갈래 읽기 전용 감사(어댑터·삭제 경로·꼬인 데이터) 후 Codex(`gpt-5.5`, read-only) 2회 상의로 순서를 합의했다: ① 쓰기 보존 guard(PR1a 정적 검사+autoplus retire, PR1b admin-workflow 교체쓰기 정책, PR1c iancar restore field delete 축소) → ② 상태 사전·plate key 통일(`UNAVAILABLE`/`WITHDRAWN`) → ③ RP031 sourceId 단일화 → 소비처 발행 경로·ACTIVE release → 공급사 어댑터 순차 확장. 2026-10-03 대표 결정: F86은 이제 공급사 공통 입력 시트이므로 Data가 발행 대상으로 쓰지 않는다. 시트 관리 틀을 바꾸는 중이라(공급사 입력 PR #281→#282→#283) 시트 쪽 발행 설계는 그 틀이 확정된 뒤 다시 잡는다.
- 대상 revision: main `e49dfb9afa6d8203ed3bf388525179f122aed007`.
- 변경: `scripts/check-data-access-boundary.mjs`가 `src/`의 `FieldValue.delete()`와 firebase-admin 파일의 merge 없는 `set()`을 호출 단위 allowlist로 막는다. set은 `receiver.set(대상 문서)`, field delete는 해당 줄이 식별자이며 미등록·대상 변경·사라진 항목은 실패한다. `tx/batch.set(ref, …)`과 `db.collection(…).doc(…).set(…)` 직접 쓰기를 모두 본다. 주석·문자열과 휴리스틱으로 판정한 정규식 리터럴은 무시하고, `{ merge: true }`는 마지막 인자일 때만 인정하며, `FieldValue`를 `.메서드` 외 형태(별칭 import, 변수 대입, 구조분해)나 `deleteField`로 쓰면 실패한다. autoplus 정책 보정은 run `2026-09-29T04-44-30-502Z-42019aec-...` 적용 완료로 retire — npm job 입구에서 runtime 생성(Firebase 대상 해석·gateway STARTED audit) 전에, 직접 호출 시에도 Firebase 접근 전에 `AUTOPLUS_POLICY_REPAIR_RETIRED`로 거부한다.
- 검증: `npm run check` PASS. 반례 11종(같은 파일 내 대상 바꿔치기, 주석·문자열 언급, 데이터 객체 안 `merge:true`, 정상 merge 옵션, 별칭 import, 변수 대입 별칭, 비 Firestore 파일의 field delete, 직접 DocumentReference set과 그 merge, `return /["]/` 뒤 set, 따옴표 포함 정규식 뒤 set)을 주입해 기대 판정 확인 후 원복. Codex 구현 검토 2회의 수정 지적(job 입구 순서, 파일별 개수 우회, firestore-store 사유 과신, 직접 ref set 미탐, 대입 별칭, 키워드 뒤 정규식)을 반영했다. 운영 DB·시트·배포·IAM 변경 없음.
- 합의된 판정(Claude·Codex): 공급사 어댑터는 등록 4 / `SupplierSourceAdapter` 규격 구현 2(sonogong·welrix); `data-owned-refresh` hourly는 frozen ERP4 엔진 래퍼이며 Data-native 어댑터 스케줄은 0, execute 성공 run 증거는 미확인; iancar publication은 hosted/production에서 GCS 백업 강제. 정책 435/208/116, 주행거리 1,421, 정산 472 미연결은 오류 대수로 확정하지 않는다.
- 남음: PR1b — admin-workflow merge=false set은 원문 before-image 복제 대신 digest·exists·updateTime receipt와 "exists=false 기대 또는 명시적 교체 권한" 조건(`esign_private` 개인정보 이중 보존 금지, 새 컬렉션은 운영 승인). freepass-admin 런타임은 merge:true만 확인됨. PR1c — iancar restore `FieldValue.delete`는 Codex `period-economics-main` worktree가 같은 파일을 미커밋 수정 중이라 대기. `firestore-store`의 vehicleAsset·offer·sourceBinding 교체 set은 revision/audit를 호출자가 붙일 뿐 store가 강제하지 않는다. 정적 검사는 정규식 기반이라 동적 호출(`obj['set']`)·update()로 전체 필드 덮어쓰기·Sheets clear는 잡지 않는다.
- next_start_here: PR1b 설계를 `src/domain/admin-workflow.ts`·`src/infra/admin-workflow-firestore.ts`·`contracts/admin-workflow-receipt-v2.schema.json`에서 시작하고 allowlist 항목을 하나씩 줄인다.

## 2026-10-03 공동 시트 영업자 보기 순서 정리 — 현재 정본 75칸

- 목적(대표): 대여료 앞 = 어떤 차인지 아는 최소 필수 정보, 대여료 뒤 = 부가 정보 중요한 순. 배차상태(차량상태와 같음)·사진링크·기타기간 제거, 입고일자는 차량상태 앞, 차종크기는 차종구분 앞.
- 변경: 규격 `2026-10-03-sales`(75칸, 80칸 legacy), `layoutChange`, `planLayoutChange`/CLI `--change-layout`(차량번호 사진 링크 → 오른쪽부터 삭제 → 이동 → 헤더 → 종합 수식 후 남는 칸 삭제, 셀 값 재작성 없음, 이미 같은 주소 HYPERLINK인 번호는 건너뜀). 테스트27 PASS, Codex 코드 GO(적용 순서 보장 요구 → 적용 절차 반영).
- 적용(이 세션 gws 직접): 첫 시도는 마음카 차량번호 HYPERLINK 수식에서 계획기 HOLD(쓰기0, 백업 사본 1개만 생김). 규칙 보완 후 백업 사본 → 공급사 19탭 원자 batchUpdate → 헤더 재조회 일치 → 종합. 요청 661, 차량번호 링크 107(+마음카 기존 HYPERLINK 3).
- 확인(gws 읽기 전용): `LAYOUT_VERIFIED`(75칸), 남은 52,200칸 백업과 불일치0, 사진 링크 110/110 원래 주소, 종합 206/210행·오류0·75칸.
- 다음: 차종 마스터(F03 1oMB9e…, 제조사16→모델114→세부모델256→세부트림936) 연동 드롭다운. 대표 새 규칙(10-03)에 따라 구현은 Codex에 오더하고 Claude는 확인·취합.

## 2026-10-03 공동 시트 제원 6칸 추가 — 인승·차종구분·차종크기·구동방식·배터리용량·원산지

- 목적(대표): 차량가격 뒤에 나머지 제원 칸. 값은 예전 값 복원(대표 선택).
- 변경: 규격 `2026-10-03-spec`(80칸, 74칸 legacy), `columnAdd`, 드롭다운 5칸, `planColumnAdd`/CLI `--add-columns`(새 칸만 쓰기, 중복 행·범위 밖·다른 칸 HOLD, 목록 값은 목록 문자열, 숫자/문자 서식 분리). 테스트26 PASS, Codex NO-GO 3건 반영 후 GO.
- 적용(이 세션 gws 직접): 백업 사본 `[복구용 원본] … — 2026-10-03 제원 칸 추가 전`(ID는 private evidence) → 첫 백업(10-02 양식)과 공급사 탭·차량번호 1:1 매칭 202/206(렌트존 4대는 예전 번호 중복으로 비움), 값 있는 200행 → 탭별 원자 batchUpdate 20회(요청 581).
- 확인(gws 읽기 전용): `LAYOUT_VERIFIED`(80칸), 기존 51,504칸 불일치0, 새 칸 962칸 기대값 일치, 종합 206행·오류0·80칸, 드롭다운 규격 일치.
- 남음: 렌트존 4대 제원 공급사 입력, 인승 `5인승` 1건 확인, 배차상태 목록 대표 확정 대기.

## 2026-10-03 공동 시트 칸 순서 재배치 — 배차상태·모델·세부트림

- 목적(대표): 공동 시트 칸 순서를 회사명→차량상태→배차상태→상품구분→차량번호→제조사→모델→세부모델→세부트림→(색상·등록일·입고일·사진·기타기간)→연식→주행거리→배기량→연료→대여료→차명 원문→옵션 원문→차량가격→예외사항→정책으로. F86 이관은 대표 지시로 보류(공동 시트를 대표가 더 본다).
- 변경: 규격 `2026-10-03-order`(74칸, 71칸은 legacy), `layoutReorder`(세부모델→모델·옵션→옵션 원문 이름 변경, 새 칸 3개), `planLayoutReorder`/CLI `--reorder`, `planPolicySplit`은 자기 목표 양식 기준. 테스트25 PASS, Codex 검토 GO.
- 실제 적용(이 세션이 gws로 직접): 백업 사본 `[복구용 원본] … — 2026-10-03 칸 순서 변경 전`(같은 폴더, 공유 변경 없음, ID는 private evidence). 다시 읽은 계획이 검토한 계획과 동일(610건) 확인 후, 명령줄 길이 한도 때문에 탭별 원자 batchUpdate 20회(공급사 19 → 종합). gws `auth export`로 토큰을 꺼내는 길은 쓰지 않음.
- 확인(gws 읽기 전용): 계획기 검증 `LAYOUT_VERIFIED`(74칸, drift 0), 백업 대비 49,416칸 값 불일치 0, 새 칸 3개 비어 있음, 종합 206/210행·오류0·74칸, 드롭다운 74칸 규격 일치.
- 남음/HOLD: 배차상태 드롭다운 목록(대표 확정 대기). F86 이관 보류.

## 2026-10-03 공동 시트 한 번 세팅 — 정책 칸 분리(한 칸에 정보 하나) + 드롭다운

- 목적(대표): 공동 시트는 한 번만 세팅하고 앞으로 공급사가 직접 입력한다. 정책은 타이핑 대신 미리 만든 드롭다운에서 고른다. 한 칸에는 정보 하나만(대인한도/대인면책 식), 자차면책은 범위 그대로 한 칸.
- 근거: 공동 시트 19개 탭의 정책·분류 칸 실제 값(차량 206대)을 Codex 커넥터 읽기 전용으로 칸별 집계. 26가지 결합 값 모양이 모두 분리 규칙에 맞음을 확인.
- 변경: 규격 `layoutVersion:"2026-10-03-split"`(정책 41칸·전체 71칸, 62칸 양식은 legacy), `policySplit`, `dropdowns` 37칸, `dropdownPolicy`. 실행기 `splitPolicyValue`/`planPolicySplit`(정해진 모양만 분리, 하나라도 다르면 전체 HOLD, 수식 칸 HOLD, 전체 높이 읽기 필수, 종합 71칸·수식 재생성), `planSupplierDropdowns`(목록 칸만, 자유 입력 칸 규칙 유지). CLI `--split`, `--dropdowns`.
- 검증: 테스트24 PASS. 후속으로 정책 드롭다운 전부 `협의` 포함·자차면책 범위 확장(대표 결정, 커밋 ff2635f).
- **실제 적용(2026-10-03, 대표 직접 지시로 총괄 세션이 gws·Sheets API로 실행, 절차는 runbook `한 번 세팅 적용 절차`):** 백업 사본 `[복구용 원본] 프리패스 구글시트 상품리스트 — 2026-10-03 정책 칸 분리 전`(같은 폴더, 공유 변경 없음, ID는 private evidence). 칸 나누기 batchUpdate 1회 요청 999건(열 삽입 153·셀 200·폭 323·검증 323), 드롭다운 batchUpdate 1회 setDataValidation 779건(19탭×41칸) 성공.
- **이 세션 독립 재조회(gws 읽기 전용):** 보이는 20탭 71칸·고정1행. 백업 원본 결합 값과 새 분리 칸 210행·3,570칸 대조 불일치0, 나누지 않은 칸 변경0. 종합 차량번호 행 206 = 공급사 탭 합계 206(번호 없는 행 포함 210, 총괄이 처음 본 81행은 부분 읽기). 마음카 2행 기준 71칸 드롭다운/자유 입력이 규격과 일치. 에코·스위치플랜·렌트존·마음카는 분리 전 원본에서도 정책 칸이 비어 있었음(정책 확인 필요 37행 소속) — 분리로 사라진 값 없음.
- 후속 결정(2026-10-03 대표 총괄 창 직접 결정): 보험료 드롭다운은 `포함·불포함` 두 개만(`협의` 제외). 규격·시험 반영, 시트 드롭다운은 총괄이 gws로 변경.
- 남음/HOLD: 정책 확인 필요 37행과 목록 밖 기존 값(연료 HEV 1, 대여료카드 `인도일 기준` 10)은 공급사 확인. 공급사 담당 계정 편집 권한(전환 3단계)과 운영 원천 전환은 미착수.
- next_start_here: runbook `현재 기준` → 2단계 대조 실측(`--compare`, 이제 gws로 직접 읽기 가능) → 공급사별 입력 창구 전환.

## 2026-10-03 공급사 연동 방식 구분 — 공동 시트 19곳 / 직접 연동 5곳

- 목적(사용자): ERP·홈페이지로 연동하는 공급사와 구글 시트로 입력하는 공급사를 프리패스 데이터 안에서 명확히 나눈다. 만들어 둔 공동 시트를 실제로 확인한다.
- 실측: Codex 구글 커넥터 읽기 전용(쓰기·복사·공유 0). 공동 시트 공급사 탭 19개가 ERP4 고정 엔진 `fe3eccc` 수집 목록의 generic-sheet 공급사 19곳과 1:1. 이안카·손오공·아이언·오토플러스·아이카는 시트에 없음. 62칸 헤더·고정 1행/0열 일치, 차량 207+번호없음 4=종합 211, 오류0, 정책 확인 필요 37, 자차 관련 표시 68(처음 보고 45와 기준 차이 — 확정 필요), 연식 형식 `0`.
- 변경: 규격 `supplierChannels`(공동 시트 19곳 코드↔탭, 시트 밖 5곳 연동 방식, 같은 파일 공유 3쌍, 웰릭스 전용 어댑터 충돌 메모). 실행기가 등록 안 된 탭·코드-탭 불일치를 HOLD, 확인은 19곳 전부 필수, 대조는 빠진 곳 `notCompared` 보고. runbook에 구분 표와 실측.
- 후속 대표 결정(같은 날): 공동 시트에는 제공 시트를 쓰던 공급사만 둔다 — ERP·API·홈페이지 연동 공급사와 아이카 제외. 실측으로 5곳의 탭·행·정책 원문 0건 확인(시트 변경 없음). 규격 `membershipRule`과 실행기의 제외 공급사 HOLD로 고정.
- 남음/HOLD: 웰릭스 전용 어댑터(`src/domain/source-intake.ts`)는 정리 대상이나 이번에 코드 변경 안 함. 운영 수집 원천 전환은 대조 일치 후.
- next_start_here: runbook `현재 기준`의 공급사 구분 표 → 2단계 대조 실측.

## 2026-10-03 공급사 공동 입력 시트 2단계 — 기존 제공시트 대조 전용

- 목적: 원천을 공동 시트로 옮기기 전, 공동 시트와 기존 공급사별 제공시트가 같은지 공급사·차량번호 단위로 확인할 수단. 쓰기·발행·원천 전환 없음.
- 대상: 1단계 PR #281(`work/freepass-data/supplier-input-layout-20261003`) 위에 쌓음.
- 변경: `compareSharedToLegacy`와 CLI `--compare`, 규격 `legacyCompare`(fieldMap 29열, 키 차량번호 공백 제거, 30분 신선도, 값 비교 규칙, 정책 비교 HOLD). runbook 전환 2단계 갱신.
- 검증: 공급사 시트 테스트20 PASS, check:sheets45 PASS(이름 바뀐 열, 공백 번호, 쉼표 숫자, `90만원` 불일치, 한쪽만/중복/번호없음, 기존 시트 열 누락 시 IN_SYNC 불가, 기존 헤더 중복·캡처 중복 HOLD, binding 밖 캡처 보고, 오래된 읽기·양식 다름·탭 없음 HOLD). Codex 1차 NO-GO(거짓 IN_SYNC 경로 4건·문서) 반영.
- 남음/HOLD: 실제 Google 읽기 연결과 19공급사 실측 대조 미실행(공동 시트와 16개 제공시트 읽기 권한·binding 필요). 정책 열 대조 규칙 미정. 3단계(입력 창구 전환)는 실측 IN_SYNC 공급사부터.
- next_start_here: 권한 있는 읽기로 두 쪽을 같은 30분 안에 캡처해 private evidence에 두고 `--compare` 실행 → 공급사별 결과를 접수로 보고.

## 2026-10-03 공급사 공동 입력 시트 양식 고정 / 덮어쓰기 차단

- 목적/결정: 공급사 입력은 공동 시트 `프리패스 구글시트 상품리스트`로 통일하고, 전환 기간에는 기존 공급사별 제공시트를 유지한다(운영 수집은 계속 기존 시트). 같은 날 Codex가 사용자와 확정한 62칸 양식(차량·요금30+정책32, 정제코드/정책코드/점검사항 제거, 헤더1행만 고정)을 실제 시트에 일회성 스크립트로 적용했는데 저장소 규격·실행기는 10-02 양식이어서 다시 돌리면 HOLD 또는 옛 서식(고정열6/2·기울임)으로 되돌릴 위험이 있었다.
- 대상 revision: main `732cf2c` 기반. 실제 시트·운영 F01/F86·스케줄 변경0. Codex 미커밋 전환 계획(`~/.codex/worktrees/f86-supplier-input`)의 runbook·F86 spec 블록을 이 양식에 맞춰 흡수했다(원 worktree는 손대지 않음).
- 변경: `contracts/supplier-input-sheet-spec.v1.json` version2/layoutVersion `2026-10-03`, 62헤더·폭·숫자열·목록 고정, 10-02 양식은 `legacyLayouts`에 보존. `planSupplierInput`을 확인 전용으로 교체 — 헤더가 순서까지 규격과 다르거나(뒤쪽 빈칸 포함) 바인딩 탭이 숨겨지면 `HOLD: LAYOUT_MISMATCH`, 같으면 쓰기 요청0과 고정행/열 drift 보고. 폭·숫자 서식·목록은 규격에 기록만 하고 검사하지 않는다. 옛 열 재배치·종합 재생성 writer 제거. `planPolicyImport`는 10-02 양식 전용임을 명시 HOLD. `f01-f86-sheet-spec`에 `supplierInputTransition`(F86 이관은 나중, F01 유지) 추가. runbook 최상단에 현재 기준과 5단계 전환 순서.
- 검증: 공급사 시트 테스트15 PASS(옛 양식·재배치·누락·추가·빈 헤더·뒤쪽 빈칸·숨김 탭 HOLD, 쓰기0, 정책 이관 HOLD 포함). Codex 독립검토 1차 NO-GO 3건(숨김 탭·문서 과장·뒤쪽 빈칸)을 모두 반영, check:sheets40 PASS, standards exit0, 전체 check(Vitest1168 PASS/14 외부환경 SKIP, build) PASS.
- 흡수한 Codex 관측(같은 날 양식 재구성 전, `work/freepass-data/f86-supplier-input` 미커밋 기록): 공급사19탭 입력210행/종합210행, 회사명 불일치0·종합 오류0. 사용행 CellData로 공급사→종합 210행·14,436칸 헤더별 대사 typed mismatch0·원본행 누락0. 정책확인 ledger MATCHED173/POLICY_CODE_EMPTY33, 차량번호 없는 기존4행. live F86 전체18탭 CellData를 private observation으로 보존(복원 가능한 전체 백업 아님). 로컬 gws는 Sheets scope 403, Codex 커넥터 읽기는 성공. 이 수치는 10-03 양식 재구성 전 관측이며 현재 양식의 실측이 아니다.
- 남음/HOLD: 실제 시트를 이 실행기로 fresh 재조회해 LAYOUT_VERIFIED를 받는 실측은 미실행(Google 읽기 binding 필요). 10-03 적용 시 `연식`에 `#,##0`이 걸렸을 수 있음(2023→2,023) — 규격에서는 제외, 화면 확인 필요. 정책 미확인37행·자차 충돌45행은 공급사 확인. 새 양식용 서식 재적용 계획기 없음.
- next_start_here: runbook `현재 기준` 절 → 전환 2단계(공동 시트를 읽어 기존 제공시트와 공급사·차량번호·헤더별 대조만 하는 모드, 쓰기·발행 없음). 공동 시트 헤더는 규격 `inputHeaders`를, 기존 시트는 ERP4 `inventory-source-registry`의 generic-sheet 공급사를 기준으로 한다.

## 2026-10-03 이안카 15분 자동 수집 활성 / 첫 실반영 검증

- 목적/결정: 사용자 최신 지시는 질문을 반복하지 말고 ONE 전체 재고·상태·대여료·사진을15분마다 계속 맞추는 것이다. 최소 권한 범위 설명 뒤 작업 진행 직접 지시를 받아 기존 계정에만 적용했다. 정책2차/RTDB/새 writer/수동 입력 시트는 제외한다.
- 정본/revision: Data 실행기는 main `4917f2a79c0ab41d83dee745c8645bf810934f98` 고정, ERP workflow와 지도는 main `6a72da4c`까지 반영. 본 인계는 audit-only main `ee08bb35ac00a61ebf5a8b4edb393e5f146d3a72` 위 문서 확장이다. 기존 dirty 작업선은 보존했다.
- 변경: 기존 github-inventory-writer에 단일 supplier SecretAccessor 및 private audit bucket `iancar-one/` prefix 조건부 objectCreator/objectViewer를 적용·재조회했다. 삭제/덮어쓰기/공개 공유 권한 없음. `IANCAR_ONE_15M_ENABLED=true` 설정·재조회로 기존02/17/32/47분 수집이 활성이다. 백업은 ifGenerationMatch=0, byte readback 후 atomic apply다.
- 실제 검증: 운영 계정 DRY_RUN `37098391402` SUCCESS. 두 적용 시도는 공급사 stale=true에서 writes0/HOLD로 차단됐다. 새 source `2026-10-03T05:13:44.411Z`의112대/공개105/사진***2681장에 ALL apply `37099324378` SUCCESS. 신규5/미관측13 비공개 보류/삭제0. Data run `a54b1f94-f461-469e-8f52-05b4b5813267`, sourceDigest `880a8181c80e2a97c738b957a6b8a0fff6bbc5676cc30d87800e6e9a2ca3fa2a`; private backup `iancar-one/a54b1f94-f461-469e-8f52-05b4b5813267/backup.json`(fixed private evidence bucket). PHASE_ONE_ATOM_READBACK_VERIFIED.
- 소비처: 동일회차 F01/F86 발행, RP031 상태/요금 검증, 공개catalog mismatch0, F86 freshness, Atom↔F01↔F86 칸 및 전체 사진 링크 감사 SUCCESS. live eancar feed105/실사진53/연출50 직접 확인, 실사진3건 HTTP200 JPEG. source 전체 사진59대와 공개사진53대는 같은 모수가 아니다. generic raw terms coverage UNKNOWN은 여전히 HOLD이며 phase-one observed facts 적용을 Catalog ACTIVE 전체전환으로 확대하지 않는다.
- 독립 검토: 기존 코드/collector/workflow ANSWERED에 추가 IAM read-only ANSWERED/exit0. 첫 objectCreator overwrite 반례는 Google 공식 역할 정의와 ifGenerationMatch=0로 반박하고 검토자가 후속 ANSWERED에서 철회했다. 412를 무조건 성공 처리하라는 제안은 미채택(기존 원문 대조 필요).
- 남음/next_start_here: ERP `docs/예약작업-지도.md`와 활성 native 회차에서 다음 source 전진·실제 실행 지연/같은 발행본 대사를 확인한다. 첫 성공은 workflow_dispatch이며 native 자동회차 성공으로 세지 않는다. 긴 기존 writer 실행 시 추가 회차는 양보하므로 정확히15분 벽시계 SLA는 보장하지 않는다. supplier stale는 last-known-good 보존과 실패 receipt로 처리한다. Admin 개별UI/정책2차/전체 Catalog cutover는 별도다.

## 2026-10-02 공급사 입력 시트 수동관리 / 대여료 헤더 복원

- 목적: `프리패스 구글시트 상품리스트`를 자동 공급사 동기화가 아닌 사람이 공급사 탭에 한 행·한 칸씩 직접 입력하는 장부로 확정한다.
- 정본/운영: 보이는 공급사 탭의 현재 셀이 수동 입력 정본이며 `종합`은 수식 조회 탭이다. 이 파일에 예약 source refresh나 자동 덮어쓰기 writer를 연결하지 않는다. 새 차량의 회사명은 탭 이름, 차량번호는 행 식별 기준이다.
- 변경: 수동관리 모드와 입력 규칙을 기계 규격·실행기·runbook에 고정했다. 원본 웰릭스·우리캐피탈·KH 재고 탭을 재조회해 대여료 본문 기간색은 유지하고, 잘못 옅은 색으로 덮인 대여료·보증금 헤더를 원본 청록 `#0891B2`로 분리했다.
- 검증: 원본 웰릭스·우리캐피탈·KH의 헤더/본문 색을 native format으로 대조했다. Sheets 회귀47 PASS와 build PASS. 실제 파일은 종합+공급사19탭의 대여료·보증금 헤더180칸을 `#0891B2`/흰 글씨로 적용한 뒤 모두 재조회했고 본문 기간색도 일치했다. 종합 화면에서 진한 헤더와 옅은 본문을 확인했다.
- 남음: 운영 F01/F86, ERP 연동 공급사, 원천 데이터 값은 이번 수동 입력 시트 변경 대상이 아니다. 이 파일에는 자동 source refresh가 없다.
- next_start_here: `docs/SUPPLIER-INPUT-SHEET-RUNBOOK.md`의 수동관리 원칙과 `contracts/supplier-input-sheet-spec.v1.json`의 manual/rental color fields를 먼저 읽는다.

## 2026-10-02 입력 텍스트 맞춤 / 정책 원문 복원

- 목적: 셀 안 줄바꿈+행 높이 자동 맞춤, 예전 정책의 실제 내용 이관. 대상 main `fd873c62d6e66220d8b35baa100216364c178de4` 기반.
- 변경: 기존 input planner/계약을 확장하고 `planPolicyImport`/`buildPolicyArchive`를 추가했다. 원천16파일의71/72열을 헤더로 대조하여72항목을 보존했고173행의 빈 정책2,367칸을 이관했다. raw 기존값/0/수식은 보존, 원천 수식·헤더 hash·셀 provenance 및206행 matched/HOLD ledger를 남겼다.
- 남음: 정책코드 없는33행은 HOLD이며 기본 정책을 임의 적용하지 않는다. 전체 원문은 `정책원문`, 확인은 `정책확인`(관리안내39행 링크). 운영 F01/F86 발행기·source cutover·sharing·자동 정책 refresh는 이번 scope가 아니다.
- 독립 검토: Claude ANSWERED/exit0. 읽기 실패/없음 구분, 코드타입, 헤더별 archive/hash, 0/수식/provenance를 반영. 자동 코드 정규화는 원문키 불변성을 위해 반영하지 않고 HOLD.
- next_start_here: `docs/SUPPLIER-INPUT-SHEET-RUNBOOK.md` 최신 이관 절과 private run `supplier-policy-import-20261002-01`의 source/plan/readback을 확인한다. 실제 원문/계정 정보는 공개 repo에 넣지 않는다.

## 2026-10-02 공급사 원문 입력 시트 영속 규격

- 목적: 단발성 시트 편집을 계약/실행기로 고정한다. 회사명→상태→분류→차량번호→입고일자→점검사항, 단기1/6/12 표시, 옵션은 대여료 뒤, 기타기간 숨김, 정책 입력칸 공개, 숫자 콤마, 일반 dropdown, 탭 자물쇠 제거가 사용자 최신 결정이다.
- 대상 revision: main `4e437864cf3ff5d84c10493e0b7bb0a070772b66` 기반. 다른 checkout/운영 F01/F86 pin과 원천 데이터를 보존한다.
- 변경: `contracts/supplier-input-sheet-spec.v1.json`, `scripts/supplier-input-sheet.mjs`, `docs/SUPPLIER-INPUT-SHEET-RUNBOOK.md`. 별도 native binding과 fresh inventory로 dry-run하며 헤더 기준으로 종합/구조 gate를 재생성한다. private plan으로 실제 회사명 이동·보호 해제·종합을 적용했다.
- 검증: 신규 회귀10 PASS, 시트35 PASS, 전체 check/build PASS (Vitest1160 PASS/외부환경14 SKIP). 실제 입력행210/종합210 일치. Claude independent review는 REVIEW_TIMEOUT으로 답변이 없으며 PASS가 아니다.
- 남음: 운영 source cutover/공급사 sharing/자동 pin 및 제조사 종속 모델은 미연결. master16/114 목록은 F03 2026-10-02 실조회 snapshot이며 자동 freshness로 주장하지 않는다.
- next_start_here: `docs/SUPPLIER-INPUT-SHEET-RUNBOOK.md`와 기계 규격을 읽고 private binding/새 metadata/원본 backup부터 시작한다. 실제 worksheet 값은 public repo에 저장하지 않는다.

## 2026-10-02 공급사 관리 작업 회수 / 기존 운영 보존

- 목적: 사용자 요청의 완료 기준은 공급사 원천 조회·갱신과 대상 시트 대사 및 안전한 main 통합이다. Catalog 전체 전환을 이번 완료 조건으로 확대하지 않는다.
- 대상: main `298b296` 기반, 기존 PR262 관리 문서 회수. actor-prefixed branch 실패를 기존 Work의 `work/freepass-data/supplier-inventory-management` 이름으로 교정했다. 원래 작업 폴더의 dirty 문서와 타 작업은 보존했다.
- 변경: 기존 공급사 관리 기준을 통합하고 bridge 영수증에서 원천/신규/정책/시트 투영 검증을 구분한다. frozen `e6727ff0` 실행기는 최신 ONE API 소유 재고를 발견하면 backup 검증 단계에서 중단하여 lock/상품/정책/시트 쓰기를 시작하지 않는다. 현재 ERP 운영 pin·스케줄·실제 데이터 변경0.
- 회수 판정: 이안카 직접 수집/ONE 계약/공식 API PR265·267·269 및 손오공 사진 PR260은 이미 merged. 오래된 branch 전체를 재병합하여 최신 API·정책·사진 코드를 되돌리지 않는다. Core kit PR264는 별도 규격 작업이며 공급사 구현으로 섞지 않는다.
- 검증: 전체 check 1144 PASS/14 외부환경 SKIP, Sheets25 PASS/build PASS. delivery-owner 기존+신규 회귀를 별도로 실행한다. 운영 run36944530170의 23개 명령 정상종료 및 원자→F01→F86 mismatch0은 하류 투영 검증이며 공급사 원문 전량 정합성 PASS가 아니다.
- 남음: 신규 등록대기/공급사별 FULL+COMPLETE 원천 영수증·양방향 집합 대사, 손오공/픽업/오플 보완참조 차이 사유, 이안카 자동 writer 최신성은 미완료. 준비 bridge 활성화로 우회하지 않는다.
- next_start_here: `docs/BUSINESS-DATA-CONNECTION-MAP.md` 공급사 관리 기준과 `docs/NATIVE-SOURCE-COLLECTOR.md`를 따른다. 기존 SourceIngestionStore 및 공급사 adapter를 확장하고, 현재 운영 publisher의 검증된 rules를 확인한 뒤 별도 적용 경계에서 실제 시트 대사한다.
## 2026-10-02 이안카 실사진·차종 연출 이미지 — 운영 증거 최신화

- 목적/사용자 결정: 실제 API 사진을 유지하고, 사진이 없는 차량에는 이안카가 공개한 차종 연출 이미지를 원본 URL 그대로 사용한다. 실제 차량 사진처럼 표시하지 않는다. 기존 adapter/collector/photo-only publication 및 ERP ShopPhoto를 COMPOSE_OR_EXTEND했으며 새 저장소·시트·writer·RTDB 경로는 만들지 않았다. 두 대상 Academy READY, 다른 dirty checkout은 보존했다.
- 대상 revision: Data main `950ec9e131a539d0d58b441331afefe5fac72853`, ERP main `f24ab8133073fad0eb3867613495167f120b147d`, 기존 publisher pin `fe3eccc0173cb581e71a5a963bb7f28d3715b14f`. main fast-forward/push 확인. Data runtime은 기존 actual-photo transport `620c10f62874947ee012482cd8ef5c1b576b1c78`/Cloud Run `freepass-data-read-00015-649`이며 새 public illustration URL은 기존 compatibility reader로 제공하므로 별도 runtime 배포가 필요하지 않다.
- 실제 사진 발행: run `3a40956e-d168-41f8-b6b8-6dfbd068657d`, 공개109대 중50대/2,249장. 상세52대는 빈 사진 배열,7대는HTTP404였으며 404를 사진0장이나 재고 삭제로 처리하지 않았다. 해당 원본을 보존했다.
- 연출 이미지 source/write: fresh FULL+COMPLETE116대 capture `3b0db7ad-402c-4276-b168-c5f1267cd750`, sourceDigest `9fd4a59b7c98d4f6a56abff2817d732c6fa1f58e4b7d78d0268d8c607fafdb70`, syncedAt `2026-10-02T03:36:26.801Z`. 기존 빈 API사진52대에 exact vehicle ID/plate/full supplier model-name와 빈 배열을 재검증했다.51대는 MODEL_ILLUSTRATION,1대는 기존Drive folder 연결을 보존했다. 실제50대는 이번 write에서 손대지 않았다. run `dc456e14-3c5c-4292-ac04-fd677bbbf60b`, planDigest `c3bea2bd93bb3602709020784cac05a0d48abd380977684eac1a15988b628a49`, `PHOTO_ATOM_READBACK_VERIFIED`, typed private backup `photos-dc456e14-3c5c-4292-ac04-fd677bbbf60b.json`. 이 photo-only write의 재고/가격/삭제 변경0.
- 원본 보존: supplier neutral WEBP7개를 HTTP200/실제WEBP1536×1024로 확인하고 관측SHA256 checkpoint를 기록했다. URL/색상/이미지를 재생성·변환·재호스팅하지 않는다. 현재51대에는6개 asset이 쓰이고 MINI는 기존Drive 연결이 우선한다. SHA checkpoint는 관측 증거이지 매 렌더의 무결성 강제 검증이 아니다.
- 검증/운영 화면: Data 전체 check exit0(1,147 PASS/14 SKIP, architecture/access/sheets25/build/smoke/shadow), ERP typecheck/catalog102+illustration contract/fonts/build PASS. Claude scoped Data session22458와 ERP session23400은 본문/exit0/ANSWERED/GO이며 no-overwrite·exact identity·rerun·thumbnail/mobile 구분 반례를 반영했다. timeout/command-length 실패는 PASS로 세지 않는다. ERP CI36961373357 SUCCESS, Vercel production 배포 및 `/api/version` sha `f24ab81` 확인. 공개 feed109대에서 supplier illustration51/actual-photo proxy50 확인. 실제 `***8263` 상세/확대/375px 모바일에 원본 WEBP와 연출 안내문 표시, `***8128` 실제50장 갤러리/대표사진1920px 및 연출표시0 확인.
- 시트 실행: PREPARE `36961710523` SUCCESS, snapshot `20261002040132994-477dd48d50b8`의 illustration51대/actual-photo50대·2,249장 보존 확인. 같은 ready_run_id를 지정한 ALL apply `36962834677` SUCCESS. F01/F86 발행, RP031 evidence, 공개catalog, F86↔atom 신선도, 전체 칸 및 전체 탭 사진 링크 감사 모두 SUCCESS. 별도writer/수동append 없음.
- 새 native readback: F01 `F01 시트(ID는 비공개 ai-ops 문서)`/668539469와 F86 `F86 시트(ID는 비공개 ai-ops 문서)`/2029374993의 `10.02 13:01 상품리스트 315대` C2:C316, F86/1942643715 `이안카 109대` D2:D110을 실제 연결로 재조회. 각 뷰의 exact plate/expected canonical photo URL 대사109/109, illustration51/51, actual50/50, preserved8/8, mismatch0(전체327개 차량 식별·링크 상태 일치). 기존 보존8대 중2대에는 기존Drive link가 있고6대는 사진 연결이 없다. 이 기존 상태를 공급사 사진없음으로 확정하지 않는다. API 빈사진52대 중의Drive1대와 전체 보존8대 중Drive2대를 혼동하지 않는다. 실제 F01 C70/F86 이안카D44에 `***8263` 파란 링크 확인, 게시된 `/q/abkpegyd3a` 도착 화면의 원본 illustration와 안내문 확인. 기존 tabs/원천 숨김 사진/T카 링크 보존.
- 남음/next_start_here: 이번 실사진·연출 이미지의 Data→ERP 기본/이안카 white-label→F01/F86 연결은 위 시점에서 검증됐다. 다음 갱신은 기존 collector의 fresh `--photos`→dry-run/CAS/private backup→동일plan apply→기존 publisher exact READY→새 readback을 따른다. 정책2차와15분 공식 API writer/schedule은 별도다. 공개109대가 최신 source116대와 같다는 뜻이 아니며 재고 최신화는 이번 photo-only 범위 밖이다.7개 이전404는 재확인 전까지 미확인으로 보존한다. 기존Drive 실제 폴더 내용, Admin 및 모든 화이트라벨 개별 UI, Catalog V1 전체 cutover는 미검증이다. 실제사진 후속 수집 시 image_kind는 VEHICLE_PHOTO로 바뀌지만 과거 illustration metadata가 남을 수 있으며 공개 UI는 현재 image URL로 분류한다.

## 2026-10-02 이안카 사진 운영 배포 준비 — 아래 로컬 기록을 대체

- 사용자 직접 지시: 사진을 전량 연결하고 배포한다. Data/ERP/기존 F01·F86 publisher 순으로 진행한다. IAM 변경은 기존 runtime SA가 기존 이안카 단일 Secret을 읽는 범위로 한정한다. RTDB는 사용하지 않는다.
- 코드: Data 인증 transport + ERP 공개 상품/채널 gate + raster decode/EXIF·GPS 제거. Data의 private byte cache는 exact vehicle/photo ID, 30초·32MiB·최대8 fetch이며 Cloud Run concurrency8과 일치한다. Secret name/version을 GitHub vars로 pin하고 readiness에서 재검증한다. 사진만 수정하는 publication은15분 capture/CAS/private typed backup/재조회/감사 gateway를 사용한다. 절대 ERP proxy URL을 발행해 다른 origin의 Admin/AI도 참조할 수 있다.
- 검증: Data build/architecture/access PASS, 전체1143 PASS/14 SKIP, Sheets25 PASS; photo rollback을 mocked 원본·계약 보존/추가필드 삭제로 연습했다. ERP typecheck/공개catalog102+회귀/data authority PASS, CI 방식 public Firebase placeholder production build PASS. 실제 production 환경/화면 확인 전에는 배포 완료가 아니다.
- 원천 read-only 관측: 공개109 중104 응답,***2348장,5개ID404. 404는0장이나 삭제가 아니며 해당 원본을 그대로 보존한다. 최신 full API list116대/coverage issues0에서 기존404 차번3개는 미관측; 차량ID를 추정 재매핑하지 않는다. 운영 재고/가격 변경은0이다.
- 독립 검토: 이전 전체 검토의 secret pin/concurrency/cache/rollback 지적을 반영했다. 정확한 gate 호출 첫 검토는 REVIEW_TIMEOUT이며 PASS가 아니다. 좁힌 검토 진행 중. 배포/IAM/원자 사진 write/시트 write는 아직 미실행.
- rollback: Cloud Run 이전 ready revision `freepass-data-read-00014-8db`; ERP 이전 main `a00547ce4c794343f5520b03f48df00cac2a4a2d`; publisher 이전 pin `ce811592daef6c0283c3637ec94f1b7cf09a3838`. 사진 원자 backup은 `iancar-photo-typed-backup/1`. 복구는 `source:iancar:one -- --restore-photos=<private-backup> --expected-digest=<sourceDigest>` dry-run 후 승인 시 `IANCAR_PHOTO_RESTORE_APPROVED=true`와 `--apply`; 원본 이외 변경이 있으면 HOLD한다.
- next_start_here: 독립 검토 blocker 해소 → Data main 통합/private runtime 배포 exact revision → ERP main 통합/production SHA와 실제 사진 확인 → fresh capture/동일plan photo-only write → 새 publisher pin·검증 snapshot으로 F01/F86 canonical workflow apply → 두 시트/모든 대상 소비처 새 readback. 해당 증거 전에는 전체 완료/15분 자동화 완료로 보고하지 않는다.

## 2026-10-02 이안카 인증 사진 transport — 코드/실호출 검증, 운영 연결 미완료

- 목적/결정: 사용자가 API 사진을 우리 서버에서 인증해 제공하는 방식을 승인했다. 새 사진 저장소/Drive 재호스팅/공개 API키는 사용하지 않는다. 기존 상품·사진·계약·가격은 변경하지 않는다.
- 대상: Data `5318ccfadc655a28a708fd645976057fb030941e` 기반 detached worktree `C:\Users\admin\.codex\worktrees\iancar-photo-proxy\freepass-data`; ERP `a00547ce4c794343f5520b03f48df00cac2a4a2d` 기반 detached worktree `C:\dev\worktrees\freepasserp4-iancar-photo-proxy-20261002`. 이전15분 초안/다른 dirty checkout은 보존했다. 두 대상 Academy READY, 기존 ONE client/compatibility reader/consumer gateway 및 ERP api/img COMPOSE_OR_EXTEND.
- 변경: 기존 Data adapter에 exact vehicle ID+plate/photo path 귀속, 대표사진 우선, raster MIME+magic/8MiB 스트림 제한 추가. Infra는 상품ID를 중앙 target에서 조회하고 공개 RP031만 허용하며 provider 호출은 composition root에 주입한다. 기존 소비처 token/capability/audit 후 `/v1/consumers/{consumerId}/catalog-compat/products/{productId}/photos`(count-only) 및 `/photos/{index}`(image bytes)를 제공한다. 상세 참조30초/128건 bounded coalescing, 이미지 바이트는 저장/캐시하지 않는다. provider 키·만료 URL·photo_id·원문 오류는 공개하지 않는다. ERP 기존 `/api/img?product={docId}&photo={index|manifest}&wl=eancar`는 기존 공개 목록/채널 fence와 consumer token/WIF를 사용하고 Data 사진만 전달한다.
- 검증: Data 전체 check PASS(1138 PASS/14 SKIP/build/architecture/access/sheets 등), 마지막 coalescing 변경 후 build+targeted76 PASS. Infra→adapter 직접 의존은 첫 architecture 검사에서 실패하여 runtime composition 주입으로 수정했다. ERP TypeScript 및 check-freepass-data-consumer PASS, diff whitespace 오류0. 실제 read-only RP031 상품 `***8128`로 새 reader에서 사진50장 목록 및 대표 JPEG562156bytes/magic 검증 성공, business writes0. 이것은 로컬 reader 실호출이며 운영 HTTP/UI 표시나 전 차량 반영 완료가 아니다.
- Claude: 이전 방식 검토는 ANSWERED이며 stable vehicle ID/재배포 범위/소비처 Sheet 쓰기 금지 지적을 반영했다. 이안카 사진 제공 코드를 검토하는 별도 scoped read-only review는 아직 진행 중(session71308), PASS로 세지 않는다. 기존 Drive 폴더 존재는 우리 연결의 exact-ID metadata에서 확인했으나 reviewer의 다른 Drive 연결 검색0과 섞지 않았다.
- 운영 HOLD: 현재 private Cloud Run `freepass-data-read`에는 소비처 Secret만 바인딩되고 이안카 Secret은 미바인딩이다. 기존 runtime SA `freepass-data-read-runtime@freepasserp5.iam.gserviceaccount.com`에 기존 `freepass-data-iancar-one-api` 단일 Secret read 권한 및 Data/ERP 사진 연결 배포 범위를 사용자에게 질문했으며 아직 답을 받지 못했다. IAM mutation/배포/feature 활성화/DB·Sheet 쓰기/commit·push는 미실행. 검사 대상은 미커밋 로컬 초안이다.
- next_start_here: scoped review 반례 해소 및 ERP photo transport 행동 테스트/빌드 → 중앙 photo manifest/index를 공개 상품에 붙이는 소비처 연결(현재 공개 feed/상세에 proxy URL을 자동으로 붙이는 코드는 아직 없음; 주소만 만든 상태를 반영 완료로 말하지 않음) → 확인된 범위 사용자 승인 후 Secret read/binding 및 기존 deploy workflow에 영속 설정(현재 deploy의 --set-secrets는 기존 consumer Secret만 지정하므로 수동 binding만 하면 다음 배포에서 사라짐) → main 통합/배포 정확한 SHA → 인증 없는 ERP image request의 JPEG와 실제 목록/상세 갤러리 확인 → F01/F86 기존 photo_link/gallery 소비 경로에 Data 사실로 전달하고 새 readback. 무키 provider 사진401/키 인증200은 이전 및 이번 실측으로 확인했다. source photo_id는 영구키라고 가정하지 말고 신선한 상세에서 재조회한다.

## 2026-10-01 이안카 1차 실제 발행 — ERP·F01·F86 readback 완료

- 목적/정본: 공식 ONE API 차량번호·상태·기간/월연거리별 대여료를 Data 소유 RP031 상품으로 반영한다. source syncedAt `2026-10-01T08:13:03.756Z`, digest `3994442e0640d36722b206bac32f2dc55e22468ec05eeebc661c1dc9690fd9a5`, 117대/2,808개 실제 요금. 이 기록은 해당 관측 회차의 완료이며 현재 API의 실시간 신선도를 뜻하지 않는다.
- 대상 revision: Data main `2d2adc91d9f6f0c9885f1b57d603f804c0b571e5` 기반 기존 adapter/infra/runtime/test 확장. ERP main `8022e9a5`에서 정책 분리 및 실제 운영 배포 확인, `a00547ce`에서 중복 시트 별칭 제외/월연 거리 표시/기준 요금 보존 후속 수정. 기존 publisher engine `5fd7097d`으로 아래 실제 시트 적용; 후속 운영 pin `ce811592daef6c0283c3637ec94f1b7cf09a3838`.
- 변경: exact plate/source-ID 귀속·충돌/계약락·신선도·동시성 검사, 새 immutable ID 생성/기존 ID 보존, typed immutable backup 및 범위 한정 복구, structured 24개 요금과 시트 기준 별칭 8개, 정책 DEFERRED. 원천 미관측 역사210문서는 닫힌 상태로 보존한다. 삭제/계약 생성/정책 문서 변경0. 원천을 과거 Sheet로 대체하지 않는다.
- 실제 Data apply: run `b6a8ac1e-a86a-49c8-a53a-9037a760303a`, `PHASE_ONE_ATOM_READBACK_VERIFIED`, RP031327문서 중 source117/공개109(출고가능108·계약중1)/미공개8/역사210. 최초 적용에서 새26문서 생성 후 정책 빈 키 결합 오류를 발견해 typed backup으로 기존 값을 복구하고 신규 ID는 삭제 없이 닫았다. ERP 기존 `findGuestPolicy` 재사용/DEFERRED 방어 배포 후 최신117대를 다시 적용했다. private backup/receipt는 `.codex/private/freepass-data-iancar-withdrawals`에 보존, Git에는 원문·키·비공개 정책을 넣지 않는다.
- 시트 실제 적용: READY `36835722304`의 고정 스냅샷을 apply=true/target=ALL로 재사용한 운영 run `36837674105` SUCCESS. F01/F86 게시·전체 칸 대조·사진 링크 감사 모두 SUCCESS(건너뛴 준비 실행을 완료로 세지 않음). 기존 선두4탭은 상품317/손오공41/픽업151/오플41이며 F86 기존 supplier projection에 이안카109가 반영됐다. 별도 이안카 원천 요금표나 새 spreadsheet는 만들지 않았다.
- 새 native readback: F01 `F01 시트(ID는 비공개 ai-ops 문서)`/668539469 및 F86 `F86 시트(ID는 비공개 ai-ops 문서)`/2029374993, `10.01 17:30 상품리스트 317대` A1:BQ318. 각각 이안카109, missing/status/기준요금/24개 전체 기간·거리·보증금/정책 표시 mismatch 모두0. F01 금액은 formatted string, F86 numeric이므로 타입 일치 대신 원천 금액으로 대사했다. 단기 월2,000km/장기 연20,000km 유지, 6개월 요금은 원천에 없어 빈 값, 카드·해지위약 조건은 확인중. 실제 두 Sheets 화면도 확인했다.
- 검증: Data 전체 check PASS(1,134 PASS/14 SKIP/build/architecture/data-access/sheets), engine check:sync/typecheck PASS, ERP contract102+phase-one 회귀/typecheck PASS. Claude scoped reviews ANSWERED는 빈 정책 키 결합·옛 override 누출·가드 정규화/잉여키·기준가격 역전 반례를 찾아 수정했다. timeout은 PASS로 세지 않았다. 월거리를 연거리로 바꾸라는 제안은 원천 단위 보존에 반해 채택하지 않았다.
- 남음: 정책 2차, 사진 전량 새 수집, 공식 API→상품15분 자동 writer/runtime secret binding, Catalog V1 ACTIVE release/cutover, Admin 및 모든 화이트라벨별 실제 검증은 별도다. 기존 hourly Sheet publisher 연결이 API15분 갱신 완료를 뜻하지 않는다. 전체 플랫폼 완료로 확대하지 않는다.
- 후속 ERP 배포 readback: `/api/version` sha `a00547c` 실제 확인. RP031 공개 feed109대/차량당24개 조건(합계2,616), source와 missing/status/rent/deposit mismatch0, policy 첨부0. 실제 `/q/p5tphe9zrr?wl=eancar` 요금24개 및 정책 확인 필요 표시 확인. 상세 사진14장은 기존 사진 보존 증거이며 이번 회차 전 차량 새 사진 수집 완료가 아니다.
- next_start_here: 이 회차의 source/atom/ERP/두 시트 대사 증거를 보존한다. 다음 API 갱신은 stale capture를 다시 쓰지 말고 fresh capture→dry-run/backup→동일 digest apply→consumer readback으로 진행한다. 정책은 rate별 보험·카드·위약 조건과 우리 계약을 필드별 대조한 뒤 별도 적용한다. Claude 잔여 제안은 향후 기준 별칭을 lowest mileage와 다르게 지정하거나 혼합 월연거리를 허용할 때 public 기준 표현을 다시 설계하라는 내용이다. 현재 Data는 lowest observed mileage 규칙을 고정하고 혼합 단위를 거부하므로 해당 반례는 현행 허용 입력에 해당하지 않는다.

## 2026-10-01 이안카 1차 적용 재개 — 최신 요금 수집 성공, Data 상품화 우선

- 목적: ERP와 F01/F86에 차량번호·상태·정확한 기간/거리별 대여료를 1차 반영하고 정책은 후속으로 분리한다.
- 대상: main `65b284c4a9796703ccaa414054fb3383845e1ab8` 기반. 기존 ONE adapter/job/test 확장. 운영 track Academy READY / COMPOSE_OR_EXTEND. 실제 DB·시트 쓰기는 미실행.
- 변경: PHASE_ONE_FACTS는 목록+rates만 수집하며 마지막 신선한 목록 상태를 사용한다. 상세/availability 변경으로 전체 수집을 실패시키는 불필요한 정책 단계 의존성을 제거했다. 새 ID/번호는 요금을 재조회하며 최대3회 후 미조회 ID가 남으면 HOLD. 요청 경로+목록 ID 귀속, 요금 관측15분, source absence 권한 없음.
- 실제 수집: source syncedAt `2026-10-01T05:39:49.172Z`, 116대/2784개 요금, AVAILABLE106/RESERVED1/PREPARING3/UNAVAILABLE6, issues0. private capture `1ece1751-39cc-4af6-bce7-a37cb4b2f53a.json`, digest `10705a20d1e5f53aec54575d83d5718f1b5114924a584aa5b6e251d6fb16c7d4`. private 위치는 기존 `.codex/private/freepass-data-iancar-one-captures`; 원문이나 키를 Git에 복제하지 않는다.
- 적용 전 조회: RP031 기존301/listable0/contract lock0. 전체 products 대사에서 정확한 차량번호 기존91/신규25/미관측 역사210/타 공급사 번호충돌0. 해당 capture는 적용시 다시 신선도·원천 변경을 확인한다.
- 검증: 전체 npm run check PASS, Vitest1129 PASS/14 SKIP, 전용53 PASS. 새 경로의 정책 조회 없음·예약 변화 수용·번호 변경 재조회·계속 추가되는 ID HOLD·unknown deposit·오래된 요금 관측 회귀 포함. Claude 첫 운영 범위 review는 REVIEW_TIMEOUT, 좁은 수집기 검토 재시도 결과는 아직 대기하며 PASS로 세지 않는다.
- 사용자 최신 결정: 별도 이안카 요금표를 생성하지 않는다. FreePass Data에서 Product/Offer/PriceTerm으로 상품화하여 기존 ERP·F01·F86 소비처에 반영한다. 공급사 표 형식 자체를 가져오지 않는다. 정책은2차다.
- Claude 좁은 수집기 독립 검토 ANSWERED: 마지막 목록 대사/귀속/신선도/실패 안전성은 동의. fingerprint에 조회 captured_at이 섞이는 문제를 지적하여 기존 full-facts처럼 captured_at:null 사본으로 hash하고 원문 시각은 보존했다. 시간만 바뀐 동일 원천의 fingerprint/sourceDigest 동일 회귀를 추가했다.
- 남음: 정책 링크를 그대로 복원하면 consumer 기본 정책이 잘못 노출되므로 분리해야 한다. ERP4 현재 원격 main의 withdrawal guard는 RP031 재노출 스냅샷을 거부하며 운영 pin은 `99a27c90347579e5086b9a538e28e3384f31820f`였다. 단순 atom status 복원/수동 Sheet append로 이 경계를 우회하지 않는다.
- next_start_here: 기존 canonical candidate/Product/Offer/PriceTerm 경로 확장 → 검증된 phase-one publication plan/backup/동시성·계약락/정책 분리/rollback 구현 → 독립 검토 → 정확한 RP031 범위 적용 → ERP 공개와 F01/F86 새 readback. 소비처 전량 parity나 운영15분 자동화는 아직 미검증이다.

## 2026-10-01 이안카 15분 eventual convergence 결정

- 사용자 결정: 공급사 15분 갱신 사이 순간 대수 차이는 정상 동기화 지연이며, 다음 회차가 따라잡아야 한다. 같은 벽시계 시각의 완전 일치를 실행 조건으로 강제하지 않는다.
- 대상: main `2550e024854cbf203e2a30df17e3a8103d98de08` 이후 ONE adapter/test/API 계약 확장. Academy READY. 원천 시각만 전진한 경우와 실제 차량/상태 변경을 분리한다.
- 변경: 상세의 fresh timestamp는 시작 timestamp보다 전진해도 허용한다. 신선도15분/미래60초/역행불가를 검증하며, 시작·종료 목록의 ID/번호/상태/available/from 집합은 정확히 비교한다. 원천 시각만 달라졌다는 이유의 false HOLD를 제거했다. 시작·종료 시각은 bounded observation window로 남겨 atomic snapshot이라고 주장하지 않는다.
- 경계: 재고/상태 실제 변경·페이지 내 drift·stale·API 오류는 해당 회차 재대사 대상이며, 기존 성공 발행본이나 계약락을 파괴하지 않는다. 정책 연결은 2차다. 운영 15분 writer/스케줄러와 첫 발행·소비처 readback은 이 변경에 포함되지 않는다.
- 검증: 전용49 PASS/build PASS. Claude 독립 검토 ANSWERED는 시각 분리와 정확한 사실 집합 비교에 동의했고, 원천60초 역행 허용과 주입 now/벽시계 혼용을 지적했다. 역행0초, 주입된 시작시각+경과시간으로 통일하고 종료1초 역행 회귀를 추가했다. 전체 check 재실행과 Git remote 확인 뒤 반영한다. 운영 최신 수집/발행 성공을 테스트로 대체하지 않는다.
- next_start_here: 최소 차량번호/대여료 수집 및 기존 운영 publisher에 이 eventual convergence 규칙을 연결한다. source/last-success/projection-readback 시각을 나눠 지연 상태를 보여주고, 실제 변경분은 다음 회차 재수집한다. 스케줄 실행 자체와 원천 최신성/발행 성공을 구분한다.

## 2026-10-01 이안카 1차 차량번호·대여료 / 정책 2차 / 대수 일치

- 목적: 최신 사용자 결정은 차량번호·대여료부터 연결하고 정책은 뒤에 붙인다. 이안카 ERP와 화이트라벨 이안카는 같은 원천 버전의 차량 집합·상태별 대수가 일치해야 한다. 예약은 계약중이며 실제 계약을 생성하지 않는다.
- 대상 revision: main `455a28d19f0634af2924c9b1e0b4d71e81d0d02f` 기반. 기존 ONE adapter/job/test/API 문서 확장(COMPOSE_OR_EXTEND), Academy READY. 신규 원장/별도 저장 경로 없음.
- 변경: `projectIancarOnePhaseOne`은 차량 ID/번호·상태·기간/월연거리별 월대여료만 REVIEW ONLY로 추출한다. 정책/보증금/노출/계약락 변경 없음. `--phase-one`은 전체 검증 조회 후 비식별 집계만 출력한다. 실제 sourceDigest/syncedAt·차량 ID·번호·원천/표시 상태·요금 tuple parity gate를 추가했다.
- 검증: 전용 43 PASS, build PASS, architecture/data-access boundary PASS, 전체 Vitest 1119 PASS / 14 SKIP. 소비처 운영 반영/배포/쓰기는 미실행. 최신 목록 관측은 112대였으며 앞선 111대 고정은 금지한다. 전량 재조회 첫 시도 HTTP503 실패; 두 번째는 50대 이후 DETAIL_SOURCE_DRIFT로 실패(503 재시도0). 서로 다른 원천 갱신 시각을 섞지 않아 발행하지 않았다. 현재 Firestore RP031301문서/listable0, ERP 공개 feed HTTP200/count0 새 조회 확인. 최신 요금 전량 검증은 HOLD다.
- Claude 독립 검토 ANSWERED: 합계만 같은 차량 집합, 틀린 가격, 다른 snapshot의 false PASS를 지적해 ID/표시/가격/snapshot gate와 upstream invalid-rate 회귀를 추가했다. `rates.updated_at`은 요금표 revision 시각이므로 임의로 inventory 15분 규칙을 적용하지 않았다. 신선한 GET와 inventory freshness를 별도로 검증한다. 지역번호 plate는 추정 변환하지 않고 현재 전체 REVIEW를 HOLD한다.
- 후속 독립 검토에서 whitespace plate로 가격 검증 건너뜀·빈 집합 PASS·객체 key 순서 오판을 발견해 공통 plate key/빈 집합 HOLD/명시적 scalar tuple 비교로 수정하고 회귀를 추가했다. 세 수정은 Claude ANSWERED 재확인. 별도 inventory utility의 빈 집합 MATCH 잔여도 HOLD로 수정했다. 전체 check PASS. 운영 원천 실패는 테스트 통과로 대체하지 않는다.
- 남음: 운영 writer/소비처 월·연 거리 tuple 표현/정책 미확인 표시/기존 정책 자동 노출 방지, exact backup+적용 전후 readback, F01/F86·ERP.com·화이트라벨·Admin 소비처별 대사. 기존 RP031 withdrawal와 Sheet 원천 ingest 제외는 유지한다. helper/test 통과는 재노출 완료가 아니다.
- next_start_here: `docs/IANCAR-ONE-API.md`의 1차 사용자 결정 및 ONE job `--phase-one`을 따른다. 신선한 전체 source를 다시 검증하고 같은 sourceDigest로 적용안을 고정한 뒤 별도 운영 승인 경계를 거쳐 발행한다. 같은 대수라도 missing/extra/duplicate/status/rate mismatch 중 하나가 있으면 HOLD.

## 2026-09-30 손오공 사진 — 영업자 실제 경로 복구

### 최신 재검토 및 실행 경계

- 2026-10-01 사용자 직접 지시: 티카 픽업의 Google Sheet 이동 링크는 `tica_link` 원본 그대로 유지하고 관련 수정을 main에 병합한다. `sheetPlateLink`의 비픽업 갤러리 분기와 픽업 T카 분리는 회귀검사로 확인했다. 기존 `사진` 원천도 보존한다.
- Claude 좁은 재검토 본문/exit0/ANSWERED: `HOLD_RESOLVED`, F86 API 마스크·정규화·실제 마스크 모방 시험25개 독립 재현 PASS. 아래 재검토 대기 문구는 이전 이력이다. 최신 main 통합 후 전체1,107 PASS/14 SKIP, sheets25 PASS/build PASS. 운영 시트 readback은 병합과 별개로 아직 미검증이다.
- 최신 main의 RP031 old-Sheet ingest 제외와 snapshot withdrawal guard를 ERP PR546에 그대로 합쳐 보존했다. 티카·사진 변경을 이유로 다른 공급사의 HOLD를 풀지 않는다.

- Claude 최종 독립 검토는 사진 링크/토큰 왕복과 Kakao 관련 10시험을 확인했지만 F86 온라인 조회가 글꼴 증거를 누락하는 상류 결함을 찾아 engine `53b8c18e`를 HOLD했다. 운영 pin/apply는 실행하지 않았다.
- 상류 Data `bbe6df8d26531b9af9cdbe9b60f864ae4deab7b4`에서 API fields mask와 정규화의 글꼴 보존을 수정하고, mask를 실제 적용하는 F86 온라인 apply/readback/2회째 쓰기 0 시험을 추가했다. sheets 25 PASS, 전체 Vitest 1,045 PASS/14 SKIP, build PASS. 좁은 Claude 재검토 대기.
- 기존 bridge engine `99a27c90347579e5086b9a538e28e3384f31820f`는 위 정본을 manifest와 함께 재vendor했으며 photo audit에도 동일 origin을 전달한다. `check:sync`/typecheck PASS. ERP PR546 pin 후보 `00032075`는 같은 origin `https://freepasserp.com`을 명시한다. source-contract 24공급사/schedule-map PASS.
- Kakao 실제 구조 조회 API에는 아직 `vehiclePhotos` 생산자가 연결되지 않았다. PR43 도구의 `NOT_QUERIED`는 사진 없음이 아니라 미조회다. 응대 규칙은 기존 ERP 실제 갤러리를 우선 확인하도록 고쳤지만 master 채택/실제 세션 및 API adoption은 미완료다. Data reference 계약을 legacy shadow의 새 직접 Firestore 경로로 우회하지 않는다.
- 직전 승인 대상: F01/F86 손오공 차량번호 링크를 기존 ERP 전체 갤러리로 변경하고 자동 갱신에도 유지. F86에서 연결되는 ERP 상품 화면에는 판매 요금도 보인다. 이 범위를 확인받은 뒤 reviewed pin/준비 회차/정확한 ready_run_id apply/새 readback/실제 클릭을 수행한다. 승인 전 **운영 완료 아님**.
- 아래 기록의 `53b8c18e`/`6b86d655`는 이전 후보 이력이며 최신 후보는 위 두 revision이다.

- 목적: ERP에 이미 있는 사진을 다시 공급사에 요청하지 않고 영업자가 실제로 찾고 전체 갤러리를 확인하도록 한다.
- 증거: production run `36679486202`, snapshot `20260930065134865-67357865edf8`. 손오공 비픽업 41대 중 직접 차량사진 36대/805장, 폴더 링크만 2대, 직접사진/링크 미제공 3대. F86 `손오공상품 41대` 41행을 차량번호로 대조: 사진 칸이 빈 11대 중 8대는 ERP 직접 사진이 있다. 모든 36대 대표 URL HTTP200/image, 36개 ERP 공개 갤러리 링크 HTML에서 같은 차량 식별 확인. 표본 20장 실제 확대/전환 확인. 전체 805장 이미지 내용/최근 촬영은 미검증.
- 원인: 기존 sheet bridge `sheetPlateLink`가 `image_urls`를 무시하고 `photo_link` 첫 주소만 연결한다. 대표사진 PR493은 CLOSED/미병합이라 live에 대표사진 열도 없다. 카톡 최신 행동 정본에는 사진을 데이터 미제공/공급사 질문으로 포괄 열거한 부분이 있다.
- 변경: PR260 reference `vehiclePhotos` 계약 + 기계 시트 정본의 사진 탐색 규칙. 기존 pinned engine의 순수 링크 투영을 복구하며 새 writer/토큰/원천/다운로드 기능은 만들지 않는다. Kakao 기존 구조 조회/직접 응대 도구에 사진 상태 보존과 photo-first 규칙을 추가한다.
- Claude: 두 번 읽기 전용 독립 검토, 본문/exit0/ANSWERED receipt 확인. origin 하드코딩을 제거하고 실제 36대 링크 왕복을 확인했다. 과거 engine reader와 현재 deployed reader의 key lookup 차이는 실제 운영 응답으로 대조한다. 파일 다운로드 복구 권고는 2026-08-30 사용자 결정에 반하므로 반영하지 않는다.
- 추가 검증: 기존 engine vendor drift는 Data `52a11c5` 정본 재동기화와 manifest 해시 갱신으로 복구, 전체 `check:sync`/typecheck PASS. 같은 snapshot 62,008칸 비교에서 차량번호 링크 36칸만 변경/다른 칸 0건. 운영 API에서도 같은 차량 36대의 사진 URL 805개가 정확히 일치했다(805장 이미지 내용 검증을 뜻하지 않음). Kakao 사진 관련 10개 시험과 Windows 실제 fixture PASS; baseline master의 전체 시험 실패 52건은 별도 잔여로 유지한다.
- HOLD: 운영 pin/시트 변경 직전 승인과 새 F01/F86 readback, AI Ops master 채택 및 실제 세션 채택, reference API 배포/adoption. 최종 Claude 검토 대기. 전체 시험 baseline 실패를 이번 사진 변경의 PASS로 숨기지 않는다.
- next_start_here: engine `53b8c18e2c9143ace2c26f0349fc959d61a28b19`, 운영 pin 후보 `6b86d655`/ERP PR546 (`work/freepass/sonogong-photo-pin-20260930`), AI Ops `24538b3`/PR43을 이어서 검토한다. PR545는 기존 branch 규격 오류로 닫고 동일 수정 PR546으로 대체했다. 승인 질문은 F01/F86 손오공 차량번호 링크→기존 ERP 전체 갤러리와 자동 갱신 유지에 한정한다. 현재 운영 writer pin은 `e6727ff04fcf98380701fa6360c36f313e0e321f`다. 순수 코드/계약 테스트 PASS를 live 완료로 확대하지 않는다.


### 2026-10-11 18:42 수수료 90기간 해결안 / 검토결과 고정 v2

- 목적/정본: 대표 전체 상품 연결→main 통합→저장 재조회 오더. 기존 PR453 작업선만 재사용, main b7e519b를24f6dc9에 합침(양쪽 인계 보존). 구현 f353fad6a2326d256d29dc5df0fab0fe5273ea8e.
- 실제 DRY_RUN: 18:42:07 KST 기존 CatalogStore160상품568기간, 양쪽 KNOWN393→483/UNKNOWN175→85. 해결90=기본회사 구독64+대표확정1개월26. 금액변경99 중 기존확정9는 빌린카60개월 옛기간식→대표확정36개월 월료100/80. 운영 writes0.
- 근거 필요85: 신차 출고형태79, 기본6개월 미지원4, 보증금tier2. 해당36상품의 binding→원래RAW36/36 매칭; 최신head다름36, 최신RAW33매칭/3미매칭, 명시subtype/tier0. canonical정책문서0이므로 정책저장 담당의 ID/revision 인계와 조율하며 추정하지 않는다.
- 안전 보완: Claude ANSWERED/exit0의 계산코드 변경 미고정 지적을 반영. 기존 재산출 plan을 v2로 올리고 각 entry.expectedEconomicsDigest를 트랜잭션 안에서 재계산값과 대조해 쓰기 전 HOLD한다. oldv1/누락digest 거부. approvalRef 필수, 실행자는 서비스로 유지하며 검토·승인 근거를 감사·리비전 reason에 보존. changedOffers는 실제commit 수이며 readbackVerifiedChangedOffers를 별도로 반환한다.
- 새 비공개 plan: TEMP/period-economics-20261011-v2-candidate.json, policyDigest5be799d0cfe3e90533b9d2a2d72ac83c956977fdb1677a2f01c69e8a54c0ad34, planDigest5631ec012b90bc92101815e4a4aa8ab8d4e305e0462f8b4dc70228468dc6a534. 이전v1/bc9f5dd 계획 적용금지; before-image 보존. 코드 f353fad, 결과digest160/160 포함.
- 검증: build/architecture/data-access PASS, main병합후 관련227PASS; 보완후 전체2164PASS/16조건부SKIP+마지막계획거부추가검사 포함 recompute19PASS. 독립 재검토 ANSWERED/exit0: 결과digest/승인ref/변경분readback분리 충족, 치명결함없음. 죽은 product/model 되읽기 제거 및 READ-RUNTIME v2/approval-ref 정본 갱신을 반영했고, 지적된 v1 거부검사는 이미 recompute19에 명시적으로 존재함을 확인했다.
- 남음/next_start_here: 통합 담당에게 PR437 contracts/단일선 수용을 요청했으며 PR453 임의종료·가드우회·동시main병합0. 최종독립검토→같은PR453 exacthead 인계→통합mainSHA 확정→정책담당 동시writer 없음과 최신revision/inputDigest/planDigest 확인→기존 writer apply 및 전160행readback. main반영/저장/온라인소비처검증은 아직 미실행.


### 2026-10-11 1개월 기본 수수료 5% 청구전액지급

- 목적/정본: 대표 직접 확정 월 대여료5%, VAT별도, 청구 전액 지급. 기준 main 1e1ea6894def6bebd3abe4d231471f3153ffdfea, 기존 kakao-catalog-reference 수수료 엔진을 확장한다.
- 변경: 정책 sales-commission-2026-10-11. 기존 기본 기간표의1개월 청구/지급 각각5% 공급가액, VAT10%. 직접 결정 sourceRef와 기존 schema allowlist를 함께 반영했다. 개별 합의 및 공급사 특칙 우선, 아이카1개월 협의·스위치 구독·신차·미등록 공급사는 추정 확장하지 않는다.
- 검증: build PASS, architecture/data-access boundary PASS, 전체2152 PASS/에뮬레이터16 SKIP. 합성 월료80만원 양쪽공급가4만원/VAT4천원/합계4.4만원; precompute→stored read와 원본 비변경, 특칙/UNKNOWN 회귀를 확인했다.
- 남음: 운영 DB writes0, 재산출·저장·배포·소비처 전환 미실행. 정책 버전 갱신은 기존 저장값을 자동 재작성하지 않는다.
- 개발 증거: 구현 c0aca8dc538303e26f92c170c2cfda8406825d50, PR #453. core CI PASS. canon은 기존 PR #437의 contracts/ 선점으로 HOLD이며 우회·타작업 변경하지 않았다.
- 독립 검토: 첫 Claude REVIEW_TIMEOUT, 축소 재검토 ANSWERED/exit0. 개별·공급사 예외 우선 보존에 동의. 검토자의 기본회사 구독 제외 제안은 미채택: 원 지시는 재렌트 한정이 없고 2026-10-09 정본은 해당 회사 구독에도 동일 기본 기간표를 적용한다고 확정했다. 기존 기본표 적용범위만 유지하고 별도 구독 특칙에는 확장하지 않았다.
- next_start_here: 이 변경 PR의 고정 head와 CI/독립 검토를 확인한 뒤, 기존 recompute 엔진의 비공개 before-image/digest 계획으로 운영 적용 차이를 검토한다. 직접조회 PR451과 겹치는 엔진 변경은 없다.


### 2026-10-11 ERP5 사진 전용 등록 / 비공개 Data 읽기 서비스 배포 영수증

- 대상/실행 구분: PR454 구현 head `72330ad8db6e35f994c20b2a15717b406315c0d2` → merge `8432146313fb156e4d4b44e2ce124c15878fcf37` → PR455 문서 merge이자 실제 배포 source `b5d738c12f5d0d4da302c5a3a8d425ea4f1ba7d1`. 이전 이력의 미실행0은 당시 상태이며 이번 실제 영수증과 구분한다. 원천·시트·업무 DB 쓰기0, Data01 IAM 변경0.
- root 정상 Chrome 등록 영수증: `freepass-data-consumers` 신규 numeric version4 저장/1·2·3·4 enabled/기존 버전 비활성화 미선택. version3의 기존12 entries 원문 prefix 동일 보존 + `erp5-public-media`/`erp-public`/단독 `photos` entry1개, 총13. 전체 병합 정본 parser 검증 PASS, 신규48byte 난수/기존token 중복없음. ERP5 Production sensitive `ERP5_DATA_PHOTO_TOKEN` 저장 성공 alert/마스킹 metadata를 root가 확인했고 preview/dev 변경0. 원문값은 Data01가 받지 않았으며 root browser receipt를 Data01 자체 관측으로 확대하지 않는다.
- root 보고 보안 사건 메타: 기존 value 창 닫기 직후 stale DOM 응답에 이전 원문값이 포함됐다. 이후 원문 출력 차단/새token 출력0, 임의 기존 credential 회전·삭제0. 따라서 전체 과정 비밀 출력0이라고 주장하지 않는다. 이 기록에는 값·hash·header·원문 배열이 없다.
- Data01 실행: 직전 remote main `b5d738c`/동시 deploy없음/기존 repo pin3·Iancar1·서비스/SA 재확인 후 repository VARIABLE `FREEPASS_DATA_CONSUMERS_SECRET_VERSION`을4로 저장·get4 확인. main 정상 [deploy run38127687816](https://github.com/freepass-creator/freepass-data/actions/runs/38127687816), job114435382175, workflow_dispatch 18:14:58 KST, SUCCESS. [Issue209 비밀 없는 활성화 영수증](https://github.com/freepass-creator/freepass-data/issues/209#issuecomment-6107499101) 18:16:35 KST.
- 실제 배포 검증: image `asia-northeast3-docker.pkg.dev/freepasserp5/freepass-data/freepass-data-read:b5d738c12f5d0d4da302c5a3a8d425ea4f1ba7d1@sha256:0fb92cee22bf8aa5c8e793cdffc8f58ba3fccf1ceb022db18b33539e64215494`, 당시 serving revision `freepass-data-read-00025-6lx`, Ready True, canonical URL `https://freepass-data-read-njl7veujva-du.a.run.app`. 정상 workflow readiness 단계가 새 revision100% traffic과 service template의 image·runtime SA `freepass-data-read-runtime@freepasserp5.iam.gserviceaccount.com`·consumer secret version4·Iancar `freepass-data-iancar-one-api`1·concurrency8·비공개 IAM을 되읽어 assert PASS. consumer resource NAME은 해당 readiness가 assert하지 않으며 serving revision 자체 describe도 수행하지 않았다. 이 두 항목은 당시 독립 확인 HOLD이며 template 검증과 구분한다. 인증 없는 요청403, 기존 erp-com 인증 compatibility200 및 schema 검증 PASS. 증거는 GitHub Actions 실제 metadata 조회/assert와 활성화 영수증이며 Data01 직접 Chrome Run 재조회가 아니다.
- 후속 운영 상태: [run38127904472](https://github.com/freepass-creator/freepass-data/actions/runs/38127904472)는 source `1067fae21fa19d8e3f284884e182a20445bc894e`, workflow_dispatch 18:18:32 KST, actor/triggering_actor `freepass-creator`, 18:20:17 KST SUCCESS. Data01 실행이 아니다. 00 후속 확인 영수증에 따라 B3Q Data 지휘 채팅 `01a0e3f6...`가 해당 방의 사용자 “적용해” 지시로 실행한 것으로 확인됐다. GitHub 계정명만으로 실행 채팅을 식별한 것이 아니다. root의 18:20 KST 실제 Run 화면 영수증은 `freepass-data-read-00026-h5s` latest traffic100%, 이전00025 traffic0%, digest `sha256:1792d175e7b6fbad785f91ca6a2c69c4d6a45810eab7e34b02f742f318a0dc88`, 실제 revision consumer `freepass-data-consumers:4`/Iancar1/runtime SA `freepass-data-read-runtime@freepasserp5.iam.gserviceaccount.com`/concurrency8/8080/entrypoint/volumes0/CloudSQL0 확인이다. 이전 NAME·revision 자체 refs 확인의 빈틈은 이 후속 root 관측으로 해소됐으며 과거00025의 검증 범위를 소급 확대하지 않는다. 이 실제 관측은 root 출처이며 Data01 직접 화면 확인이 아니다. 00025 성공을 현재 serving 상태로 표현하지 않는다. 배포 workflow의 push 조건은 main의 `.github/read-runtime-deploy.trigger` 변경뿐이며 NEXT 단독 변경은 자동 배포 조건에 해당하지 않는다.
- 복구 기준/남은 HOLD: root의 등록 직전 fresh receipt `00024-w6g`/traffic100/consumer3·Iancar1/image `sha256:1357532c824e1bce7d977b87ee337dd1cf928723148ddfb6736cd524177e001c`는 직전 복구 기준이다. rollback 실행0, 기존secret·SA·IAM삭제0. Data 비공개 읽기 서비스 배포 검증은 완료했지만 새 소비자 실제 STS/manifest/사진index0..23/MIME·bytes·전체앨범/ERP5 생산 후보·cutover는 root의 별도 후속이며 검증 완료 전 HOLD. 롯데 표본 ***2364의24장은 이안카 사진 전용 소비자 성공 증거가 아니며 `/eancar/api/vehicles/***2364` 404는 공급사 경계 차단으로 구분한다. 현재 ERP5 이미지 URL의 ERP4 의존 해소를 이 배포로 선언하지 않는다. 20의 독립 검토는 이 영수증 정합성 검토이지 자체 live 재관측이 아니다.
- 실제 사진 요청 HOLD: root의 고정 Cloud Run 로그 09:19:20–09:22:00Z 관측에서 신규 소비자의 ***8099/***8161 manifest GET은 각각09:19:36.192Z/09:21:35.082Z HTTP404였다. manifest 성공0이며 롯데/Drive fallback 사진 수는 성공 증거가 아니다. 정적 코드상 photos route와 consumer-server 연결은 존재하고 products.doc(productId)를 exact 문서ID로 읽는다. 차량번호와 문서ID 일치, 안전 응답 code, 공개 RP031/사진 검증 조건 중 실제 실패 원인은 미확정이며 원천 재조회 없이 기존 증거로 구분한다.
- 병렬 후속 검토 통합(10 미디어·12 API·20 런타임·21 독립 권위): 네 지정 비공개 작업 artifact의 JSON 형식 확인 및 기존 코드·문서 검토를 취합했다. 통합 기준 main `9383bfb59169dc4d1cc36a2dd61f474b407d1d71`, 기존 문서 merge `b7e519bcfd6561df2216b8ae307a98c02139a569`, 실제 운영 source `1067fae21fa19d8e3f284884e182a20445bc894e`를 분리한다. [기존 사진 확인 규칙](NATIVE-SOURCE-COLLECTOR.md)은 b7에서도 존재하며 해당 문서 최신 변경은 `67a372e2bfe2f81f63e962753918697de9891703`; ONE 차량 ID·번호 검증과 사람의 사진 내용 확인은 독립이다. reader가 확인자·방법 문자열 및 UTC 시각을 검사한다는 사실은 확인자 자격·비공개 근거 실재를 입증하지 않는다. 새 테스트·live GET·사진 열람·등록·원천 쓰기·배포0인 정적 검토이며 persistence/사진 cutover 증거가 아니다.
- 진단 정정/범위: root의 기존 exact doc `***8099` 단건 관측에서 존재/RP031/listable/가용·선점/ONE ID·번호 존재/withdrawal absence가 확인됐으므로 초기 공개 조건 누락 가설은 철회한다. `***8161`은 기존 관측의 문서 존재 외 조건 미확정이다. `photo_original_refs`의 제한된 화면 미표시는 UNKNOWN이며 ABSENT나 verification 실패 확정이 아니다. 두404의 안전 응답 code 미확보로 route/domain/ONE 응답/철회 재검사 중 실제 실패 단계는 미확정이다. manifest 성공0건을 사진0장으로 바꾸지 않는다. 현재 code fix 필요 미확정; 기존 승인 근거의 공식 shape와 mapper 불일치가 입증된 경우에만 00가 최소 hunk owner를 지정한다.
- 실행 가능한 최소 후속/HOLD: 00가 기존 비공개 사람 사진 확인 근거 보유자와 실제 확인자를 연결하고 적용 ONE API·정확 사진집합/버전·실제 검수 방법·근거 위치/버전·확인자·UTC 시각을 확인한다 → 10 미디어와 21 권위 검토가 근거/차량 연결 범위를 확인한다 → 기존 정식 writer의 exact revision·지원 schema/대상 필드·동시변경 guard·typed 백업·복구 계획을 확인한다 → 필요한 데이터 변경에 대한 별도 승인 후 지정 단일 writer만 적용·새 되읽기를 남긴다 → root 단독으로 신규 manifest와 전체 승인 범위 index/MIME/bytes/반대 권한/변경·철회 동작을 검증한다. 검색한 src/scripts/contracts/.github에는 확인 기록 등록 writer를 찾지 못했고 외부 절차 존재는 미확정이다. 일반 가격 정정기·범용 Firestore 쓰기·과거 photo publisher를 현행 등록 경로로 추정하지 않는다. 근거 또는 writer 미확정이면 해당 단계 HOLD; marker·가짜 Drive ref/hash 발명·게이트 완화·Drive fallback·새 source GET0. runtime rollback 후보00024/consumer3는 현재 ERP5 새token과 후속 변경 영향 검토 및 별도 승인이 필요하며 실행0이다.
- next_start_here: root가 정상 server 인증 경로에서 신규 소비자 manifest·bytes 및 권한 반례를 확인하고 ERP5 실제 소비 검증을 이어간다. 새source 조회·범위 확대·누락값 추정·추가등록 없이 source SHA→run→digest→revision/pin→개별 소비처 readback을 결속한다. 공유 checkout NEXT 역할지도 dirty와 다른 PR 원본은 계속 보존한다.


### 2026-10-11 ERP5 RP031 사진 전용 consumer 준비

- 목적/대상: ERP5의 ERP4 사진 인증 의존을 별도 Data server credential로 준비한다. main `1e1ea6894def6bebd3abe4d231471f3153ffdfea`, isolated branch `work/freepass-data/erp5-media-reader-20261011`; 이 기록을 포함하는 commit이 exact 구현 revision이다. PR437/451/453 및 공유 checkout NEXT 원본은 변경하지 않았다.
- 확정 계약: 새 machine ID `erp5-public-media`, 구조상 `erp-public`, 명시 단독 `photos`와 기존 모든 소비자와 다른 service token. UI channel 등록·legacytoken 복사·appCredentials 확장은 없다. 사진 count/index 두 route만 기존 proxy로 제공한다. 다른 consumer 경로401, 자신의 catalog/compat/master/reference/fees/health/업무경로403이며 읽기 전 차단한다. 익명 public feed/quote 정책은 그대로다.
- 자원 경계: 기존 RP031 공개 ONE product predicate를 domain으로 옮기고 기존 export를 유지했다. dedicated reader는 RP031 공개 자격/검증/ONE 차량 연결을 확인하고 기존 Iancar source만 선택한다. 승인 Drive·다른 공급사 fallback0; count/index의 source 연결/철회 recheck와 성공 감사 후 전송 직전 revalidate를 유지한다. 기존consumer의 승인 Drive 사진/채널ID형식 계약은 보존되며, 부재한 channel-provider fence가 새로 보장됐다고 주장하지 않는다.
- 검증: 관련3 suites149 PASS, 전체147 suites2158 PASS/16 skipped; arch/access/build PASS, standards exit0/PARTIAL. 12 계약·19 인증 읽기 검토 초기 hunk PASS; 성공감사 중 철회/count·bytes404, 성공감사 저장실패503/no bytes 추가 회귀 포함. 전체 회귀 및 원격 CI의 exact-head 결과는 해당 PR 영수증을 따른다.
- HOLD/next_start_here: 별도 운영 owner가 token 발급·Secret version/pin·runtime 배포·ERP5 server env·RP031 실제 count/image readback을 승인·실행해야 한다. code TESTED를 DEPLOYMENT/CUTOVER VERIFIED로 확대하지 않는다. IAM/Firebase target/DB·시트·source writes/등록/스케줄/운영배포0. 재시작은 `docs/ERP5-CONSUMER-RUNTIME.md`의 사진 전용 준비 절과 최종 PR commit/CI를 확인한다.


- Git 통합 완료: [PR454](https://github.com/freepass-creator/freepass-data/pull/454) 검토 head `72330ad8db6e35f994c20b2a15717b406315c0d2`를 보존하여 main `8432146313fb156e4d4b44e2ce124c15878fcf37`로 병합했다(2026-10-11 17:49:52 KST). 01 GitHub 재조회와 fetch로 확인했으며 merge 자체로 Data 배포는 실행되지 않았다. 검토 head Core [38123504724](https://github.com/freepass-creator/freepass-data/actions/runs/38123504724), Canon [38123504871](https://github.com/freepass-creator/freepass-data/actions/runs/38123504871) SUCCESS. 관련149/전체2158 PASS·16 SKIP은 01 로컬 실행, 12·19·14는 독립 계약/인증/transport 검토로 구분한다.
- 실행 직전 기존 Run 관측은 **root의 17:53 KST Console receipt**이며 Data01 자체 live 조회가 아니다: `freepass-data-read`, project `freepasserp5`/number `110304297079`, region `asia-northeast3`, resourceVersion `AAZdg50nCQA`, generation24, latestReady/latestCreated `freepass-data-read-00024-w6g`, traffic 해당 revision100%/latestRevision=true/다른 traffic·tag0. image `asia-northeast3-docker.pkg.dev/freepasserp5/freepass-data/freepass-data-read:c2ccd609915449f1d6c6854bf7639011f03e1717@sha256:1357532c824e1bce7d977b87ee337dd1cf928723148ddfb6736cd524177e001c`; runtime SA `freepass-data-read-runtime@freepasserp5.iam.gserviceaccount.com`; env refs `FREEPASS_DATA_CONSUMERS_JSON → freepass-data-consumers/key3`, `EANCAR_ONE_API_KEY → freepass-data-iancar-one-api/key1`; Ready/ConfigRoutes True, canonical status URL `https://freepass-data-read-njl7veujva-du.a.run.app`. 기존 private 인증/IAM checked/public unchecked/custom audience none을 root가 보고했다. 서비스별 ports/args/creationTimestamp/volume 메타의 추가 확인은 미완료이며 미래 rollout 시점의 현재성은 다시 고정해야 한다.
- IAM 설치·되읽기 완료는 root receipt로만 인계한다. root의 읽기 SA·3개 permission custom role·default DB 조건 binding·WIF·서비스 한정 invoker 작업과 Data01의 Git 통합을 혼동하지 않는다. Data01 IAM 실행0이며 비밀값 조회·재생성·다른 runner 인증 복사0.
- 현재 운영 상태: 신규 photos token/Secret version/운영 pin/ERP5 민감 env 저장/Data 신규 배포/실 STS·manifest·bytes 검증/cutover 모두0. ERP5 전용 transport는 count 계약 준비만 확인됐고 실제 생성 이미지 URL/bytes는 ERP4 `/api/img` 의존을 유지한다. index 준비 코드·CI PASS를 ERP4 매체 의존 해소나 실24장 검증으로 확대하지 않는다.
- UI 실행 제약: Chrome4/영협/tab1287946718 inventory는01 확인했으나 `getTab`은 root 활성 browser session 소유로 인수를 거절했다. root는 정상 markHandoff 호출 후 release API 부재/active turn 종료 전 claim 불가를 보고했고 실제 Secret 등록 폼 준비를 맡았다. Data01 browser 재시도·우회0. 도구 반환 `Computer/Browser Use Confirmation Policy`의 Hand-Off Required 원문은 “Changing a password or other authentication credential: Ask the user to take over before any new credential is entered, and have them complete the entry, confirmation, and submission steps themselves.”이며 새 security-sensitive 접근 생성은 “Confirmation Required at Action time”, 사전 승인에도 필요하다고 명시한다. 이는 기존 대표 지시 부족 판정이 아니라 tool 경계다. 실제 새 credential 입력/확인/제출은 사용자 단계로 준비·인계하며 지금 실행 완료로 선기록하지 않는다.
- 후속 단일 실행: root의 정상 UI 사용자 단계 및 브라우저 인계 후만 Data01가 승인된 metadata/pin/private rollout을 수행한다. 전체 기존 consumer 배열·token을 출력 없는 메모리 비교로 보존하고 exact media entry1개만 추가, 정상 새 numeric Secret version과 실 runtime 참조를 고정한다. ERP5 production `ERP5_DATA_PHOTO_TOKEN` sensitive env 한 항목의 정상 입력 경로만 별도 합의됐으며 root가 이후 env/deploy 검증을 소유한다. rollback은 실행 직전 확정한 기존 전체 traffic/revision/tag와 변경한 exact 기존 pin 복귀이며 기존 secret/SA/IAM 삭제0. 현재 문서 기록은 운영 실행이 아니다. 공유 checkout NEXT 역할지도 dirty와 PR437/451/453 원본은 보존했다.

### 2026-10-11 단일 제공자 연결 규격 고정 — PR448 후속

- 사용자 결정: 연결 규격을 정하고 Data가 제공한 값을 소비처가 읽는다. 목적은 그림자 서버에 두 번째 수수료 계산을 추가하는 것이 아니다.
- 대상 revision: PR448 `83118e75ac2223e34b2a2f759c4475a25abd5f5e`의 기존 금액 개발선/checkout을 이어서 사용했다. Academy document READY; 루트 dirty 문서와 다른 작업은 보존한다.
- 변경/정본: [기간별 상품 경제조건 연결 규격](READ-RUNTIME.md#period-economics-connection)에 기존 endpoint·schema·소비처별 권한·같은 기간 행 필드·출처·UNKNOWN/null·실패 처리를 한 곳에 고정했다. 새 계약 JSON·API·엔진·운영 데이터는 만들지 않았다.
- 검증/남음: 기존 gateway/reference/compat 코드와 schema 및 ai-ops 기존 reader의 `erp-public` 검증을 대조하고 diff 검사 PASS. Claude 실제 ANSWERED/exit0는 기존 경로·권한·금액 필드·쓰기/노출 금지에 동의했고, 서버 내부 observations 배열과 HTTP sourceSnapshot의 혼동을 지적하여 정정했다. 로컬 그림자 공개 가격표와 정식 내부 reference는 다른 계약이다. PR만 유지하며 운영 배포·scope 등록·소비처 변경·실제 readback은 미실행이다.
- next_start_here: 위 연결 규격을 기존 조회·소비처 담당이 적용한다. Data 배포/권한 게이트와 소비처 endpoint 변경을 따로 확인한 뒤 원천20개 대사 및 권한 거부를 확인한다. 정산 조회를 상품 가격표로 대체하지 않는다.

### 2026-10-11 원천 가격행 기간별 청구·지급 연결 — PR만

- 목적: 차량번호로 조회하는 기존 원천 상품행에도 월대여료·보증금·청구(공급사→FreePass)·지급(FreePass→영업채널)을 함께 제공한다. 기존 legacy `offers.priceTerms`의 수수료 누락을 전제로 하지 않는다.
- 대상 revision: base main `f5e931889749ec869ae4b996725cc22aa8bf5784`(PR447), 코드/검증 `a97e0d55a9feb382de593dc79217884a7e87a8e1`, 단일 후속 branch `work/freepass-data/period-billing-payout-read-20261011`. 기존 금액 checkout 재사용, academy development READY. 원래 루트의 dirty 문서2개는 보존했다.
- 변경: 기존 source-row projector/수수료 엔진/ERP adapter/공유 reference schema를 확장했다. 입력 미확정은 UNKNOWN/null이며 rent0을 수수료 계산에 사용하지 않는다. 가격·공급사 RAW 메타데이터 출처와 원천 identity/publication HOLD를 보존한다. 새 요율·엔진·정산 저장·사람 입력 덮어쓰기 없음.
- 검증: 최신 RAW/후보175행·678조건, 양쪽 각각 CALCULATED545/UNKNOWN133. UNKNOWN 사유1/93/35/4와 상세는 [기존 런타임 기록](READ-RUNTIME.md#실측--구현-검증--2026-10-11)을 따른다. seed20261011 표본20차번/73기간의 RAW 재정상화→기존 엔진→카카오/내부 AI/ERP 로컬 인증 gateway 응답 대조0차이. 원천 head 재조회 동일, 공개 Git 원문·차번·시트ID·토큰 추가0.
- 검증: 전체2,147PASS/16조건부SKIP(`--maxWorkers=2`), build/arch/data-access/diff check PASS, standards33schema/15검사 PASS·profile PARTIAL 유지. 첫 전체 runtime5초 timeout1건은 재실행 통과. 최종 공급사 참조 정정 후 관련239PASS, 총괄 독립239PASS/RAW mapping 확인. Claude 실제 ANSWERED/exit0 검토의 유일 공급사 출처 블로커를 정정했다. 담당의 설계/추가 검토 TIMEOUT2회는 통과로 세지 않는다.
- 남음: 신규 운영 배포·COLLECTED grant·실제 소비처 readback·계약 수수료 확정은 미실행이다. CALCULATED는 확정금액이 아니다. ERP guest의 null 보증금→0 변환은 후속 cutover HOLD이며 이번 Data 변경 범위 밖이다. 이번 승인은 PR까지만, 머지/배포 금지.
- next_start_here: 같은 PR exact head/CI → 별도 사용자 승인 후 고정 이미지·grant·각 소비처 실제 readback. UNKNOWN133은 실제 공급사/계약 근거를 확보해 기존 엔진 입력으로 해소한다. private 표본과 실행 집계는 Temp에만 보존한다.

### 2026-10-11 공통시트 전체 상품행 / 원자값 조회와 ERP 입력 대응

- 목적/정본: main `4b0690ed634dc188d168033a66b87b67338847e9` 위 단일 work. 기존 sourceStore current head/RAW/candidate가 정본이며 products-only 조회로 번호 미정이 빠지는 문제를 연결한다. Academy READY, reuse `COMPOSE_OR_EXTEND`; 새 reader/컬렉션/서비스/정책문서 없이 기존 gateway·projector·strict schema·테스트 확장.
- 변경: 원천행 상품은 `data` 일반 결과에 포함한다. `sourceObservationId` exact lookup과 현재 행 `productId` lookup, supplier/model/기간/금액/보증금 필터가 같은 조건행을 검사하고 모든 형제 조건을 보존한다. 원문 모델명 fallback은 조회/표시 전용이며 정제 maker/model HOLD를 풀지 않는다. 응답·감사 digest에 원천행/원자값/coverage를 포함한다. photo 처리는 legacy product만 실행한다.
- ERP 출력: 명시 grant의 `erp-com/catalog-compat?sourceScope=COLLECTED`는 기존 `data.products` Record map에 allowlist adapter로 원천행 상품을 전달한다. 기본 요청·화이트라벨·미grant는 원천 RAW를 읽지 않는다. `_source_row_product`는 typed 원자/출처/정제 상태용이고 원문 payload 전체가 아니다. 원문 `출고협의/출고불가`를 그대로 보내며 Data의 정제 신원 HOLD를 공급사 판매상태로 치환하지 않는다. default/public/feed 노출·ACTIVE는 변경하지 않는다.
- 실제 스냅샷 읽기/로컬 변환: observed `2026-10-10T22:00:12.027Z`, RAW175/candidate175/상품행175, exact 관측175/175·현재 행175/175·전체 행손실0·compat175/175·조건손실0. 렌트존8상품/레이2상품/ZERO1상품. 74입력 열 출처 coverage/행당79원자(기간별 보증금 별도)이며 자유문장6열은 값 비공개+사유. RAW에 없는 등록탭은 빈 탭/누락 확정이 아니라 미관측 상태로 남긴다. 신규 RAW/정제 저장0.
- 실제 ERP pinned `b5462911390020b11345e779f85edecba31318d9` 29개 모듈을 읽기 전용 메모리 로더로 실행: 175행 compat 입력, 렌트존8행/레이2행, 기존 판매목록 predicate는 렌트존4/레이2다(출고불가4행은 기존 규칙으로 제외). 레이48/60개월 대여료500000/460000, 보증금500000 또는 명시ZERO0 그대로 확인. 이는 오프라인 실제 함수 검증이며 운영 GET/브라우저 cutover 증거가 아니다.
- 남음/next_start_here: exact PR/Claude/CI/main 영수증 확인 후 운영 owner가 기존 read 서비스 배포와 kakao-ops/erp-com의 필요한 COLLECTED 등록만 별도 승인한다. ERP 실제 소비자가 인증된 내부 전건 경로에서만 sourceScope를 요청하고 typed source-row/UNKNOWN·HOLD를 처리해야 한다. 일반 ERP priceList는 unknown deposit/fee를 0 기본값으로 만들 수 있으므로 원천 typed 상태를 확정금액으로 오해하지 않는다. 최신 시트 전수 대사, 미관측 탭 판정, LIVE 전건175·렌트존8·레이2 GET과 실제 UI는 미실행. DB/IAM/Secret/운영 배포/외부 ERP 파일 수정0.

### 2026-10-11 reference productId 정확 단건 조회 — 코드 통합 / 운영 별도

- 목적/기준 revision: `c45ba9829ea1b61bcd25ff4280acf4e014f261c6`. 기존 catalog-reference/internal-ai-reference 필터·typed 계약·queryResolution·회귀만 확장한다. Academy development READY / reuse COMPOSE_OR_EXTEND, 새 reader/모듈/정본 없음. 접수 PR445의 admin gateway 수정은 건드리지 않는다.
- 변경: 응답의 완전한 `productId` 문자열만 정확 일치한다. 원천 ID·차량번호·공급사/RP 코드·external ID를 대체 키로 추정하지 않는다. 미존재는 빈 목록/NO_MATCH, 중복은 다른 조건으로 좁혀도 HOLD, 공급사·차량번호 identity 충돌은 빈 목록/HOLD. 기간조건 미일치는 NO_MATCH이며 모든 형제 오퍼/기간행과 원문 상태는 보존한다. 기존 인증과 COLLECTED grant 차단 유지.
- 현재 운영 분모(2026-10-11 07:12~07:13 KST 읽기): 원천 products 문서 1,776 / LISTABLE 응답 475 / 정상 상태 필터 제외 1,301, ID별 누락·불필요 포함 0, 원천 가격맵 없음 52 / 가격행 15,054 / 응답 조건 5,193. 전체 응답 로컬 대조에서 차량번호 유일 매칭 475이며 개별 HTTP475회 검증은 아니다. COLLECTED는 배포됐으나 grant=false·HTTP403, 기존 운영 productId query HTTP400. 전체 REFERENCE_ONLY/HOLD이며 공급사 전체 재고 분모나 실제 원천 freshness 증거가 아니다.
- 검증: 관련 219 PASS, 전체 maxWorkers=2 Vitest 2,138 PASS / 조건부 16 SKIP, build·architecture·Data Access boundary PASS, standards 33개 schema/15 PASS(기존 PARTIAL), 로컬 read-runtime smoke 13 PASS. 정확 일치·외부코드/부분 ID 비추정·입력 불변·중복/충돌 HOLD·기간 미일치·형제행 보존, 두 HTTP 경로의 계약·인증 전 reader 차단·unknown 빈 응답·COLLECTED 미grant403/명시 grant의 missing 조건 HOLD 회귀를 포함한다. 현재 읽기 전용 응답을 새 로컬 필터에 넣어 LISTABLE475/475·로컬 COLLECTED1776/1776 ID 정확 매칭 및 전체 row/형제행 손실0·invalid ID0을 확인했다. 전체 projector는 운영 응답의 기존 F04 정본 연결을 메모리에서 재사용했으며 로컬 환경 누락을 운영 장애로 세지 않는다. 이는 새 HTTP 운영 배포/전건 실조회 증거가 아니다. 최종 exact head·Claude·CI는 이 작업 PR 통합 영수증에 고정한다.
- 남음/next_start_here: 코드 main 통합 이후 별도 승인 배포와 productId HTTP 전건 검증이 필요하다. COLLECTED 권한 확대, 실제 Kakao 소비자 연결, 사진 실측/reader 연결, RAW apply, Canonical/ACTIVE와 접수/계약 상태 연결은 별도 작업이다. DB·IAM·Secret·배포·외부 저장소 변경 없음. 현재 운영 `c2ccd609` / `00024-w6g`와 코드 main을 혼동하지 않는다.

### 2026-10-11 private read 배포 — 기존 권한 유지 / 별도 cutover 없음

- 목적/승인: 사용자 `ㄱㄱ`로 최신 private read 서비스 배포만 승인했다. Academy operations/document READY. 코드 정본 `c2ccd609915449f1d6c6854bf7639011f03e1717`, 기존 운영 `050e382` / `freepass-data-read-00023-fhl`을 복원 기준으로 보존한다. 원래 dirty 문서는 수정하지 않고 별도 인계 worktree에서 기록한다.
- 배포 영수증: [run 38089799739](https://github.com/freepass-creator/freepass-data/actions/runs/38089799739) SUCCESS, exact `c2ccd609`, `freepass-data-read-00024-w6g`, image `sha256:1357532c824e1bce7d977b87ee337dd1cf928723148ddfb6736cd524177e001c`, Ready=True / traffic 100%. 기존 runtime SA·env·consumer Secret version 3·Iancar Secret version 1 유지, IAM binding 멤버 확대 0 / allUsers 0.
- 검증: 총괄의 exact revision build·로컬 read-runtime 13 PASS, 전체 기본 병렬 테스트 timeout 1건 발생 후 해당 8개 단독 PASS 및 maxWorkers=2 전체 2,133 PASS / 조건부 16 SKIP. Claude 공식 session 48852는 본문+ANSWERED+exit0, 차단 없음. 배포 workflow의 미인증 403 / ERP compat 인증 200 PASS. 배포 전 Kakao reference 200·475개 / REFERENCE_ONLY·HOLD, COLLECTED grant=false.
- 배포 후 실조회: 총괄 session 88822 exit0, HTTP200·475개 / REFERENCE_ONLY·HOLD. 손오공 140·이안카 94·오토플러스 32개, 각각 대표 차량번호 HTTP200·matches1·기간조건 10/32/4개·색상 존재. 각 공급사 응답과 해당 차량번호 응답의 전체 offers/terms JSON 동일. 손오공/이안카 사진 상태 URLS_PRESENT 24/51개, 오토플러스 LINK_ONLY·사진 URL 0개. ZERO 조회 HTTP200·31개/invalidZeroTerms0, UNKNOWN HTTP200·18개, 미승인 COLLECTED403·불완전 차량번호400. 이는 응답 조회와 표기 검증이며 전체 원천 freshness·사진 속 실제 차량 identity·Kakao 소비자 연결 검증은 아니다.
- 남음: 이 배포는 실제 Kakao 소비자 코드 수정, Drive 사진 reader 자동 연결, 공급사 RAW apply, Canonical/ACTIVE 발행, COLLECTED grant 또는 내부 AI 계정 등록을 완료하지 않는다. DB·IAM 확대·공개 설정·외부 저장소 변경은 승인 범위 밖이며 수행하지 않았다.
- next_start_here: 현재 운영 revision/image와 위 run 및 session 88822의 비식별 post-readback을 먼저 확인한다. 코드 인계 문서가 main에 병합되어도 운영 image는 `c2ccd609` 그대로다. rollback은 기존 ready revision으로의 traffic 복귀이며 필요 시 별도 운영 판단으로 실행한다.

### 2026-10-10 폐기된 pre-ONE 배달기의 미호출 실행부 제거

- 목적/기준 revision: `7ef04a90ab2ee2d54f18b8b9c5d30cae5d20d000`에서 폐기된 배달기의 혼동 가능한 dead 실행부를 제거한다. Academy development READY, 새 자산 없음.
- 변경/참조: `scripts/data-delivery-owner.mjs`의 정의만 있고 호출/export가 없는 `historicalMain()` 및 그 함수만 쓰던 `command()`와 child-process/파일쓰기 전용 import를 삭제했다. `shared-sheet-daily.yml`이 실제 import하는 `assertCurrentSharedSheet`, 테스트용 exports, CLI `RETIRED` fail-closed는 변경하지 않는다. 기존 이력·dashboard 갱신·원문·dirty·미병합 작업 보존.
- 검증: delivery 회귀 15 PASS(현행 시트 binding·기존 exports·3종 CLI 차단·dead 외부 명령/파일쓰기 경로 부재), 전체 Vitest 2,133 PASS / 외부환경 조건부 16 SKIP, build·architecture·Data Access boundary PASS, standards 33개 schema/15 PASS(기존 PARTIAL), diff check PASS. 최종 exact commit·CI·Claude 결과는 이 작업 PR의 통합 영수증에 고정한다.
- 남음: `source:iancar:direct`는 원 ERP inventory/parity/RAW, `source:iancar:one`은 ONE 요금/조건/사진/sync/restore로 권한이 달라 유지한다. 운영 `050e382`의 dead 함수도 미호출이며 운영 image·workflow·IAM·DB·ACTIVE 변경 0회.
- 복원/next_start_here: 폐기 commit revert로 코드 복원 가능하나 폐기 배달기 재실행 권한은 없다. 현재 main과 PR 검증을 확인하고 다음 후보도 실제 책임·참조와 운영 의존부터 대조한다.

### 2026-10-10 폐기된 AutoPlus 1회성 보정 실행코드 제거

- 목적/기준 revision: `67a372e2bfe2f81f63e962753918697de9891703`에서 이미 2026-09-29 적용·퇴역한 보정기의 혼동 가능한 실행 입구를 제거한다. Academy development READY, 새 자산 없음.
- 변경: `repair:autoplus-policy` npm 명령, job, Firestore adapter, 퇴역 전용 assert 및 boundary의 해당 job/fieldDelete 예외만 삭제했다. 일반 정책 invariant·제품 범위 검사와 applied run ID는 보존한다. 새 대체 보정기는 없다.
- 참조/운영: 두 삭제 파일의 호출은 해당 npm/job과 퇴역 테스트뿐이다. `050e382` 운영 read의 consumer-server 진입점은 이를 import하지 않는다. Docker는 새 build에서 src를 컴파일하며 host dist를 복사하지 않는다. 현행 shared-sheet workflow가 import하는 옛 delivery helper와 미병합 PR/원문/dirty worktree는 그대로 둔다.
- 검증: 정책 invariant·제품 범위 및 npm/job/adapter 입구 부재 8 PASS, 전체 Vitest 2,133 PASS / 외부환경 조건부 16 SKIP, build·architecture·Data Access boundary PASS, standards 33개 schema/15 PASS(기존 PARTIAL 유지), 실제 로컬 read-runtime smoke 13 PASS. 최종 exact commit·CI·Claude 결과는 이 작업 PR의 통합 영수증에 고정한다.
- 남음: 운영 image `050e382`는 변경하지 않으며 배포·DB·IAM·ACTIVE·외부 저장소 변경 0회. 현재 가격/정책의 RP binding 재발급이나 정정은 별도 작업이다.
- 복원/next_start_here: 이 폐기 commit의 revert로 코드만 복원할 수 있다. 복원하더라도 1회성 보정의 재실행 권한은 없다. 현재 main과 PR 검증을 확인하고 실제 미사용이 입증된 다음 후보만 이어서 폐기한다.
### 2026-10-11 렌트존 번호 미정 정제 차량번호 분리

- 정본 readback: `freepasserp5` 기존 SourceIngestionStore, source `shared-sheet:fa91e570d9bb9b3b0667451e`, run `run_61934839374a9d0d4f7d9b3164bc8487b587b680`, observedAt `2026-10-10T22:00:12.027Z`, COMPLETED. 렌트존 RAW 8/정제 후보 8 실제 저장 확인. 레이 원문 두 행의 보증금 KNOWN/ZERO와 기간별 대여료는 별도 보존되어 있다. 저장 누락으로 판단하거나 중복 저장하지 않는다.
- 변경: 기존 normalizer에서 번호 미정 placeholder는 optional `candidate.carNumber`에 넣지 않는다. RAW 값·관측 ID·PLATE_NOT_ASSIGNED·차종 충돌 및 master 미확정 사유는 그대로 보존한다. 정제 출력 변경을 구분하도록 ruleVersion `/4`→`/5`. 새 schema/reader/영구상품ID/행 병합 없음.
- 검증: shared-sheet capture/canonical 71 PASS, build/diff check PASS. 번호 미정 두 관측의 RAW 보존·ID 분리·REJECTED 유지·정제 carNumber 미설정 회귀. 운영 쓰기0, 배포0.
- 남음/next_start_here: 조회 담당은 저장된 REJECTED 후보의 확인된 기간별 조건을 원문 근거와 함께 표시하되 차량수/영구 상품 연결로 승격하지 않는다. 기존 저장 후보에는 placeholder가 남아 있으므로 조회 projection에서도 assigned 판정 후 미설정/null로 노출한다. 이 변경의 통합과 독립 검토 결과를 별도 확인한다.

### 2026-10-10 PR427 손오공 RAW 크기 안전장치 — 운영 전환 HOLD

- 목적/기준 revision: `4b9cca3172d23da94a90df98bcd8850b0bc44229`에서 첫 차량에 전체 목록 envelope가 집중되는 문제를 기존 PR427 범위에서 해소한다.
- 변경/재사용: 기존 RAW record·`prepareRawSourceBatch`·수집 job을 COMPOSE_OR_EXTEND. 원문 페이지별 분리와 적재 전 개별 문서 크기 차단이며 새 collection/schema/bucket은 없다. 차량 마스터 전용 archive는 공급사 RAW 보존 권한을 대체하지 않아 사용하지 않는다.
- 검증: 관련 80개 테스트와 build PASS. 합성 900대/9페이지의 합산 원문이 1MiB를 넘는 상황에서 페이지별 재조립 동일성과 초과 상세의 ingest 호출 0회를 확인했다. 이전 62/79개 테스트는 작은 fixture의 내용·승인 검사만 포함하여 합산 크기와 대규모 UTF-8 원문을 놓쳤다.
- 남음: 실제 공급사 수집·RAW 적재·배포·ACTIVE 전환 0회. 개별 페이지/상세 초과는 HOLD. 현재 RAW runtime은 normalize 미전달이며 rawCount는 페이지 포함 증거 건수다. 미래 정규화 소비자는 LIST_PAGE를 차량으로 처리하면 안 된다. 수정판 독립 검토/CI는 별도 확인한다.
- next_start_here: 수정판 exact SHA의 Claude 검토와 CI 확인 후 병합 담당자가 판단한다. 구버전 실제 폐기는 소비처 최신 경로 readback과 별도 운영 승인을 확인한 뒤 진행한다.

### 2026-10-10 손오공 ERP 읽기 포트 이식 — 코드/가짜 응답 시험, 운영 HOLD

- 목적 / 대상 revision: `work/freepass-data/sonogong-port-20261010`, 기준 `9e8ecd575edcbdd04b13a9eac6092443025f61b7`. 사용자 지정 작업 트리만 수정. 커밋·push 없음. main/Issue #24/PR 확인은 호출자의 사전 확인을 사용했다.
- 재사용: academy `READY`, `CREATE_NEW_JUSTIFIED`. 기존 손오공 RAW 어댑터·공통 수집 검사·SourceIngestionStore 적재 경로·보증금 규칙을 확장. ERP4 `origin/main` 읽기 로직의 인증/페이지/상세 계약만 이식하고 파일 토큰 캐시·덤프/차종/옵션 정리는 제외. ERP4는 수정하지 않았다.
- 변경: `src/adapters/sonogong-erp-reader.ts`, 기존 `supplier-source-capture.ts`, `src/domain/sonogong-deposit-comparison.ts`, `src/jobs/collect-sonogong.ts`, `tests/sonogong-erp-reader.test.ts`, `package.json`, `docs/NATIVE-SOURCE-COLLECTOR.md` 및 이 이력. `source:sonogong` 기본 쓰기 0, 승인 환경변수+`--apply-raw`+RAW_READY에서만 기존 적재. 부분 수집은 PARTIAL/HOLD이며 삭제·발행하지 않는다.
- 제한: 동시 1, 시작 간격 250ms, 요청 15초 timeout, 3회 백오프 재시도, 페이지 100/버킷·상세 총 1,000, freshness 1시간. 15분 주기 제안이며 예약 생성 없음. 원문 estimates 보존, 비교는 기간별 건수/구간만 출력한다.
- 검증: npm 오프라인 잠금 설치 후 손오공 20 + 기존 source-intake 17 PASS. architecture/Data Access 경계·standards 15·시트 106·build PASS. `npm.cmd run check`는 runtime smoke 12 PASS/1 FAIL (`uv_os_get_passwd ENOMEM`)로 중단. 독립 `node:os.userInfo()` 같은 오류 재현. 별도 shadow 10 PASS, dashboard 21 PASS, 전체 Vitest 1,954 PASS / 12 FAIL / 16 SKIP. 실패는 기존 tsx/사용자 정보·jq 실행 권한·로컬 서버 연결 경로이며 관련 시험/기대값은 변경하지 않았다. 전체 PASS 아님. 빌드된 CLI의 승인/계정 누락 차단 및 diff 공백 검사 확인.
- 남음: 계정 등록, 첫 실호출로 DAILY/응답 형태/원천 시각 계약 확인, 운영 RAW 저장·되읽기, 상품 칸 정리/발행 이관, 독립 검토. BLOCKED_NETWORK: 손오공 실호출·운영 되읽기·Claude 독립 검토.
- next_start_here: [손오공 이식/주입 절차](NATIVE-SOURCE-COLLECTOR.md#손오공-rp012-erp-읽기-이식--코드가짜-응답-시험-운영-hold-2026-10-10). 호출자가 환경 제약 없는 곳에서 전체 check와 검토를 마친 뒤 반영한다. 계정 등록 후 기본 읽기 → 비교 → 별도 승인 RAW → 되읽기 순서. ERP4 중단은 **Data 수집 첫 성공 + 매시 발행 이관 반영 + 2주 관찰** 충족 후 별도 실행.

### 2026-10-10 PR #419 반려 수정 — 차량사진 확인·응답 슬롯·미디어 검증 통합

- 목적 / 대상 revision: `work/freepass-data/vehicle-photo-proxy-20261010`, HEAD `dac29b00847b0ab77c191ff4d777db6ca09d7b52`의 깨끗한 작업 트리에서 사용자 지정 3건을 수정. academy:start READY. 새 파일 없이 기존 공통 계약·게이트웨이·시험을 확장했다. 커밋·푸시 없음.
- 변경: `photo_original_refs`의 차량사진 확인자/방법/시각을 필수로 하고 ONE·Drive 모두 count/원본/캐시 읽기 전에 독립 검사, 응답 직전 기록 재확인. ONE 전용 사진 근거는 현행 사진 문서에 확인 방법 값 형식만 정의하고 실제 근거는 사람이 작성한다. 게이트웨이 동시8 슬롯은 성공 감사와 실제 응답 전송까지 유지하고 finish/error/close에서 한 번만 해제한다. 미디어 크기·MIME·시그니처는 `consumer-output-contract.ts::validateVehiclePhotoMedia`로 통합하고 어댑터·reader·gateway가 호출한다. 사진 크기·동시성·TTL 상수의 중복도 제거했다.
- 바꾼 파일: `src/domain/consumer-output-contract.ts`, `src/api/consumer-gateway.ts`, `src/api/data-access-runtime.ts`, `src/adapters/iancar-one-api.ts`, `tests/consumer-gateway.test.ts`, `tests/iancar-publication-withdrawal.test.ts`, `docs/NATIVE-SOURCE-COLLECTOR.md`, 이 인계 파일. 승인 시험값은 합성 확인자·방법·시각이며 실제 차량번호·Drive ID·비밀 추가 없음.
- 검증: 관련171 PASS(gateway68 / ONE75 / withdrawal23 / output-contract5). 필드별 누락·공백 거부와 정상 허용, 확인 기록 철회, 실제 스트림 완료 전 요청 제한, finish/error/close 중복 반환 방지, reader·감사 오류 후 슬롯 재사용 확인. `npm.cmd run check` code1: arch/standards/data-access/sheets106/build PASS, read-runtime-smoke 12 PASS/1 FAIL(`uv_os_get_passwd ENOMEM`, tsx 시작 오류); 뒤의 shadow/dashboard/전체 Vitest 단계는 도달하지 않음. 별도 `npm.cmd test`는 1967 PASS/12 FAIL/16 SKIP(137 PASS/5 FAIL/4 SKIP 파일). 실패 파일: iancar-source-capture, projection-integrity, read-pilot, runtime-policy, vehicle-finder-route; ENOMEM, jq 실행 거부, CLI 종료코드·로컬 연결 실패가 남는다. runtime-policy는 수정하지 않았다. 전체 통과로 처리하지 않는다.
- 남음: `BLOCKED_NETWORK` — 원격 main·Issue #24·PR #419 최신 조회와 Claude 독립 검토 미실행(UNAVAILABLE). 사람의 실제 사진 확인 근거 입력·기존 승인 기록 보완, Drive reader/권한·승인 게시·배포·라이브 검증은 HOLD. 현재 확인 기록이 없는 ONE 상품도 fail-closed로 사진을 내주지 않는 의도된 변경이다.
- next_start_here: 이 미커밋 diff를 검토하고 정상 실행 환경에서 전체 check 재실행. 실제 근거를 사람이 채우기 전 운영 사진 제공을 완료라고 하지 않는다. 관련 시험 명령: `npm.cmd exec vitest -- run tests/consumer-gateway.test.ts tests/iancar-one-api.test.ts tests/consumer-output-contract.test.ts tests/iancar-publication-withdrawal.test.ts`.

### 2026-10-10 사진 프록시 독립 재검토 세 결함 수정

- 목적 / 대상 revision: `eb647e233d17d7bf99fda39b1caa97cc13053065`, `work/freepass-data/vehicle-photo-proxy-20261010`의 기존 미커밋 변경에서 재현된 세 결함만 수정. main `7b2e26b` 변화 없음·PR #419 열림은 사용자가 전달한 Claude 확인을 이어받았다. 이번 academy는 지정된 미커밋 변경 때문에 `DIRTY_WORKTREE_REVIEW_REQUIRED`였으며 변경 목록 확인 후 직접 수정 지시로 계속했다. READY로 재표기하지 않는다.
- 변경: reader 재검증 클로저를 성공 감사 저장 후 응답 직전에 호출(count·원본·캐시), 철회는404와 기존 deny 감사. 인증 실패만 IP 버킷·성공만 consumer 버킷, 환경 변수 hops0~3(기본0)로 프록시 신뢰 경계 설정. count를 공통 슬롯 try/finally로 이동. 기존 출처·키·미디어 검증 보존. 현행 규칙은 `docs/NATIVE-SOURCE-COLLECTOR.md` 사진 프록시 절.
- 검증: 관련163 PASS(gateway60 / ONE75 / withdrawal23 / output-contract5), `git diff --check` PASS. `npm.cmd run check`는 arch/standards/data-access/sheets106/build PASS 후 smoke12 PASS/1 FAIL(`uv_os_get_passwd ENOMEM`, tsx 시작 환경 오류)로 code1 종료. 이후 check 단계 미실행. runtime-policy·projection-integrity 불안정 시험 수정 없음.
- 남음 / next_start_here: 실행 환경의 사용자정보 조회 오류 해소 후 전체 check 재실행. 추가 네트워크 독립 검토·운영 검증 미실행. 커밋·푸시 없음. 실제 사진 reader 권한·승인 게시·배포는 범위 밖.
### 2026-10-10 이안카 동기화 잠금 상품 단위 격리

- 목적: 잠금 한 건 때문에 정상 상품 전체의 증거 갱신이 중단되는 문제 해소.
- 대상 revision: 작업 시작 시 로컬 HEAD와 origin/main 일치. 사용자 지시로 커밋·푸시 없음. 원격 최신 revision/Issue/PR 조회는 BLOCKED_NETWORK.
- 변경: 기존 publication에서 신원·충돌 검증 후 잠금 상품만 쓰기에서 제외. 제외 건수·상호 배타 사유별 건수·경고를 반환하고 collector에 전달. 원천 관측 수 대비 20% 초과는 전체 실패, 정확히 20%는 성공. 제외 상품의 상태·가격·증거·잠금과 기존 미관측 보존 동작 유지.
- 검증: 기존 Firestore 함수 모킹 시험을 확장(실제 DB·memory adapter·에뮬레이터 미사용). 기존 시험 기대값 변경 없음. 신규 격리·삭제 표시·임계·구조 오류·revision 경합·collector 종료/경고 시험 추가. `npm.cmd run build` PASS. `npm.cmd exec --offline vitest -- run tests/iancar-publication-withdrawal.test.ts tests/iancar-one-api.test.ts tests/iancar-availability-resolution.test.ts` PASS(3파일·120시험). 추가 실행한 기존 `iancar-source-capture` 시험은 10통과·2실패: 자식 tsx의 Windows 사용자정보 조회 `uv_os_get_passwd` ENOMEM으로 기대한 인증 게이트에 도달하지 못함(환경 보류, 기대값 수정 없음).
- 남음: 운영 적용·배포·소비처 되읽기 미실행. 외부 독립 검토는 네트워크 제한으로 UNAVAILABLE이며 PASS로 세지 않음.
- next_start_here: 이 작업 트리 diff와 `docs/IANCAR-ONE-API.md` 격리 절 확인 후 독립 검토·운영 반영을 별도 환경에서 이어간다.


### 2026-10-10 공개 상품 응답 설계

- `docs/PUBLIC-PRODUCT-FEED-DESIGN.md` 한 장 작성. ERP4 공개 feed/quote 응답 계약, FreePass Data 공개 라우트 위치, allowlist 스키마, `resolveDepositWithRuleNote` 재사용, 비교 증명 계획, 요청 제한·캐시, 2026-10-14 ERP4 응답 종료 제안을 남김. 코드 변경 없음.
### 2026-10-10 상품 칸 신선도 설계 — 문서만

- 목적/대상 revision: `9e8ecd5`, `work/freepass-data/freshness-design-20261010`. Claude가 제공한 main/Issue #24 사전 확인을 사용했고 Academy document READY 확인. 신규 파일·커밋·푸시 없음.
- 변경: [신선도 설계 — 2026-10-10](ERP5-CONTINUOUS-AUDIT.md#freshness-design-20261010)에 원천별 15분 기본 주기, 마지막 성공·upstream 시각 분리, 2배 경보, Cloud Scheduler+GitHub 이중 트리거, 기존 감시/관제 재사용, 비용식·기준 시각·M1~M5를 통합. 감사 주기와 F01 단독 발행 설명도 현행으로 정정.
- 선택: 새 신선도 저장소 없이 source head가 가리키는 COMPLETED+COMPLETE+CURRENT run의 completedAt을 읽는다. 하루 이력은 24시간/48시간 경보로 분리. 중계 pending과 GitHub 직접 cron의 공통 잠금은 미구현 과제로 명시.
- 검증: 로컬 계약·구현 대조, 산식·링크·UTF-8·diff/민감값 검사. 운영 측정은 오더의 Claude 읽기 결과이며 live/가격/독립 검토 재확인 없음. 코드·workflow·운영 변경 없음.
- 남음: 토큰 저장소 범위·IAM/예약 활성·writer 전환 승인, 실행시간·비용·실제 경보 수신·계획 날짜. Data Health SOURCE_FRESHNESS는 아직 NOT_EVALUATED이며 설계를 운영 완료로 세지 않는다.
- next_start_here: 위 절의 M1 읽기 계약과 공통 입장 반례부터 별도 구현 계획. M5는 전체 이관 + 2주 관찰 뒤 ERP4 발행 종료와 #560 임시 격리 제거를 같은 PR로 처리.
### 2026-10-10 정산 줄 계약→가격행→내부 수수료 읽기 전용 조회

- 목적: 계약 기록 한 줄에서 차량번호·공급사·개월·월대여료·보증금으로 Catalog의 차량→상품→오퍼→가격행→내부 수수료를 한 번에 좁히는 읽기 전용 경로를 추가했다.
- 변경: `src/application/contract-fee-link.ts` 순수 함수와 `readContractFeeLink` 어댑터를 추가하고, `toInternalFeeLookup`에 `DUPLICATE_PRICE_TERM_KEY` 및 `TERM_MONTHS_MISMATCH` 보류 판정을 추가했다. 새 저장·새 API·쓰기 호출은 없다.
- 검증: `npm.cmd exec vitest -- run tests/internal-fee-lookup-contract.test.ts tests/contract-fee-link.test.ts` PASS(26). `npm.cmd run build` PASS.
- next_start_here: 접수 줄에 `offerRevision`·`termKey`를 저장하고, 과거 `offerRevision`은 `catalog_entity_revisions`에서 복원해 당시 가격행을 읽는 후속 PR로 이어간다.

### 2026-10-10 매일 박제 3일 연속 실패 원인과 고침 (개발 관제 배정)

- 원인 ① 10-08·10-09 새벽: 매시 감사(`erp5-continuous-audit`)가 GitHub 예약 지연으로 4~7시간 간격이라 박제 관문이 요구하는 «3시간 안 가드 결과»가 없어 건너뜀. 고침: 가드가 오래되면 감사 workflow 를 한 번 직접 띄우고 그 «이후»에 끝난 가드를 최대 약 20분 기다림(`actions: write` 는 감사만 띄우는 별도 job `audit-refresh` 하나에만 — 쓰기 job 은 `actions: read` 유지. 이 job 은 `continue-on-error` 라 실패해도 실행 결론을 바꾸지 않아 감시의 «전체 success 만 로그 누락 검사» 전제가 유지된다. 감사 수집기는 `shared-sheet-daily` job 1개 + `audit-refresh` 외 job 이 없을 때만 steps 인정).
- 원인 ② 10-10 07:53 KST(run 38001646890): 13건 쓰고 되읽기 불일치 11. 읽기 전용 재현 결과 11건 모두 «기간별 수수료(internalEconomicsTerms)가 옛 정책 `sales-commission-2026-10-04` 로 저장된 채» — 10-09 정책으로 갈아탄 뒤 가격이 안 바뀐 제안은 재계산이 안 돼 되읽기(현재 정책 기대값)와 달랐다. 차량 사실·상태·가격 칸은 전부 일치. 전체 160개 중 158개가 정책 id 가 옛 값이고 일부(RP021 등)는 금액·상태도 바뀐다 → `src/jobs/recompute-offer-economics.ts`(계획→검토→digest 승인 적용)로 일괄 재계산이 필요하며 이는 운영 쓰기라 별도 승인 대상.
- 원인 ③ «오늘 이미 썼음»: 쓰기 단계가 실패·취소여도 «쓴 것»으로 세어 뒤 회차가 건너뜀. 고침: 실패·취소·시간 초과는 세지 않아 재시도 허용(영수증 멱등키·기대 revision·계획 재생성으로 안전, 실패는 붉은 실행으로 그대로 보임).
- 남음: 수수료 일괄 재계산 적용(시험 실행 계획 → 바뀌는 항목 요약 → 다른 모델 검토 → 승인 digest → 적용 → 되읽기).

### 2026-10-10 차량 사진 프록시 승인 연결 확장

- 목적 / 대상 revision: `eb647e2`, `work/freepass-data/vehicle-photo-proxy-20261010`. 독립 검토 지적 P1/P2 세 건을 같은 작업 트리에서 수정. 사용자 전달 main `7b2e26b` 리베이스·PR #419·Issue #24·겹침 확인을 이어받았다. academy READY, 커밋·푸시 없음.
- 변경: ONE API와 승인 연결을 두 출처 전략으로 묶고 소비자·요청·적격성·동시성·바이트 검증·반환 직전 재조회는 하나로 통합. count와 캐시 적중도 철회를 재확인한다. 승인 출처는 SHA256, ONE은 기존 귀속 검사·캐시 유지. 인증 전 IP/인증 후 consumer 토큰 버킷, 상한·만료 정리, 429/Retry-After 추가. 차량키는 태그 포함 JSON 튜플 SHA256으로 교체.
- 지운 것: `readIancarPhoto`, `isLegacyProduct` 인자·조기 반환, gateway 폴백과 공급사 전용 응답 코드. 시험 삭제 없음: 기존 gateway 이안카 시험은 `readVehiclePhoto`로 이전하고 ONE 귀속 시험은 보존. 파일 삭제 없음.
- 재사용: 기존 reader·상품 적격성·ONE 캐시·시험을 확장. 요청 제한 검색 후보에는 시간 기반 인증 전/consumer 제한기가 없어 `photo-request-limit.ts`를 `CREATE_NEW_JUSTIFIED`로 추가했다.
- 검증: 관련 144/144 PASS(gateway46, ONE75, withdrawal23). 전체 검사 결과는 `NATIVE-SOURCE-COLLECTOR.md` 같은 날짜 사진 절에 기록. 로컬 ERP5/ERP4 소비처 grep에서 옛 응답 코드 의존 없음; HTTP 상태·count 형식 보존.
- 남음: 실제 Drive reader·운영 권한·승인 연결 게시·배포는 범위 밖. 네트워크 금지로 추가 독립 검토·라이브 검증은 미실행. 전체 check 환경 오류를 PASS로 간주하지 않는다.
- next_start_here: 이 미커밋 diff와 관련 시험을 검토하고 정상 실행 환경에서 전체 check를 재검증한다. 새 차량키로 승인 연결을 생성해야 하며 옛 키를 자동 승인하거나 fallback하지 않는다.

### 2026-10-10 공개 파일의 Google Sheet/Drive ID 분리

- 목적 / 대상 revision: `a324b65` 기반 작업 트리. 현재 공개 파일의 ID만 제거하며 Git 이력은 변경하지 않는다. 커밋·push·브랜치 변경·운영 실행 없음.
- 변경: 문서 ID는 이름표로, F01/F86 계약은 `spreadsheetIdEnv`로 전환. 실행 시 `FREEPASS_SHEET_F01_ID`, `FREEPASS_SHEET_F86_ID`, `FREEPASS_SHEET_F04_ID`, `FREEPASS_SHEET_BILLINCAR_POLICY_ID`를 사용한다. 값이 필요한 경로에서 누락·공백이면 `MISSING_SHEET_ID_ENV: <이름>`으로 중단한다. 시트가 필요 없는 import·카탈로그 조회는 설정 없이 가능하다. 공급사 입력의 운영 시트 차단 검사에는 F01/F86 두 설정이 필요하다.
- 보존: 원래 값 23개는 호출자가 지정한 저장소 밖 `fpd-sheet-ids.json`에 이름→값으로 저장. 공개 파일 35곳 교체. Git SHA·UUID는 보존했다. 현재 공개 파일 전체에 대한 ID 재유입 검사와 누락 환경변수 시험을 기존 시험에 추가했다.
- 검증: 시트 시험 106 PASS, 관련 Vitest 206 PASS, build PASS, 현재 공개 파일의 ID 후보 및 보관 원래 값 재검색 각각 0건, `git diff --check` PASS. `npm.cmd run check`는 runtime smoke에서 Windows `uv_os_get_passwd ENOMEM`으로 중단. `npm.cmd test`는 1,914 PASS / 12 FAIL / 16 SKIP이며 실패는 tsx 사용자 정보 조회 및 로컬 jq 실행 권한 경로에 있다. 독립 `node:os.userInfo()`에서도 같은 오류 재현. 네트워크 호출 없이 의존성은 npm 오프라인 캐시로 설치했다.
- 남음 / next_start_here: 호출자가 GitHub secrets와 직접 실행 환경을 설정하고, Windows 실행 제약이 없는 환경에서 전체 check/test 및 독립 검토 후 커밋한다. 배포·운영 데이터·시트 접근은 검증하지 않았다.

### 2026-10-09 카카오 운영 포트 / 상품 사진 CAS

- 목적/정본: `503aee8aff28c52a0d55f39d23cc753d15e328ed`, `work/freepass-data/kakao-live-ports-20261009`, 미커밋 변경. 사용자 제공 main/Issue/PR 사전 확인 사용. Academy READY, 재사용/신규 분리 이유는 [실제 연결](NATIVE-SOURCE-COLLECTOR.md#실제-연결--2026-10-09).
- 변경: 사용자 ADC 전용 Drive v3 REST + 소유자 1명/전체 부모 ACL + 폴더 검색/생성/중복 거부 + 다운로드 해시 + UNKNOWN 재전송 차단, 기존 FirestoreSourceStore와 target 재사용, 공급사 전체 products 읽기, 승인 후 CLI 내장 factory(기존 module 호환). source CLI의 상품 쓰기 0. 별도 사진 writer는 digest/updateTime CAS·typed 전후 백업·되읽기와 별도 승인 gate.
- 매시 충돌 조사: ERP4 로컬 workflow pin `e6727ff04fcf98380701fa6360c36f313e0e321f`를 git show로 읽었다. 일반 ingest `:507-544/:622/:912`는 photo_link 미포함 merge, RP023 `ingest-reborncar-to-firestore.mts:231-232/:254`는 빈칸만 채움. 따라서 직접 사진 포트 구현. 단 RP023 동시 빈칸 판단/쓰기 경합과 현행 운영 pin은 실측 전 HOLD. image_urls로 우회하지 않는다. 파일:줄 전체와 대체 Source 증거 재사용안은 위 문서.
- 검증: `npm.cmd run check` exit1, 선행 검사/build PASS, Vitest1797 PASS/9 FAIL/14 SKIP(카카오53 PASS). 9건은 tsx ENOMEM/jq 권한/read-pilot exit·JSON/로컬 서버 연결 실패; 전체 PASS 아님. 최종 build PASS, 관련 시험 59 PASS(카카오37 + 운영 포트18 + RAW4), git diff --check PASS. 전체 check 이후 최신 supplier reader 사용과 권한 pagination 회귀 2건을 추가 검증했다.
- 남음: 운영 사용자 ADC/Drive scope·부모 권한·Firestore 실제 read/create/transaction, 한 PC 예약 작업 중복 실행 방지, ERP 비공개 사진 표시, 현재 writer/운영 pin, 사진 적용 시간 창·Windows backup ACL, 독립 검토. 운영 실행·예약 등록·ERP4 수정·커밋·푸시 없음.
- next_start_here: 호출 세션이 미커밋 diff/시험을 검토하고 정상 환경 전체 check를 재확인 → 위 문서 명령 순서대로 dry-run/읽기 전용 preflight → 별도 승인 원문 보관/동일 digest ACK 확인. UNKNOWN은 보존·대사, photo_link 계획/포트 존재를 상품 표시 완료로 확대하지 않는다.

### 2026-10-09 카카오 원천 2단계 — 공통 시트 사진 계획·대기열 ACK·관측 성향

- 목적/정본: PR #412의 1단계 `dd529ac19acc0fae73de35e91c8d3704e74d094e`, 같은 `work/freepass-data/kakao-source-intake-20261009` 위 미커밋 확장. 사용자 제공 main/PR/Issue 확인을 사용, Academy READY. 커밋·푸시 없음.
- 변경: 기존 1단계 adapter/application/domain/port/job/시험과 `NATIVE-SOURCE-COLLECTOR.md` 카카오 하위 절. 신규 파일 없음(COMPOSE_OR_EXTEND). 현행 사진 전용 열은 없고 기존 비고 BV만 빈칸 계획으로 사용; 사람 값/수식/링크 보존. products→시트 계획은 기존 blank-fill 형식 조각이며 exporter/실행기는 미연결이다.
- 수집: 같은 CLI JSON을 비공개 immutable queue로 수신, 기본 dry-run, 전체 RAW/사건 receipt/원본 첨부·권한 되읽기 뒤 digest-bound ACK만 정리 허용. 삭제/알림 송신 포트 없음. data-owned-refresh는 RETIRED라 복구하지 않고 현재 Data 소유 concurrency/승인 패턴에 따른 비활성 문서 설계만 작성했다.
- 성향: 기존 Source run manifest/RAW 읽기로 최근 N일 고유 사건의 수·종류·최근 시각 집계, 과반 메모/시트 성향 및 실제 카톡 도착 수 기반 시범 선택. 이름별 규칙·새 DB 없음. 제공 manifest 범위 밖/미검증 자료는 추정하지 않고 HOLD.
- 검증: 전체 `npm.cmd run check` exit1, build/architecture/boundary/standards 검사·시트105·smoke12·shadow10·dashboard21 PASS, Vitest1777 PASS/9 FAIL/14 SKIP(카카오33 PASS). 기존 os.userInfo ENOMEM/jq 접근 거부/read-pilot exit·JSON/로컬 서버 연결 실패를 기록했고 기대값 변경 없음. 최초 추가 테스트 타입 오류는 수정. 최종 국소 방어 변경 뒤 build PASS, `npm.cmd exec -- vitest run tests/kakao-source-intake.test.ts tests/source-intake-persistence.test.ts` 37 PASS(33+4), `git diff --check` PASS.
- 남음: 정상 환경 전체 check, Claude 독립 검토 UNAVAILABLE(네트워크 금지), 운영 transport/ACK 정리기·감시·신원·주기 확정, 비공개 사진 시트/ERP 표시 및 source manifest coverage 검증. 운영 쓰기·시트 규격/워크플로 수정·활성화 없음.
- next_start_here: [카카오 2단계 설계](NATIVE-SOURCE-COLLECTOR.md#2단계--상시-수신비공개-대기열정리-계약)와 미커밋 diff를 검토 → 네트워크 있는 승인 환경에서 원문 보관/되읽기부터 확인. 이번 코드 시험을 매일 수집이나 화면 표시 완료로 보고하지 않는다.

### 2026-10-09 카카오톡 원천 1단계 / 공급사 사진 연결 계획

- 목적: 공급사 1곳·공통 방 1개 카톡 원문/첨부를 기존 Source 경로로 접수하고 products 사진 연결안을 만든다. 정본/규격/운영 순서는 [카카오톡 원천](NATIVE-SOURCE-COLLECTOR.md#카카오톡-원천--2026-10-09)에 통합했다.
- 대상 revision: `a6ac21c9ea438c3eb1b3d7b2653261782637b632`, `work/freepass-data/kakao-source-intake-20261009`, 이 작업 트리 미커밋 변경. 설계 AI-OPS `ea4c0f2a`; Academy READY, reuse COMPOSE_OR_EXTEND/CREATE_NEW_JUSTIFIED 근거는 위 문서. 다른 checkout 수정/커밋/푸시 없음.
- 변경: 카톡 어댑터·중앙 사건 receipt(기존 Source 저장 계층의 create/CAS)·주입형 비공개 Drive 포트·RAW/표 lineage·photo_link 계획·기본 쓰기0 CLI와 가짜 테스트. 최초 RAW 불변, 응답 유실 UNKNOWN/재조회, PARTIAL 미관측 삭제0, 충돌/HOLD 유지. 상품 스키마/운영 데이터 변경 없음.
- 검증: build PASS, 카카오17+기존RAW4 PASS. 전체 `npm.cmd run check` 재실행 exit1: Vitest1761 PASS/9 FAIL/14 SKIP(기존 CLI의 os.userInfo ENOMEM, jq 접근 거부, read-pilot exit/JSON 불일치, 로컬 서버 연결 거부; 기대값 수정 없음). 첫 실행의 새 테스트 반환 타입 오류는 수정했다. 상세 단계 결과는 위 문서.
- 남음: 실제 Drive transport/기존 product writer adapter 미연결, ERP 비공개 사진 표시/권한·Firestore 실측·독립 검토 HOLD. `photo_link` 존재와 화면 표시 성공은 별개이며 적용 승인 플래그만으로 live ports가 만들어지지 않는다.
- next_start_here: 위 문서의 운영 절차와 로컬 diff를 Claude가 검토 → 환경 실패 분리 → 네트워크 있는 환경에서 공급사1곳/사진1대 원문 보관·되읽기 → 기존 writer dry-run digest 승인 → products/ERP 화면 되읽기. 공개 링크·RTDB·ERP4 수정·시트 자동 발행 금지는 유지한다.

### 2026-10-07 수수료 정책 적용범위 분리 — 원본 인계 보존

- 목적: 대표 지시대로 수수료 정책을 별도 절로 두고 공통/공급사별 자체 조건/개별계약/미확정을 구분한다.
- 대상 revision: `6ede6198275309c9cc1e7da65c6e83dc064a0602`, `codex/settlement-human-input-preservation`. academy:start READY. 기존 Commercial Data Catalog 재사용(신규 정책 사전·파일 없음).
- 변경: `docs/COMMERCIAL-DATA-CONSUMER-ROLLOUT.md`의 수수료 정책 절에 C1/C2 공통식, 엔진에 등장하는 공급사별 적용 지도, 출처·승인권자·시행일·개별계약 보존 규칙 추가. 고객·계약 원문·개별 금액 없음.
- 검증: 기존 `kakao-catalog-reference.ts`의 현재 정책 객체·계산 분기·공급사 코드와 문서 대조, diff check PASS. 금액·엔진·운영 데이터 변경 없음.
- 남음: Claude 읽기 전용 검토는 조직의 Claude Code 구독 접근 비활성으로 FAILED(exit 1); 독립 검토 PASS 아님. 이 문서는 로컬 엔진 적용범위 정리이며 최신 공급사 승인·운영 배포·자동 최신화 완료 판정이 아니다.
- next_start_here: 위 수수료 정책 절 → F04/공급사확인사실/Data SETTLEMENT 원천 → 정책별 승인권자·시행일·근거 → 실제 계산기/소비처 revision 순으로 대조. 개별 합의는 공개 문서에 원문을 옮기지 않는다.
- 2026-10-09 보존 통합: 위 내용은 root의 미커밋9줄 당시 인계이며 현재 정책 승인/실패 원인 확정으로 승격하지 않는다. root 원문SHA256 `2a0b6bfc7e93f5f9491479a00af13609e77e84017cc567c865d300e6007e49e8` 및 정책 원문 `2e43b355c1f9b1f9077a2579718df022da9ab31c67d42679f8a411f7edd37d27`는 보존한다. 정책65줄 판정은 fee owner만 맡으며 이 통합은 root파일 삭제·정리·운영 변경이 아니다.

### 2026-10-09 남은 과거 PR 재감사 / 기존 PR297 승계 통합

| PR / exact 원문 head | main9b56967 대비 고유 내용 | 현재 정본 / 안전 조치 |
|---|---|---|
|297 / 8ad9c5e669d9ad1603c1518d596323d0ec122f90|ERP+Sheet bundle export/시트주소 제거, 같은 ERP transport/RAW 유지|ONE API→같은 ERP 정본. 기존 먼저 열린 Work선에서 최신 main을 merge4f10fa2로 수용. 삭제 export 실제호출0, 독립 정적검토 PASS. 미사용 IANCAR_SHEET availability 판정 잔여는 운영 허가 아닌 별도 migration debt.|
|398 / 9bb60b6a3efeea4a42a2a6c3f6a23111a8d60542|호환 transport의 identity/authority/count/필수collection 검사, Canonical manifest/release 구분|기존297에 merge83105d8로 committed 원문 전체 승계. erp-public 전용 검사는 Admin 범용으로 쓰지 않는다. 독립 정적검토 PASS, 실제 cutover 주장0.|
|301 / ce8e1c08f29706098de014ccc7d14a41a70b172d|10-04 차량 원문 손상/덮어쓰기/부분보존 감사 역사81줄|기존297에 merge0f64d69로 원문 전체 승계. 당시 대수/규칙/권고를 현재 상태나 최신 차종 기준으로 사용하지 않는다. 독립 정적검토 PASS.|
|394 / abe300e481023ba25f4df477857b296675b09eb4|옛 시트 정책 RAW ingestion131줄 / 명령 / access 등록|HOLD 유지. archival source가 아니라 active GOOGLE_SHEET authorityScope와 FULL COMPLETE current policy source를 선택해 head 승격 가능. ONE/같은 ERP 정본과 충돌하며 #390 적용 후 고유 필요성 미확정. merge/close/실행0, 원문·기존 RAW 보존.|

- 범위/검증: Academy READY; 새 branch/PR/Task/엔진0. 기존 PR297의 원문 커밋과 #398/#301 원문 커밋을 모두 ancestor로 보존하고 문서 충돌 양쪽 이력 유지. `npm run check` PASS(architecture/standards/access/Sheets/build/smoke/shadow/dashboard), Vitest1693 PASS/14 emulator SKIP, runtime smoke12 PASS, historical delivery15 PASS, diffcheck PASS. 검토는 기존 gpt_merge_review read-only 완료 답변이며 Claude 구독 접근 제한을 PASS로 바꾸지 않는다.
- 승계: 원격297 exact head와 검증 증거 확인 후에만 #398/#301을 superseded 종료한다. #394는 보류 유지. Canon/CI를 우회하지 않고 최종 exact head가 통과한 뒤 main 통합한다. 자동기동 준비0bc7e53은 이 통합선 ancestor에 포함하지 않았으며 승인 대기 유지. 운영 배포/DB/시트/IAM/스케줄 쓰기0.
- next_start_here: 기존297 최종 원격 CI/main 반영 되읽기 → #394 필요성을 현행 ERP 원천/RAW 계약 기준으로 판단(옛 active 시트 경로 부활 금지) → 자동기동 단일scope 승인전까지0bc7e53 미병합. 전체 소비처 전환은 별도 실제 증거가 필요하다.

### 2026-10-04 이안카 정본 = 이안카 시스템 하나

- 목적/결정: 대표 직접 결정(AI 상황실 전달) — 이안카 재고는 이안카 시스템(ONE API + 우리 계정 로그인 `/api/inventory`)만 본다. 공급사 원본 Google Sheet(`이안카_프리패스`)·F54는 이안카 출처로 쓰지 않는다.
- 조사 근거: 원본 시트 Drive 수정 2026-09-23(10일 경과), 로그인 `/api/inventory`는 ONE API와 같은 `syncedAt`/`stale`(같은 ERP 동기화), 공개 사이트는 ONE API와 같은 호스트이고 robots.txt가 AI 수집기를 거부. 더 최신인 대체 출처 없음.
- 변경: `src/adapters/iancar-source-capture.ts`에서 운영 호출처 없던 ERP+Sheet 묶음 캡처와 Sheet ID/탭 상수 제거(로그인 ERP 읽기·RAW 배치는 유지), 관련 시험 정리. [IANCAR-SOURCE-CAPTURE.md](IANCAR-SOURCE-CAPTURE.md)에 정본·대체 순서(ONE API → 막히면 로그인 경로, 기존 열쇠만), [IANCAR-ONE-API.md](IANCAR-ONE-API.md) authority 문장 갱신.
- 운영 변경 없음. 신선도 15분·공급사 stale HOLD 규칙은 그대로(AI 상황실 결정: 규칙 변경 안 함, HOLD 시 마지막 정상값 유지).
- next_start_here: ONE API 장애가 이어질 때만 로그인 경로 대체를 별도 승인으로 연결한다.
### 2026-10-09 차종마스터 담당 — 기존 PR395 / PR397→401 순서 통합

- 목적/기존 Work: `work/freepass-data/data-first-identity-port-20261005`, PR395를 재사용한다. 신규 Task/branch/엔진/원장 없음. PR397은 같은 작업의 승계 PR401이며 main에 반영된 수집 변경을 이 가지에 병합했다.
- 대상 revision: main `d91124304bd082d0654e0d3bd3f743864d84f6ee` 및 기존 PR395. 원래 checkout 문서2개, fd-guard 미커밋 수정, 옛 data-first dirty5개는 보존했다. 재사용 작업공간 fd-356에서 academy READY 후 수행.
- 변경: F03/v1 identity 입력과 기본형/생산기간 허용 추정 폐기. master/trim read-only transaction 동일 readTime 캡처 → RAW capture digest → 기존 identity/normalizer → cascade 동일 snapshot. 별칭은 검색만, 출력은 현재 master 이름/불변 ID. 모호/불일치/마스터 없음은 null·REVIEW_REQUIRED이며 원문은 보존한다. APPLY 직전 fresh master가 계획 내용과 다르면 재계획한다. source 최신 주소/12개 실제 탭·UNKNOWN 보증금·F01 단독/F86 중단·정산 사람 입력·기간정책 확장을 최신 main 그대로 유지했다.
- 검증: 최신 main d911243 합친 전체 npm run check PASS(Vitest1701 PASS/14SKIP), sheet105 PASS/build/dist smoke8 PASS/architecture/data-access/diff check PASS. 원격 exact-head CI를 확인한다. Claude 조직 구독 비활성 FAILED(exit1), 독립 검토 PASS로 세지 않는다.
- 직접 운영 조회(14:31 KST): 기존 Firebase target/read-only transaction으로 master1871/trim2097 동일 readTime 캡처와 validator eligible1825를 확인했다. digest `f8ab2c0b1266d77c5fd5da96766a044827eb805a08c5ba8310d4ceb9ffd5ce2d`; 사업 데이터 쓰기0. REST 보조 대조 products1***1673일치/103미일치, catalog160중4미일치, trim부모이름불일치272. 실제 자료를 읽은 것이며 운영 소비처 적용 완료는 아니다.
- 남음: 운영 master/product 일괄 정정·시트 쓰기·배포·소비처 cutover는 별도이며 실행하지 않는다. 103/272/4와 제조사 표기 drift96은 근거 없이 보정하지 않는다. dropdown disabled 사용자 결정 유지. Docker daemon/실제 Sheets 왕복·Admin/화이트라벨/Sales 전 소비처 배포 readback 미검증.
- next_start_here: PR395 exact-head CI/최종 diff → 기존 main 통합 경로 → 실제 소비처 배포 revision과 master snapshot digest 재조회. 규칙은 ai-ops 기준 한 장 하나이며 수집/금액 담당의 최신 main을 되돌리지 않는다.

### 2026-10-09 14:17 KST 기존 정산 원장·상품 수수료 통합 대조

- 담당범위/기존Work: PR403 work/freepass-data/reference-policy-context-20261009; 61b14bde 기반. main b2777b59819d5fbaa4c650cd637c80b5e000c591 최신 조회. academy READY. 새 원장/엔진/Task/branch0, 원본·사람입력·과거 작성자 정정0.
- 최신 원장 검증: 중앙 firebase-target → AdminWorkflowStore로 settlementRows billMonth2026-09 및 settlementRules/f04-confirmed-receipt-sync 읽기만 실행. 관측2026-10-09T05:16:58.156Z. 원장35개 중 취소 제외34개와 월요약 entryIds34개 동일, 누락0/추가0. 접수기록 청구36,582,600 대 claimWritten32,647,721 차이3,934,879; 지급29,322,051 양쪽 일치. sourceReceiptRow459/431/461/413의 차이 각각+2,300,189/-145,760/+918,450/+862,000. 계약별 금액 정정 또는 실제 입출금 합격이 아니다.
- 계약 누락: 현재 main 정산 조회는 claimWritten/payWritten을 claimAmount/payAmount로 반환한다. sourceReceiptClaim/Pay 및 그 VAT/Gross34개 원문은 있으나 기존 조회 계약에 별도 기록액 필드가 없다. computedBillingFee/computedPayoutFee/confirmedClaimAmount/confirmedPayAmount 원문 필드0(다른 이름의 근거까지 없다는 증명은 아님). createdBy/updatedBy/businessDate0; 영업자 필드를 처리자로 추정 금지. collectedAmt/paidAmt34개 있으나 collectedAt/paidAt 유효값0; 금액 필드만으로 실제 입출금 확정 금지. calculationBasis34개 있음.
- 기존 정산 담당 연결: PR399 head6ede6198275309c9cc1e7da65c6e83dc064a0602는 calculationBasis 원문을 조회 계약에 보존하는 scoped diff다. 기록액/계산액/확정액/실입출금/VAT/처리자/업무일/변경이력의 별도 상태는 이 기존 작업선에서 순서대로 확장할 항목이며 PR403에 새 정산 계약을 만들지 않는다. 기존 sourceReceipt* 기록을 confirmed*로 복사하지 않는다.
- 통합 순서 근거: PR399 기존 Canon failure는 codex/ actor-owned 가지와 당시 PR397 점유; PR400도 actor-owned 가지 및 PR399/397 점유. PR403 현재 contracts/ 점유는399/400/401. 실제 계약 파일은399 settlement-ledger-view,400 f01-f86-sheet-spec,403 catalog/admin-catalog/kakao이므로 파일단위 직접 충돌과 concern 점유를 구별한다. 예외/검사 우회0. 원장 담당/merge-owner가 기존399·400 작업선 규격과 승계부터 정리→401→403 후속 main 재조회. 다른 담당 가지를 새로 만들거나 원격 head를 임의 이동하지 않는다.
- 검증명령: gh pr view399/400/403 및 실패로그 조회, git diff origin/main...origin/codex/settlement-human-input-preservation, 기존 AdminWorkflowStore.read 쿼리/문서(운영 쓰기0), 기존 전체check1666PASS/14SKIP 및 scoped CoreCI PASS. 실제 외부 조회/배포/main 반영은 미완료.
- next_start_here: 본 Data 지휘가 이 항목과 PR403/399 exactdiff를 읽어 기존 merge-owner 통합 순서를 확정. private period-fee-settlement-live-20261009.json 원문은 TEMP 보존, 개인정보 원문은 Git 미포함. 통합 후 최신 정책 계산/저장/조회 대사와 정산 필드별 authority/state/provenance 계약을 각각 검증.
### 2026-10-09 기간별 금액 엔진 지속 수정·검증 준비

- 목적: 차량/상품의 기간별 월료·보증금·청구·지급 저장과 정책 수정 후 재산출/조회 실행경로를 고정한다.
- 대상 revision: cca301b → 0a7f0f8 + origin/main b2777b5 merge 기반 PR403.
- 변경: 재산출 apply fresh readback와 중단 사유; 빌린카 기준36개월 termKey/월료/배율을 referenceRentBasis로 보존, 가격 근거와 독립 감사; Catalog/Admin 계약 확장; READ-RUNTIME 운영 순서와 기존 가격수정 경로 명시.
- 검증: 전체 check PASS,137 files1666 tests PASS/14 SKIP. Codex CLI 읽기전용 독립검토 exit0+비어있지않은 보고서: FIXED 근거 혼동 지적1건 → basis/독립감사/변조회귀로 해결 재검토. Claude 조직 접근 차단 UNAVAILABLE 유지. 실제 Firestore exclusive writer service:freepass-data 확인;160 Offers 재산출 plan/private before-image 확보, 쓰기0.
- 남음: PR403 Canon Guard가 PR401/400/399의 contracts/ 정본 작업 점유로 CANONICAL_PATH_CONTESTED. 사용자 오더는 저장/조회 적용까지이나 main 반영 통제와 새 consumer schema 배포 전 운영 쓰기는 안전하지 않아 미실행. 조회 원천과 중앙 저장 상품 범위가 달라 등록 누락도 별도 정합 필요.
- next_start_here: 정본 점유 통제 경로에서 PR403 통합 → 새 consumer 계약 배포 확인 → 최신 dry-run/backups/digest 재생성 → apply의readbackVerifiedOffers 확인 → Admin 재발행과 인증된 카톡/internalAI/Admin 조회 대사. 실제 대사 전 전체 조회 가능/운영 완료로 보고하지 않는다.
### 2026-10-09 빌린카 LC 구독 수수료 대표 확정

- 목적/변경: 빌린카·LC 구독 36개월 월대여료100% 청구/80% 지급 확정. 이전 잠정 및 60개월 구독률 대체. 카톡/내부AI와 canonical precompute가 같은 기준료를 사용한다. 기간마다 현재 월료를 대신 쓰거나 전체36개월 합계를 쓰지 않는다.
- 대상 revision: e871fca 기반 PR403. 같은 상품/주행거리/반납·인수 조건의 기준료가 없거나 모호하면 UNKNOWN 유지. 저장 근거에36개월 가격 참조 보존.
- 검증: npm run check PASS(1655 PASS/14 SKIP). 실제 canonical dry-run RP021 미확정66→21, 구독45개 기간 해소 계획 확인. 운영 DB/과거 정산 쓰기0. Claude 독립 검토 조직 차단 UNAVAILABLE.
- 남음/next_start_here: main·운영 반영 및 재산출 apply/소비처 readback 필요. 재렌트 기본/신차 회사별 선출고·견적 발주 분리 유지. 신차 실제 합의 조건은 추가 근거 필요.
### 2026-10-09 대표 기본 수수료 정책 지정

- 목적: 8개 회사의 기본 정책 지정과 빌린카 잠정 제안을 조회 가능한 기존 정책에 반영.
- 대상 revision: 4fcb364 기반, 기존 PR403 확장. 정책 sales-commission-2026-10-09.
- 변경: 8개 회사 BASIC/FREEPASS_BASIC 지정, 구독 기본 기간표 적용, 빌린카 36개월 제안 UNCONFIRMED 기록. 정책 사전에도 최신 직접 결정 명시.
- 검증: 빌드/아키텍처/계약/접근경계 검사 및 전체 Vitest 1655 PASS, 14 SKIP. 실제 Firestore 재산출 dry-run 쓰기0, 웰릭스 미확정19개 기간 해소 계획 확인(175→156). 운영 저장값은 미변경.
- 남음: main/배포/DB apply 미실행. 빌린카 대여료 기준 및 효력 미확정; 신차 구분79, 기본표 밖 기간30, 빌린카 구독45, 퍼시픽 보증금 구간2는 근거 필요. Claude 검토 UNAVAILABLE(조직 접근 차단).
- next_start_here: 전체 검사 결과와 PR diff 확인, 기본 조건 반영의 운영 경로 진행. 빌린카 답변을 확인한 후 확정 정책으로 승격.
### 2026-10-09 Kakao / internal AI policy context

- 목적: 기간별 금액을 읽는 권한 있는 Kakao/internal AI 조회에 연결된 정책 본문과 출처를 함께 제공한다.
- 대상 revision: origin/main 5bbe27175b1e79b1d03841cc3d43b07cfc248130 기반; work/freepass-data/reference-policy-context-20261009.
- 변경: 기존 compatibility reader가 products/policy를 함께 읽고, 기존 조건 규격의 허용값만 policyContext로 투영한다. 무번호 상품의 기존 document ID를 유지한다. 누락/중복/공급사 불일치는 UNKNOWN 사유로 반환한다. REFERENCE는 정책 검증 또는 가입 가능 확정이 아니다.
- 검증: npm run check exit 0; Vitest 1654 PASS / 14 SKIP, 137 files PASS / 4 SKIP. 실제 freepasserp5 읽기(쓰기 0): 조회 상품 486, 기간 3047, 정책 본문 연결 329, POLICY_LINK_MISSING 157. 숫자는 이 조회 범위이며 전체 차량 재고 대수가 아니다.
- 남음: main/배포/소비처 실측 미완료. 157개 정책 링크 원본 확보, 수수료 기본/프로모션/개별약정과 유효기간 증거, canonical 무번호 상품 수집 및 미확정 수수료 해소가 별도 남는다. 기존 금액이나 사람 입력을 변경하지 않았다. Claude 독립 검토는 조직의 구독 접근 차단으로 UNAVAILABLE이며 PASS가 아니다.
- next_start_here: 이 변경 PR을 검토하고 main 반영 통제 경로로 진행; 이후 운영 조회 응답을 재읽고 누락 정책을 원본 근거와 안정적 상품 ID로 연결한다.

### 2026-10-09 대표 추가 요구 — 기본/프로모션 구분 · 무번호 상품 · 외부 경제조건 조회

- 최신 직접 요구: 기본 수수료인지 프로모션인지 원문으로 확인한다. 번호 유무와 무관하게 모든 차량/상품의 제공 기간별 월대여료·보증금·공급사 청구·영업채널 지급이 데이터에 함께 있어야 하며 승인된 외부 연동에서 바로 조회돼야 한다. 기존 568기간 저장 검증은 이 전체 요구의 완료가 아니다.
- 현재 확인된 누락: `normalize-shared-sheet.ts`는 PLATE_MISSING/PLATE_NOT_ASSIGNED를 REJECTED로 분류하고 `shared-sheet-source.ts`의 무번호 fallback은 행 위치+내용 hash라 영속 상품 ID로 사용할 수 없다. `precomputeOfferEconomics`는 추가 근거를 받지만 자동 저장 호출이 수집 근거를 전달하지 않는다. 외부 상대별 commission helper는 PREPARED이며 공용 조회 완료가 아니다.
- 구현 조건: 차량번호는 선택 속성으로 두고 supplier ID+공급사 영속 product ID 또는 최초 발급된 내부 product ID에 source binding을 유지한다. 행번호/현재 내용 hash/차종 이름으로 영속 ID를 만들거나 무번호 상품들을 한 건으로 합치지 않는다. 이후 번호 배정은 동일 product ID에 연결한다. 실차 재고와 주문 가능한 모델 상품을 구분해 잘못된 자산을 생성하지 않는다.
- 정책 조건: BASIC / PROMOTION / INDIVIDUAL_AGREEMENT / UNCONFIRMED를 원문 증거로 판정한다. 적용 공급사·상품·기간·채널·유효 시작/끝·기준일(계약/출고 등)·근거 revision·우선순위를 고정한다. 한시 요율을 회사의 영구 기본 요율로 승격하지 않는다. 프로모션 여부/기간/대상이 불명확하면 값을 확정으로 제공하지 않는다. 만료 시 근거 있는 기본 조건으로 복귀하며 기존 계약 snapshot과 사람 입력은 유지한다.
- 기간 저장/읽기 조건: 제공하는 모든 termKey마다 월료·보증금·양쪽 수수료·상태·사유·근거·적용 정책을 저장하고 조회는 저장된 동일 조건을 사용한다. 미확정도 행 자체를 누락하지 않고 null+사유로 응답한다. 연동 응답에는 지급 방향을 명시한다. 양쪽 경제조건을 조회할 승인된 consumer scope를 별도로 연결하고 기존 공개/화이트라벨 API에 내부 수수료를 무조건 노출하지 않는다.
- 검증 조건: 무번호 두 상품의 별도 식별·행 이동/수정·번호 배정 후 동일 ID, 기본/프로모션/개별합의 우선순위·효력 경계·만료·원천충돌, 전 상품의 제공기간↔저장기간 양방향 대사, 저장 금액↔인증 consumer 응답 대사, 미권한 요청 차단. 신규 적재·기존 backfill·API 읽기를 각각 실제 검증한다.
- next_start_here: 위 두 미연결 경로와 promotion 분류를 현재 수집/연동 작업선에 통합한다. 운영 backfill/노출 확대 전 충돌 PR/담당과 원문 근거를 확인한다. 이 항목은 요구/구현조건 고정이며 구현·운영 완료 선언이 아니다.

### 2026-10-09 회사별 수수료 정책 원문 대조

- 목적: 대표가 지적한 순서대로 회사별 정책부터 확인하여 기간 금액에 적용한다. 미확정 175기간을 정책 부재로 일괄 판단하지 않는다.
- 원문: F04 `F04 시트(ID는 비공개 ai-ops 문서)`, `수수료표!A1:M191`, gws 새 조회 성공. private 원문 `%TEMP%/freepass-fee-source-20261009.json`. 조회 시점과 코드 기준은 아래 저장 재조회 작업의 main revision을 따른다. 시트 쓰기 0.
- 비교: 기본 150행(3~152행)의 22회사 표기에 대해 기존 F04 공급사 코드와 READ-RUNTIME 별칭 지도를 재사용. 숫자로 독립 계산할 수 있는 123행의 청구/지급 공급가액을 현재 resolver와 대조하여 차이 0. 다른 27행은 매칭출고 협의·손오공 Q12 기준료·아이카 1개월·퍼시픽 보증금 등급 같은 추가 근거가 필요하며 수치 PASS로 계산하지 않는다. 일반/특약 우선순위는 별도로 보존한다.
- 확인된 특칙: 오토플러스 일반/EV 정액, 스타·스카이 월료100%/80%(VAT 포함), 손오공 Q12+기간 가산, 아이언 선출고4%/3%, 빌린카·엘씨 60개월 구독, 스위치 구독 기간식, 아이카 EV/6개월/1개월, 퍼시픽 출고형태·보증금 등급, 뮤카 별도 지급 재원. 대표 결정과 실제 원문을 합의 요율의 대용으로 추정하지 않는다.
- 미확정 분해(기존 운영 저장 175기간): 신차 subtype 79 = 우리캐피탈51/J&J11/렌트존8/경진카6/SA2/경진렌트카1. 구독 범위64 = 빌린카45/웰릭스19. 미등재 기간30 = 빌린카21/J&J8/KH1. 퍼시픽 보증금 등급2. 이는 실제 정책·입력 연결에 필요한 후속이며 단순 저장 필드 누락이 아니다.
- 남음/next_start_here: 원천의 출고 형태·차량가액·구독 범위·보증금 등급을 해당 차량과 기간에 연결할 증거를 확인한다. subtype을 모든 신차에 선출고로 가정하거나 구독에 재렌트 요율을 복사하지 않는다. 운영 금액 변경 및 미확정 해소 완료는 아직 아니다. 개인 합의 행과 금액은 공개 보고에 포함하지 않는다.

### 2026-10-09 차량별 기간 금액 운영 저장 재조회

- 목적: 대표의 직접 요청대로 차량에 기간별 대여료·보증금·청구·지급 수수료를 함께 보관하는 상태를 운영 정본에서 확인한다. 새 화면/저장소는 만들지 않는다.
- 정본/revision: `origin/main@5bbe27175b1e79b1d03841cc3d43b07cfc248130`, 운영 Firebase `freepasserp5`, 기존 `CatalogStore.listOffers` 및 `recompute-offer-economics.ts`의 읽기 전용 dry-run. academy READY. 원 checkout의 다른 문서 수정은 보존했다.
- 실측: Offer 문서 160개, `priceTerms` 568행, 저장된 `internalEconomicsTerms` 568행. termKey별 누락/중복 0, 저장된 기간·월대여료·보증금 값/상태와 원 가격행 불일치 0. 청구/지급 양쪽 KNOWN 또는 ZERO 393행, 미확정 175행. 문서/기간 수이며 운영 차량 대수와 동일하다고 단정하지 않는다.
- 미확정: 신차 subtype 필요 79기간, 구독 규칙 적용범위 미확인 64기간, 규칙표에 없는 기간 30기간, 보증금 등급 근거 필요 2기간. 양쪽 수수료 같은 사유이며 0원으로 보정하지 않았다.
- 재계산 비교: 159 Offer/566기간의 정책 ID·근거 업데이트 차이가 있으나 금액/state/reasonCode 변화는 0이다. 기존 저장이 없다는 이전 채팅 설명은 이 실측으로 정정한다. 실제 저장 문서 전체 범위가 모든 legacy 상품을 포괄한다는 뜻은 아니다.
- 검증: 관련 Vitest 42 PASS, build PASS. dry-run writes=0. private 보고서 `%TEMP%/freepass-period-economics-dry-run-20261009.json`, planDigest `6e889cb3a43a9e43d55e1222f945666fbbe13651a8e44541ad6016aa9009ce90`. before-image/내부 금액은 Git에 기록하지 않는다.
- 남음: Claude 실호출 exit 1/FAILED(조직 Claude Code 구독 비활성), 독립 검토 UNAVAILABLE. 따라서 정책 metadata 재작성·운영 apply/재발행/배포는 수행하지 않았다. 저장된 전체 금액을 실제 소비 API가 제공하는지 인증 readback과 legacy 상품 범위 대사가 남는다.
- next_start_here: 미확정 175기간의 원천 추가근거를 기존 Source Intake로 확인 → 사람 입력 보존과 정책 적용범위를 독립 검토 → 최신 dry-run 생성 → 필요한 변경만 기존 거래로 apply/readback. 10-09 plan은 시점 증거이며 변경 후 그대로 실행하지 않는다.

### 2026-10-09 PR399/400 통합 승계 — 기존 PR401 단일 개발선

- 목적/권한: 대표 「전체적으로 통합되는 것까지 작업해」를 Data 지휘가 기존 PR401 실행 담당에 배정했다. 다른 active merge writer는 지휘 최신 실행 기록에 없으며 이 개발선을 단일 통합선으로 지정했다. Academy READY, 새 branch/PR/엔진0, 운영 배포/DB/시트/IAM/예약 변경0.
- 원문 보존: PR399 exact head `6ede6198275309c9cc1e7da65c6e83dc064a0602`를 merge `fd9a651`로 승계했다. schema/type/projection/test의 calculationBasis nullable 원문을 함께 보존하며 공백·줄바꿈을 trim하지 않는다. AGENTS의 공급사 입력 잠금과 사람 정산 입력 보존 양쪽을 유지했다. 원본 작업 폴더의 dirty 문서2개는 읽어 옮기거나 수정하지 않았다.
- 원문 보존: PR400 exact head `3b4b803e9ad18b013935a347d4ce0f491558a18e`를 merge `35f8e10`으로 승계했다. F01-only publication, F86 STOPPED, 비활성 원본/서식 보존을 유지하고 NEXT 충돌의 양쪽 이력을 모두 보존했다. AGENTS의 현재 소비처 안내와 F86 보존 의미도 최신 지시에 맞췄다. 원PR 원문 커밋 모두 HEAD ancestry 검사 PASS.
- 검증: `npm run check` 전체 PASS(build/architecture/standards/access-boundary/Sheets/runtime-smoke/shadow/dashboard 포함; Vitest1685 PASS/14 SKIP). 추가 source+settlement71 PASS(67+4), F01/F86 presentation26 PASS(현행 F01-only 회귀1개 포함), diffcheck PASS. SKIP14는 emulator 미실행이며 persistence/cutover PASS가 아니다.
- 승계 절차: 이 내용과 검증을 기존 PR401에 push·원격 head 확인한 다음에만 #399/#400을 superseded 종료한다. 원PR/커밋/원문을 삭제하지 않고 공개 승계 설명을 남긴다. Canon 검사 예외/우회/기한 연장 없이 선점 충돌을 해소한다. 전체 원격 CI가 통과한 exact head만 main 통합한다.
- 남음/next_start_here: #401 main 통합 후 #403 담당이 최신 main으로 계약/보증금 상태명/수수료 근거를 함께 보존해 후속 통합한다. 기존 실패 수집 run37869754663과 runtime00015/미배포 사진 보강은 별도 운영 HOLD다. Claude 구독 접근 차단은 검토 PASS가 아니다. 최종 main/CI/readback 증거는 후속 이력으로 갱신한다.

### 2026-10-09 온라인 원천 주소 실행 경계 재검증

- 목적/대상 revision: 기존 PR401 `work/freepass-data/shared-sheet-dropdowns-before-rent`에서 main `b2777b59819d5fbaa4c650cd637c80b5e000c591`을 병합한 `173a53e4df3552d6a17bd14e097880d0dff4d25e` 기준. 새 엔진/개발선을 만들지 않는다.
- 변경: 기존 supplier-input 계약의 sourceBinding을 실제 온라인 capture CLI에서도 검사한다. 미지정/과거 주소는 Google 호출·출력 생성 전에 `SHARED_SHEET_SOURCE_BINDING_MISMATCH`로 HOLD. 명시적 `--from-batchget` 로컬 증거 import는 보존한다. 종합은 원천이 아니며 공급사 탭만 수집한다.
- 검증: build PASS, capture/canonical/job/retry 67 tests PASS, 잘못된 주소 실제 CLI exit1 및 출력 artifact 없음, diff check PASS.
- 운영 관측/남음: shared-sheet daily run `37869754663`은 2026-10-09T01:26:09Z에 원천 읽기 전 `DAILY_WRITER_GUARD_NOT_OK`(age10951s)로 실패했다. 유효시간을 임의 완화하지 않는다. 사진/과거 엔진 폐기 PR402는 main 병합됐지만 관측 runtime `freepass-data-read-00015-649`에 새 사진 보강 배포는 미확인이다. main 병합을 CUTOVER로 표현하지 않는다.
- 원천 역할: 손오공 RP012 ERP API가 차량/사진 원천이며 티카 기존 `tica_link`는 원문 이동 링크로 보존한다. 금액/차종 엔진을 복제하지 않는다. Claude 독립 검토는 구독 접근 차단으로 UNAVAILABLE이며 PASS가 아니다.
- next_start_here: 필요한 선점 diff는 #399 calculationBasis 원문 보존 → #400 F01-only 발행 계약 → #401 원천 연결 → #403 기간별 금액 순서로 기존 소유자가 통합한다. #399/#400은 main 미반영이며 계약 guard 예외 연장/우회/임의 close 금지. 이 기록은 운영 DB·시트 쓰기/배포/IAM/일정 변경 승인이 아니다.

### 2026-10-09 사진·폐기 최소 회수 main 병합 확인

- PR402 exact head d80a17aa073c74f83d921a321430aab403c0ffcd의 Canon/Core 원격검사 모두PASS 후 main563bfd214c0732ac6d1f815a15721f33ccf5cf1b에MERGED. 원본PR401에main을합쳐동일slice중복회수, 아래이력양쪽보존. PR399/400·정산/발행계약은손대지않음. 사진새코드배포/앨범readback미완료, Claude접근실패PASS아님. 이절이아래같은날의미병합관측보다최신이다.

### 2026-10-09 과거 실행 폐기 / 현행 소비처 연결 안내 / 사진 최소 안정화

- 목적/정본: 대표의 과거 버전 폐기 및 현재 사용처 연결 지시. PR397을 동일 이력/커밋으로 rename한 승계 PR401, 기준 e783f12(origin/main5bbe271 병합, behind0), Academy READY. 다른 dirty 작업 보존.
- 변경: pre-ONE frozen delivery CLI를 모든 모드에서 외부 명령 전에 RETIRED로 거부한다. workflow는 예약/신원/secret/외부 engine checkout/쓰기 없는 폐기 안내만 유지. 예외를 연장하지 않고 실제 pin 의존성을 제거하여 만료 baseline도 삭제. 원본/과거 receipt와 회귀 함수는 역사 근거로 보존. 현행 shared-sheet-daily 및 ERP 활성 writer는 이 변경으로 대체/중지하지 않는다.
- 현재 연결: ERP5-CONSUMER-RUNTIME 최상단에 실제 소비 계약/역사 관측 구분. ERP.com의 current main consumer가 Data catalog-compat/photo 경로를 사용하는 코드 확인. read runtime00015 READY와 실제 사진3개 JPEG200은 관측했지만 최근100개 요청8개503/동시25초timeout이 있어 전체 안정화 PASS 아님.
- 사진 코드: 기존 8-inflight/32MiB/30초TTL/공개상품 재검증/identity-key coalescing 유지. entry cap만32→64로 51장 album의 불필요한 count eviction 방지. 2초 미만 HTTP502/503/504만1회 재시도(동일 총 deadline). 느린 실패/timeout/401/403/404/429는 자동 재시도하지 않는다. TIMEOUT/TRANSPORT_FAILED의 비민감 typed audit code를 제공한다.
- 검증: 관련사진93PASS, delivery-owner15PASS, build/diffcheck PASS, repository canon-guard PASS. 전체 테스트 결과는 PR CI로 exact head 재확인한다. 운영 DB/시트/IAM/배포0.
- 남음: PR401의 contracts/ 선점 검사(PR399/400) 미해결, main/배포미반영. Claude 조직 접근 제한 FAILED/PASS아님. 사진수정 배포 후 대표 전체 album decode/readback 필수; 이미 관측한 사진200을 새 수정 효과로 계산하지 않는다. Canonical 전체전환/기존 ERP writer 폐기는 별도 권한·회차·원천대사 필요.
- next_start_here: PR401 exact head 검사 확인, 기존 정본 선점 PR과 통합 범위 결정 후 main 병합. 독립 검토 복구 및 승인된 read-runtime 배포 후 실제 사진/소비처 readback. 실패 guard를 지우거나 다른 PR임의폐기하지 않는다.

### 2026-10-09 최신 공통시트 주소 고정 / 과거 입력 연결 폐기 준비

- 목적/대상: 대표 지정 최신 공통시트의 각 공급사 탭만 정본으로 사용. PR397 `41a49213879027129f527bf31251c39300d56cab` 위 로컬 `020e47103880286dad0aa4ec34656a1f1d92b610`에서 수행, Academy READY. 다른 작업 트리 보존.
- 변경: supplier-input spec에 주소 SHA256와 fallback/종합 입력 금지, 과거 근거 보존 계약을 고정. daily workflow는 인증 전에 주소 불일치로 중단. frozen atom-refresh는 명시적 RP004/RP006/RP012/RP023/RP034만 사용하여 공통시트 등록 공급사 18개 코드의 과거 개별 시트와 RP031 pre-ONE 경로를 제외한다. 다른 온라인/개별 원천은 변경하지 않았다.
- 검증: delivery-owner 15 + shared-sheet capture/canonical 59 = 74 PASS, 대표 지정 실제 주소 binding PASS, tsc --noEmit 및 diff check PASS. 원본/이력 삭제 및 운영 쓰기 0.
- 남음: CODED/TESTED일 뿐 운영 폐기 완료 아님. PR397/main 미반영, 운영 secret 값과 최신 실행 readback 미검증. frozen engine ONE API 차단 및 owner/IAM safety gate 유지. Claude 조직 접근 제한 FAILED는 필수 독립 검토 PASS 아님.
- next_start_here: PR397 현재 head/중복 작업을 재확인하고 독립 검토를 복구하여 이 변경을 통합한다. 승인된 운영 전환 후 최신 주소 캡처와 소비처 readback으로 실제 전환을 입증한다. absent 탭을 옛 시트 fallback으로 복원하거나 상품 자동 삭제하지 않는다.

### 2026-10-07 보증금 P0 운영 반영 진입 — CI 통과 / 정본 작업선 차단

- 현재 main fetched72d486dc5f64f2a70c9ddc548ac7bdeb7f1f6ccc, PR397 head5f0df92f9f996284c7dc154fc95fc779d795b83f open/unmerged. GitHub Core CI37564624512 SUCCESS 확인: 로컬 jq 환경 HOLD와 구분하여 CI 실행은 통과로 기록한다.
- Canon Guard37564625055/job112609418563 로그 직접 조회: behind-main5(max30) 통과, laterPR399 contracts겹침 안내, ACTOR_OWNED_BRANCH_FORBIDDEN(codex/shared-sheet-dropdowns-before-rent) 실패. 요구는 work/<project-id>/<work-id>. 새 작업선 금지·실패 Guard 우회 금지 지시로 remote rename/새 PR/예외등록/force merge 없음. 기존 별개 work/freepass-data 작업선 임의 사용도 없음.
- 기존 deploy-read-runtime.yml은 main ref만 허용. 그러므로 아직 미통합 보증금 코드를 branch에서 운영 배포하지 않음. DB/시트값/IAM 변경0. 이전 ACTIVE/소비처 현재성 HOLD 유지.
- 지휘에 정확한 실패증거와 기존 B3Q Data 사진 계약·발행 담당(01a0e3f6-791d-7022-be65-71562fb87870), B3Q 지휘통제실(01a10e59-61f0-75f0-9516-b08e71622caa) 조정 경로를 전달. 공식 기존업무 이관/통합 line 결정 후 동일 코드 보존→main/필수검사→기존 읽기서비스 배포→실제 rate state 응답 대사를 이어간다. 운영 반영 완료 아님.


### 2026-10-07 보증금 P0 후속 — ERP compatibility 조건별 응답 판정

- 1차 Data수정0cc15a850096c0fed9fd629be33325e71bb4a10f에 이어 ERP 담당이 소비할 per-rate 판정 추가. exact code382f65bfb3c671d40310ab0e3d8e911e857769de. 기존 branch/단일쓰기 유지, DB·시트·권한·배포·스케줄 쓰기0.
- 기존 catalog-compat/v1 products.price[key] 응답에 depositState/label/reason 추가, UNKNOWN deposit:null, 확인필요 문구. meta.depositEvidenceVersion=catalog-compat-deposit/1. 기존 rent/기간·거리 key 및 다른 product필드 유지, 모든 등록 ERP/Admin/화이트라벨 compatibility소비자에 동일계약. 정책·파트너·사용자·차종 자료 변경0, reference RAW 조회 경로는 그대로.
- readIancarPublishedDeposit는 기존 승인 producer와 typed저장근거를 재사용: source/schema·vehicle·digest형식·sourceSyncedAt/direct ingest 연결·기존15분freshness·KRW금액/기간/거리·exacttuple·최저tier alias 및금지/유료규칙 충돌 검사. 확인된0만ZERO, 다른조건 양수는해당조건KNOWN. missing/불일치/stale는UNKNOWN. digest형식 검사는 비공개RAW 재해싱 검증이 아님. 판정은 기존Domain파일, adapter/infra가 공유하여 architecture경계 보존.
- 검증: npm check 정적/Node104/build/smoke/shadow/dashboard 통과, Vitest1673PASS14SKIP2FAIL(jq환경1+새reader테스트mock export누락1). mock수정 후 관련4파일134PASS/buildPASS. workers2/timeout20초 전체Vitest(환경jq1검사 명시제외)는1673PASS15SKIP1FAIL(수정전mock), 해당실패 수정후4파일 재검사PASS. alias최저tier와별도양수tier 보강 후 이안카66PASS/buildPASS. diff --check의EOF공백도 수정 후PASS. jq미실행을전체PASS로표현하지않음.
- 검토: 기능·개발 담당에 exactHEAD 읽기전용 독립검토 요청, ERP 담당에 rate state우선/null금액/표시문구 계약 인계. 검토·운영 반영 결과는 수령 전 완료로 세지 않는다.
- HOLD/next_start_here: 독립검토 및ERP에서새계약반영 후실제조건별화면/조회되읽기; 배포·DB persistence·원천실회차·수정전후운영증거 미수행, jq필수검사 환경HOLD, PR397/main미통합. Canonical oldACTIVE 보존과새보류원천의현재성표시 연결은여전히HOLD. 코드/로컬검증을운영반영으로확대하지않는다.


### 2026-10-07 보증금 P0 — 근거 판정 통합과 갱신 삭제 방지

- 목적/오더: 대표 최신 지시를 지휘가 단일쓰기 관리담당에 배정. 공란·누락을 무보증/0으로 추정하지 않고 미확인은 보증금 확인 필요. ERP 소비처 코드는 별도 담당이며 이 작업은 Data 경로만 수정.
- 시작:506ce1104d0faf3ba36198efb292fc355f0ce7cc clean, fetched main72d486dc5f64f2a70c9ddc548ac7bdeb7f1f6ccc. Issue24·PR397·398·399 조회, 관련 Data 보증금 파일 겹침 없음(기존 NEXT 경합은 단일쓰기 유지). academy:start READY.
- 구현 exact commit:0cc15a850096c0fed9fd629be33325e71bb4a10f. legacy 및 공통시트 정규화가 기존 assessDepositEvidence 재사용: 미해석 문자열을 숫자제거→0으로 만들지 않음; 누락/placeholder/금지/유료규칙 충돌은 UNKNOWN과 검수 사유. 무보증 근거와 실제0이 함께 있어야 ZERO. 양수와 조건 기간/거리 귀속 보존, 이안카 원천 조건별 판정/발행 경로 변경0.
- 기존 반환 계약의 UNKNOWN 표시를 보증금 확인 필요로 정합화. legacy RAW 근거 lineage에 공급사/상품종류/메모/free표시/형제요금 원문 연결(transform1.1.0), shared 규칙3으로 후보 버전 분리. RAW 자체 수정0.
- 이전 KNOWN/ZERO 금액이 새 UNKNOWN에서 제거되는 경우 source-change diff는 DEPOSIT_EVIDENCE_LOST_REQUIRES_REVIEW/BLOCKED. 승인해도 전체 refresh 거절, 이전 state/amount/revision/binding/outbox/ACTIVE 불변을 검사. 이전값은 이전 증거로 보존되며 새 원천 binding으로 승격하지 않음.
- 검사: 전체 npm check의 arch/standards(기존 PARTIAL 의미 유지)/data-access/sheets104/build/read-smoke/shadow/dashboard 통과. 전체 Vitest1668PASS14SKIP4FAIL: 환경 jq 부재1, 동시실행5초 timeout3. 새 missing-evidence 검사 추가 후 관련6+ingestion+실패3파일을 workers2/timeout20초로 실행:298PASS/1SKIP(jq 의존 검사만 명시 제외), build 재통과. 전체 PASS라고 표현하지 않음. git diff --check PASS. 비공개 전체로그는 로컬 tmp에 보존.
- HOLD: jq 환경 필수검사 미통과, 원천 실제 회차/전후 영수증·DB persistence·배포·ERP 소비처 실측 미수행. 기존 KNOWN/ACTIVE 보존 가드는 삭제방지이며 새 보류원천을 현재확정으로 보이지 않게 하는 freshness/보류 표시 연결 완료가 아님. ERP compat의 최신UNKNOWN 소비와 old ACTIVE를 구분해 검증해야 한다. PR397의 기존 branch Guard/main 미통합도 별도 HOLD.
- next_start_here: 기능·개발 담당의 exact0cc15a8 읽기전용 독립검토 → 지휘 취합 → ERP 담당의 기존 소비계약에서 조건별 state/amount/근거 및 보류현재성 검증. 이번 DB/시트값/권한/배포/스케줄 쓰기0, 새branch0, 운영값 일괄채우기0.


### 2026-10-07 현행 담당 지도 — 4개 채팅으로 통합

대표가 지휘채팅에서 “탭이 너무 많은데 한번 다시 잘 생각해서 봐봐”라고 지시한 뒤 지휘 담당이 기존 결과를 인계하고 4방으로 통합했다. 해당 턴의 기능·개발 이름 변경 및 아래 5방 archive 성공 영수증을 read_thread로 확인했다. 아래 9방 생성 기록은 과거 이력이며 현행 배정은 이 표를 따른다.

| 현행 채팅 | ID | 담당 |
|---|---|---|
| [GHD] FREEPASS-DATA · 지휘·조정 | 01a11439-d01c-7ee1-9fa0-75726182c44b | 전체 Data 오더·단일담당 배정·결과 취합 |
| [GHD] FREEPASS-DATA · 공통 시트 | 01a10ef3-e5bf-7660-bf5e-773c20c77465 | 입력 정본/UI/라이브 관리 + 화면 검증·행 감소 추적 |
| [GHD] FREEPASS-DATA · ERP 연동 | 01a10f56-3680-7b91-8337-a1e907fc391a | 기존 ERP 소비처 연동·기존 모니터 범위 |
| [GHD] FREEPASS-DATA · 기능·개발 | 01a1143d-a7d4-7c02-a9b5-e2eda5611fc7 | 원천→Canonical/API/계약/품질/회귀 + PR 통합 검토 |

- 보관 완료: 정본 통합(01a11436-339a-7223-956f-2f114892e64c), 입력 화면 검증(01a11436-3867-7c03-b7b9-e00e55c7e065), 시트 변경 추적(01a11436-40a1-7cc1-b1b9-92aa84bc618e), 원천 수집·정규화(01a1143d-ae0e-7a13-bd1d-887a65efb8ad), 데이터 품질·검증(01a1143d-b3a8-7620-b3c7-c8345614eddc). 결과와 채팅은 삭제하지 않으며 보관방 신규 실행 없음. 기존 B3Q 사진계약·발행 담당도 유지한다.
- 변경 추적 인계 보고(여기서 재실측 아님): 종합182×74/본문146, 이전296행도 본문146이나 순서·내용 상이. 필터 요청은 값/삭제/축소 요청0. Data 실행37554930627은 쓰기 skipped, ERP F01/F86 대상은 공통 입력 시트와 다름. 개별 편집/Workspace/AppsScript 감사 증거가 없어 writer는 HOLD. 링크 편집/서비스계정 writer 권한과 문서의 보기 설명 불일치도 보고만으로 권한 변경하지 않는다.
- 공유파일/Git/라이브 단일쓰기 담당은 기존 공통시트 관리 채팅 유지. 이번 작업은 현행 지도·보관 이력 문서만 수정하며 시트/권한/행 복원/DB 쓰기0. 점검 재실행과 신규 기능 구현 없음.
- 대상 revision:160dbcfa36c6bf0679f4e55071aef4f7c7a17761 clean. 검증: 대표 지시/보관 성공 영수증, 문서 diff --check. next_start_here: 지휘에서 기존 완료 보고를 취합해 4담당 중 한 곳에 후속 오더 지정; 행 감소 writer/실제 공급사 계정 필터 검증은 증거 확보 전 HOLD 유지.


### 2026-10-07 대표 후속 지시 — FreePass Data 전체 지휘·조정

- 이전 공통시트 한정 창구를 전체 FreePass Data 지휘로 확장. 현재 이름은 [GHD] FREEPASS-DATA · 지휘·조정, ID는 01a11439-d01c-7ee1-9fa0-75726182c44b 그대로다. 아래 최초 생성 기록의 이름은 당시 이력으로 보존한다.
- 생성·변경 증거: 지휘채팅의 대표 직접 지시 “여기는 프리패스 데이터를 지휘하는거야”, “채팅방이름 바꿔야지 프리패스 데이터 관련이야…” 및 해당 턴 set_thread_title/create_thread/move_thread_to_sidebar_section 성공 영수증을 read_thread로 확인. [GHD] FREEPASS-DATA 사이드바 그룹에 지휘+기존5+신규3 배치. 채팅 생성은 기능 구현 완료가 아니다.
- 기존 공통시트·ERP 전담방과 정본 통합·입력 화면 검증·시트 변경 추적 방을 유지한다. 새 담당의 최초 업무는 기존 코드/진행 PR/담당의 읽기전용 확인이며 기존 점검을 재실행하지 않는다.

| 담당 채팅 | ID | 담당 범위 |
|---|---|---|
| 공통 시트 | 01a10ef3-e5bf-7660-bf5e-773c20c77465 | 공통 입력 정본·UI·라이브 수정, 현재 공유파일/Git 단일쓰기 담당 |
| ERP 연동 | 01a10f56-3680-7b91-8337-a1e907fc391a | 기존 소비처 ERP 연동 범위 유지 |
| 정본 통합 | 01a11436-339a-7223-956f-2f114892e64c | main/진행 PR/CI/충돌 및 통합 순서 읽기 점검 |
| 입력 화면 검증 | 01a11436-3867-7c03-b7b9-e00e55c7e065 | 입력 UI·메모·필터·보호 읽기 점검 |
| 시트 변경 추적 | 01a11436-40a1-7cc1-b1b9-92aa84bc618e | 행 감소·동시 변경의 실행 주체/로그 조사 |
| [GHD] FREEPASS-DATA · 기능·API | 01a1143d-a7d4-7c02-a9b5-e2eda5611fc7 | Catalog V1 도메인·명령·읽기 API·권한/계약·Console 데이터 기능 |
| [GHD] FREEPASS-DATA · 원천 수집·정규화 | 01a1143d-ae0e-7a13-bd1d-887a65efb8ad | RAW·수집 어댑터·정규화·source head·Canonical 승격 |
| [GHD] FREEPASS-DATA · 데이터 품질·검증 | 01a1143d-b3a8-7620-b3c7-c8345614eddc | 데이터 품질·lineage/감사·정합/신선도·release/회귀 검증 |

- 기존 B3Q 사진계약·발행 담당 01a0e3f6-791d-7022-be65-71562fb87870도 보존한다. 원천/품질 채팅이 사진 발행·ERP·시트 UI 담당을 복제하지 않는다.
- 지휘는 전체 목표·담당 한 명·범위·의존성·완료조건을 정해 배정하고 결과를 취합한다. 공유파일/Git/라이브 실행권은 명시적인 담당 조정 전 기존 단일쓰기 담당 유지. 이번 변경은 문서만, 시트/DB/권한/배포/일정 변경 0. 새 원장/예약/branch 없음.
- 대상 revision: e3cc5c82a9cbc9cebb0f2c64944b5def8b89acc1 clean에서 시작. 검증은 원본 사용자 지시와 도구 영수증 조회, 문서 diff/공백 검사. 기능/운영 테스트 대상 변경 없음.
- HOLD/next_start_here: 신규3채팅의 최초 읽기 점검 결과를 지휘에서 취합한 뒤 중복없는 다음 실행 담당/범위를 지정한다. 상시 자동 배정·운영 감시 또는 기능 구현 완료로 표현하지 않는다.


### 2026-10-07 지휘·조정 최초 취합 / 단일 쓰기 담당 인수

- 공통시트관리 01a10ef3-e5bf-7660-bf5e-773c20c77465가 라이브/정본실행코드/공유파일 단일쓰기 담당 유지. 현재 실행중라이브쓰기0, 작업폴더52d372cba3652e71c1a1ec91585e6a71a6195341 clean 확인 후 이 기록만 수정. 점검3채팅은 읽기전용 유지, 보고만으로 라이브 수정 승인 대체하지 않음.
- 조정채팅01a11439-d01c-7ee1-9fa0-75726182c44b 수신보고(이 절에서 별도실측 아님): main72d486dc, PR397 actor-owned branch Canon Guard 차단·ERP398충돌/이전.3·정산399보존 필요. 각 최신head/검사 실제증거는 해당담당의 최신결과로 재확인한다. 과거397 head2c85b55로 실행금지.
- 로컬확인: package.json check:sheets가 shared-sheet-ux.node.mjs를 포함하지 않음. 수동 UX회귀75PASS와 CI필수검사 연결은 별개다. 후속 최소코드수정 후보로 남김(이번조정인수는코드쓰기0).
- 화면담당 수신보고:962머리글/메모·12입력100×74·9pt/날짜 일치, 웰릭스메뉴열기성공, 공급사계정검증HOLD. 종합182행·드롭다운784칸잔존은 판정/변경 추적 중, 값/행/목록 자동복원/삭제금지.
- 남음/next_start_here: 변경추적담당 완료근거 → 조정채팅 중복없이 최소후속배정 → 관리담당이 exact현재정본·검사·라이브수정범위를 검증 후 실행. 조정기록은 기존NEXT만 사용, 새원장/예약/branch없음.


### 2026-10-07 대표 요청 — 공통시트 지휘·조정 창구

대표가 오더받을채팅을 정해 각담당에게 전달하고 중복없이 모든업무를 아우르라고 직접 지시. 기존프로젝트에 [GHD] FREEPASS-DATA · 공통시트 지휘·조정(01a11439-d01c-7ee1-9fa0-75726182c44b) 생성, 기존5담당 상태/범위 확인 및 진행중업무 재실행없이 오더배정/검증/취합하도록 초기오더 전달. 관련 내부담당 메시지·상태조회 허용, 외부발송/배포/권한/운영쓰기 승인 대체 아님.

창구: 조정채팅에서 목표·범위·담당1명·의존성·완료조건을 정해 필요한 담당에게만 전달. 기존목적이 진행중이면 새 작업 대신 보완오더. 공유파일/Git/라이브 실행은 단일담당, 현재 공통시트 관리 담당만 시트쓰기. 정본통합/화면검증/변경추적3채팅은 읽기전용, ERP기존담당범위 유지. 수신/실행/검증/완료/보류 구분, 전달성공=완료 아님.

새 원장/branch/worktree/DB/예약/상주프로세스 없음. 기존NEXT와각채팅 결과를 공용재개점으로 사용, 조정채팅은 파일쓰기 전에 관리담당과 조정. 상시자동배정·감시는 실제설정없음. next_start_here: 조정채팅 최초5담당 현황표 → 기존3점검채팅 최초결과 → 필요후속은 단일담당 배정.


### 2026-10-07 대표 요청 — 공통시트 관련 업무 채팅3개

기존 프로젝트·작업선 재사용, 새 브랜치/worktree 없음. 세 채팅은 읽기전용 실제점검과 구체적인 다음행동을 담당하며 시트/공유폴더파일/인덱스 변경은 공통시트 관리 담당만 한다. 삭제금지·단일입력정본·최신 UI2026-10-07.3 유지.

| 채팅 | ID | 범위 |
|---|---|---|
| [GHD] FREEPASS-DATA · 정본 통합 | 01a11436-339a-7223-956f-2f114892e64c | PR397/main/ERP 작업선 최신규칙·CI·충돌·통합순서 점검, 직접 merge 없음 |
| [GHD] FREEPASS-DATA · 입력 화면 검증 | 01a11436-3867-7c03-b7b9-e00e55c7e065 | 필터/경고형보호/9pt/날짜/공급사용메모·목록 검증, 데이터/필터조건 쓰기 없음 |
| [GHD] FREEPASS-DATA · 시트 변경 추적 | 01a11436-40a1-7cc1-b1b9-92aa84bc618e | 종합행감소·동시본문변경의 writer/실행로그 조사, 자동화/행복원/DB 쓰기 없음 |

기존 ERP 연동01a10f56-3680-7b91-8337-a1e907fc391a 범위 유지. 신규3채팅 create_thread 영수증 확인, 최초진행 snapshot 확인은 별도이며 업무완료로 세지 않는다. next_start_here: 각 채팅의 최초실측결과를 해당채팅에서 확인하고 라이브수정 필요사항은 이 공통관리채팅에서 단일실행한다.


### 2026-10-07.3 공급사용 머리글 메모 — 현행

- exact implementation commit `0641316457cbd52a997f637785ddff4783b60fad`, 기존 PR397.

대표 지시: 입력 안내를 먼저, AI 문구 제외, 관리 설명은 아래 짧게. uiOwnership.supplierHeaderNotes의 74개 안내를 각 머리글 메모 첫 부분에 두고, 마지막에 관리 안내 한 줄만 둔다. 정책 의미는 기존 Commercial Catalog를 따르며 새 정책 사전/공급사 조건을 만들지 않는다. planSupplierHeaderNotes는 정확한 전체 머리글을 확인하고 note 필드만 쓴다. 이후 UI 계획기도 같은 메모를 사용하여 과거 기술 문구를 복원하지 않는다.
실제13탭×74열=962개 메모 새 조회 모두 일치, 머리글 값 변경0, 본문값/수식/행/열/보호/필터 쓰기0. 비공개 전후 보존.75tests PASS. 정본 baseline2026-10-07.3. UI 렌더는 미확인이나 메모 내용은 API 되읽기로 확인. next_start_here: RUNBOOK 이 최신 절 → spec supplierHeaderNotes → planSupplierHeaderNotes.


### 2026-10-07.2 현행 수정 — 필터와 머리글 보호 충돌

사용자 웰릭스 실제 화면에서 보호된 셀/개체 편집 오류 확인. 이전 .4 강제 머리글 보호가 기본 필터 사용을 막으므로 현재는 경고형 보호(warningOnly=true)로 전환한다. 이 최신 절이 이전 강제 보호 설명보다 우선한다. 기본 필터 사용 우선, 머리글 수정은 경고이며 권한 강제 차단으로 표현하지 않는다. AI 실행기의 표시필드 허용·삭제/행축소 금지는 유지한다.
라이브13개 헤더 보호의 동일 ID·range를 유지하고 warningOnly만 변경, 적용 응답 모두 true 확인. 입력값·행·열 삭제 요청0. 정본 baseline2026-10-07.2, 계획기도 경고형을 재생성하도록 수정,74tests PASS. 비공개 전후/요청 영수증 보존. 사용자 계정 실제 필터 재시도는 아직 미확인; 다음은 웰릭스 필터 동작 확인.


### 2026-10-07 필터 오류 조사 / 전체 열 범위 정정 — PERSISTENCE VERIFIED / UI HOLD

- 사용자: 필터 시 문제가 발생했다고 표시. 정확한 탭/동작/문구 clarification 대기. 현 브랜치 e4a28a1e92ea6de99d9025ab7eed6624fcb21edd, main e486d0e 확인; 신규 branch/merge 없음.
- 기존 보호13개 현재 full metadata 재확인. 모두 pyh관리계정 편집가능. 기본 메타데이터에 보호필드가 없는 것을 부재로 보지 않는다. 원인으로 단정하거나 보호 해제하지 않음.
- 실제 불일치: 종합 basicFilter A1:BJ174(62열), 현재74열·184그리드. 기존 criteria 출고불가 숨김 유지, setBasicFilter 한 요청으로74열·그리드전체 설정. 공급사12탭100×74는 정상범위, 수정0. 삭제/입력값/수식 요청0, 첫 full metadata 조회용 A1 폰트9 재설정1요청 별도.
- 새 조회에서 전체74열·그리드182 필터 범위 확인. 관측 사이 종합 행수184→183→182와 본문2714좌표 변화, 전후 값동일 검증 불성립. setBasicFilter에는 행삭제/값변경 없음; 외부 작업/동시편집 가능성 HOLD, 자동 원복 금지. 비공개 before/after 증거 tmp 보관.
- 정본 baseline2026-10-07.1 filterPolicy·planFilterRangeRepair·테스트74PASS. 첫 academy 검사 DIRTY_WORKTREE(내 준비코드) HOLD, 준비코드 커밋 후 실제 READY receipt 확인하고 라이브 실행.
- HOLD: 사용자 실제 오류 재현·해소 미확인, 브라우저 시트탭없음, 계속 줄어드는 종합 작업주체 미확인, capacity300불일치. 보호 관련 가설과 확인된 범위 오류를 구분한다.
- next_start_here: 사용자 exact 탭/동작 답 → 보호/필터 조건·세션 계정으로 재현. 범위만 맞췄다고 필터 오류 완전해결 선언하지 않는다. 동시 입력/삭제 원인 조사 전 값·행 복원/반복 쓰기 금지.


### 2026-10-06 AI Core·AI-OPS 실제 학습과 공통시트 적용 체크포인트

- learning implementation commit cb2717e65324702a6a9e8fb38f3f35ff8e859eca. B3Q 기존 상황실 thread01a10e59-61f0-75f0-9516-b08e71622caa에 send_message_to_thread 성공 영수증 확인. 수신 전달 완료이며 담당 인수/main 통합은 아직 미확인.

- 읽은 정본: C:/dev/ai-core AGENTS.md → WORK_READ_FIRST.md → docs/AI_WORKING_STANDARD.md, Core revision6088a502915408853d2607bbea56d7d57a2d450c. C:/dev/ai-ops AGENTS.md → docs/README.md → docs/AI-OPS-PC-세션-규격.md 및 GPT-인수인계-20261006.md, Ops revision24d11d2b6305f60205ece9961dfafc37e1ae7738. 문서를 복제하지 않고 이 경로로 이어 읽는다. 현행 GHD 오더 → B3Q 상황실 경로가 과거 B3Q/Claude 고정 표기보다 우선한다.
- 실제 활용: Core scripts/duo.mjs inbox 실행(열린 과거2건은 타 업무, 본 세션이 인수하지 않음). academy-start.mjs --task 공통시트 삭제 금지·규격 정합 및 기존 인계 기록 --root C:/dev/freepass-data --track document: READY, target acefa2e85571b6b4fcee7b7d7a92e8b3ca3e7d70, blockers0, warnings0, 새 자산 없음. 시작 receipt가 main 반영/시트 적용 완료를 뜻하지 않는다.
- 재사용 실행조건: supplier-input-sheet-spec.v1.json .5 + RUNBOOK 맨 위 및 AGENTS가 공통시트 기준. shared-sheet-ux의 표시 허용 검사, shared-sheet-lightweight의 tab inventory/축소금지, 기존 Node73 회귀 및 NEXT 정확한 commit pin 사용. Google Sheets connector는 이전 실제 live read/write 증거가 있는 pyh 계정 경로를 재사용하며 이번 학습 작업에서 시트 쓰기0. 차종 판단은 ai-ops 차종-기준-한장만, 정책 의미는 기존 Commercial Catalog. bogi.mjs는 기존 정본 숫자 조회 후보이나 이 업무에서 숫자 조회/실행하지 않았으며 접근 가능 판정으로 세지 않음.
- 다른 담당 요청: B3Q 상황실의 기존 Data 검토·반영 담당이 PR397을 현재 main과 비교하여 삭제금지 .5/UI .4 규격·CI·독립검토를 확인하고 통합까지 추적. 목적: 오래된 main/AI/ERP 작업선이 현재 사용자 규칙을 덮어쓰는 일 방지. 완료조건: main의 실제 commit과 동일 규격 되읽기, ERP 기존 작업선에서 동일 정본 수령 확인, 양쪽 NEXT 이력 보존, 겹치는 본문 변경 없음. ERP 구현은 별도 기존 담당 범위, 본 세션에서 중복 구현/병합하지 않는다.
- 요청 없음: 새 DB·예약·상주프로세스·브랜치·카톡/메일 발송·권한 확대·원격 화면 점유. 기존 Data 단일 정본/실행담당 유지, 무거운 통합 검증은 B3Q 담당, GHD 업무 화면 보호.
- 의존성/HOLD: main 미반영·ERP .3 이전 정본, 지속 감시/운영 pin 없음, 종합296 vs300, 보호 현재 inventory 재확인. B3Q 수신은 전송 영수증과 담당 인수/실제반영을 구분하여 추적한다.
- next_start_here: PR397 → 위 삭제금지 감사 exact commit e8bff40939ef2e59fcd7ff6e5a183622d8e8fc68 → RUNBOOK 최신 .5 절. 현재 공유 체크포인트를 이어받고 새 지침/원장/구현을 만들지 않는다.


### 2026-10-06 공통시트 비휘발성·브랜치 정합 감사 / 삭제 금지

- exact safety implementation commit: `e8bff40939ef2e59fcd7ff6e5a183622d8e8fc68`, PR397.

- user: 이제 삭제 금지, 규격 정합·main/브랜치 분기 확인. 라이브 쓰기0.
- main 6df910c74561cf1cfc589abf3fde8fcf02ca347b: UI/규격 lock 미포함. PR397 OPEN, 현재 작업 HEAD845eef7의 규격 .4만 최신. ERP branch 9bb60b6a3efeea4a42a2a6c3f6a23111a8d60542는 .3, UI 소유권 미포함. 별도 런타임4파일 변경과 겹치는 NEXT는 통합 시 양쪽 이력 보존 필요. 자동 merge/rebase/브랜치 삭제 없음.
- 실제 읽기: 12입력100행×74열, 종합296행×74열, 각14개 유한 상태/상품 TEXT_EQ. 962헤더와 표본 날짜/9pt/상태9목록 drift0. 종합300정본과4행 차이는 HOLD, 자동 복구 없음. 보호13개는 이전 적용 영수증 근거이며 이번 기본 metadata가 보호를 반환하지 않아 현재 보호 재확인은 HOLD.
- 빈틈: 과거 열삭제 계획기 및 경량 rowCount 축소/압축 경로가 남아 있음. 최신 사용자 삭제 금지를 정본 .5 destructiveChanges=FORBIDDEN에 기록하고 두 경로를 데이터 접근 전 차단. 현재 UI 적용은 .4 유지, 라이브 쓰기0. 73 Node tests PASS(과거 정책 fixture는 명시적으로 현재 잠금 제외).
- HOLD: PR397 미병합, ERP .3 미동기화, 전체 공급사 본문/금액·정책 audit 미수행(이번 규격 표본 검사), 관리자 API 우회, 운영 pin/자동 감시 미설정.
- next_start_here: PR397의 .5 정본·삭제 방지 코드를 main 통합할 때 현재 main 및 ERP 겹침 확인 후 동일 정본 사용. 오래된 브랜치로 라이브 시트 쓰기 금지. 새 explicit user decision 없이는 삭제/축소 경로 활성화 금지.


### 2026-10-06 공통시트 UI·수정 소유권 고정 — PERSISTENCE VERIFIED

- exact implementation commit: `4e9eceae213367ef8aebd3c75ec4f329c21c0a08`, PR397.

- 대표 최신 지시: UI/UX와 수정 주체 고정, 날짜 yy-mm-dd, 작은 글씨, 인도완료·취소·진행중 표시. 정본 baseline supplier-input-presentation/2026-10-06.4 / uiOwnership.
- main 6df910c 확인, 겹침은 dashboard 감사 산출물만; PR397 기존 공급사 시트 작업 이어감. 입력은 공급사 담당자, 표시 규격은 대표 승인 Data 관리 경로, 종합은 기존 생성 경로, helper는 Data 관리.
- 실제: 13탭 9pt / 날짜 두 열 yy-mm-dd / 머리글 소유권 메모 962칸 / 상태 9개 고정 목록(공급사12탭) / 세 가지 정확한 상태 색 추가. 전체 행 색·수식·정책 드롭다운 추가 없음. 머리글 A1:BV1 실제 보호13개, pyh 관리 계정·Google 소유자 수정 가능, 본문 입력 유지.
- 실행기 scripts/shared-sheet-ux.mjs는 입력값·수식·구조 쓰기 차단, 정확한 inventory·머리글 및 보호 소유권 drift HOLD. before/after와 원본 사본은 비공개 증거로 보존. 새 조회 입력값/수식 차이0, 9pt/날짜 drift0. 72 tests PASS.
- HOLD: 소유자/관리계정 직접 API 우회 가능, 자동 감시 미설정, 실제 렌더/속도 미측정(현재 IAB 탭 없음), 종합 실측296행 vs 정본300행(이번 UI 작업 구조변경0). 공급사 입력 권한을 확인하지 않고 종합/helper 전체를 잠그지 않음. ERP 연결은 별도 세션.
- next_start_here: RUNBOOK 맨 위 UI 현행 규격과 JSON uiOwnership을 먼저 읽고 승인된 표시 계획기 사용. 새 지시 없는 데이터 변환/삭제/탭 복원 금지.

### 2026-10-06 ERP 후속 — AI Core 종착역 재점검 / DEV-06 PR

- 목적: 대표 «종착역으로 업무, AI Core 확인» 정정에 따라 기존 PR #398을 이어서 보강. Core main `6088a502915408853d2607bbea56d7d57a2d450c`의 AGENTS/WORK_READ_FIRST/헌법/continuity/sunset을 확인하고 target `001cd03f311c610620bb15fcbe02544ee96597c6`의 Academy READY를 받았다. 앞선 작업은 시작 전 Core 확인 누락이 있었고 사후 READY를 최초 작업 승인으로 소급하지 않는다.
- 작업 연속성: 새 PR·원천 writer·중복 저장 경로 없음. 기존 actor-prefix 가지는 PR #398의 역사적 이름으로 유지하며 새 가지를 복제하지 않았다. PR #397 최신 `754f69d251996b0828df20c0d5e424108724edd0`를 merge `a39c951`로 받아 supplierManagement/현행2026-10-06.3 및 두 세션 handoff를 모두 보존했다. 시트 쓰기0.
- 구현 exact commit `646700ed814d1c2186ed7160eefbcd12a078f26d`: 기존 점검기의 필수 compat collection 선택 추가(누락 fail-closed), Canonical consumer/projection/schema/authority/non-empty/manifest/digest metadata 검사 보강. digest 내용·최신성·원천 parity는 기존 gateway/3자 대사 책임을 유지한다. 종착역은 기존 경계를 완성하고 대체 경로 보존·readback·rollback 이후 임시 브리지 종료를 판정하는 것.
- 검증: runtime smoke10/10, architecture/data-access boundary, diff check PASS. 운영/TypeScript 변경 없음, 전체 Vitest 미재실행. tool doctor는 gcloud·Claude CLI MISSING. claude:status AVAILABLE는 신원/실행 성공 증거가 아니며 공식 exact-head review 호출은 FAILED/CLAUDE_PROCESS_FAILED, 답변 없음. Core CROSS_AI_LOG에 로컬 기록(아직 원격 미반영), 독립 검토 미통과.
- 학습환류: 사용자 수정1/재작업1/false completion0, Episode FREEPASS-DATA-ERP-CORE-20261006(대상646700e). 기존 academy:closeout 결과 HOLD/EPISODE_FEEDBACK_HOLD, 원인 INDEPENDENT_REVIEW_UNCONFIRMED. 비공개 임시 work-result/episode에 세부 증거 보존; 공통 규칙 자동 채택이나 운영 승인으로 표현하지 않는다.
- 남음: 독립 검토·CI·#397→#398 main 통합, 기존 daily WIF fresh dry-run/실제 ownership/head/Canonical 대사, 승인된 저장·release 및 ERP.com readback. 인증 접근 없는 PC에서 별도 로그인·키 복제·fallback·새 예약으로 우회하지 않음. 현재 DEV-06/10 PR, 다음 독립 검토/CI와 main 통합; PERSISTENCE/DEPLOYMENT/CUTOVER HOLD.
- next_start_here: [ERP 소비처 런타임](ERP5-CONSUMER-RUNTIME.md#공통-시트--erp-연결-준비--2026-10-06) 현행 supplierManagement 및 필수 collection 설정 → PR #398 exact head 검토 → 기존 daily WIF fresh dry-run → 해당 계획 운영 경계 및 소비자 대사. Core 로컬 상의 기록은 담당 Core 작업선으로 반영해야 함.

### 2026-10-06 공통 시트 ERP 연동 별도 작업 — CODED / STATIC CHECKED / TESTED, 운영 HOLD

- 작업선 `codex/shared-sheet-erp-integration`, 별도 managed worktree. 기반 `86392a056ccb03fac43eaf1722c6ec86f3c90b7e`/PR #397, fetch한 main `43201d4773c301bb0344777a9235309d17558ddc`. 열린 #395(차종 판정 옵션)는 미통합, 원래 checkout/시트 관리 변경 보존. 시트 값/서식/드롭다운/행 수 쓰기0, ERP 저장소 수정0.
- 구현 exact commit `2ea3c5d396c57085aba806cc27691d2b0153d264`: 기존 runtime smoke에 `READ_RUNTIME_CHECK_COMPAT_ONLY=1` 추가. consumer identity/bridge authority/target/시각/map/count 검증, 원문·토큰 미출력. 성공도 Canonical/release/cutover false. 실제 ERP 설정 이름과 WIF·운영 순서는 [ERP 소비처 런타임의 공통 시트 연결 준비](ERP5-CONSUMER-RUNTIME.md#공통-시트--erp-연결-준비--2026-10-06).
- 검증: node runtime smoke8/8 PASS(오염 authority·다른 tenant·잘못된 collection/count·원문 비노출 포함), architecture/data-access boundary PASS, git diff --check PASS. TypeScript 코드 변경 없음; 전체 Vitest 재실행 없음.
- 기존 private 10-06 캡처171행을 memory 계획기로 재실행: writes0, held38, 공급기간675/선계산675 일치, 수수료 각 측 UNKNOWN214. empty memory writerReady=false는 운영 ownership 관측이 아니다. fresh 운영 source/기존 Canonical 대사·저장 증거로 확대하지 않는다.
- 현재 PC PATH/표준 설치 위치에 native gcloud 실행기 없음, 표준 Roaming freepass-data config/ADC 없음, consumer 환경변수 없음: HOLD_ENVIRONMENT_AUTH_UNAVAILABLE. 기존 shared-sheet-daily workflow/WIF가 존재함을 코드로 확인했으며 운영 pin·현재 변수·새 run은 미검증. 운영 적재/배포/스케줄/IAM/writer 변경/ERP 전환 미실행.
- next_start_here: #397 범위 통합 검토 → 기존 daily WIF의 fresh dry-run과 exact-head/private evidence → 승인된 Canonical apply·되읽기 → 기존 READY/ACTIVE 게시 → 호환 transport와 Canonical 읽기를 별도 검증 → 기존 pilot:check 3자 대사와 ERP.com/각 대상 실제 readback. 인증 접근이 복구되기 전 비밀번호/키 복제/legacy fallback으로 우회하지 않는다. 운영 승인 대상은 구체적인 fresh 계획을 준비한 뒤 정한다.

### 2026-10-06 공급사 공통 시트 관리 기준 확정 — CODED / 운영 자동 감시 미설정

- 구현 pin `88004cfe57bd14a4f66714b7b93605d0838e55b5` (PR #397), 관련 시트 검증69/69 PASS. 다음 handoff 커밋은 이 pin 기록만 추가한다.

- 대표 «이제 공급사들 여기서 관리할거니까». 현행 supplierManagement와 버전2026-10-06.3에 공통 입력 권한·기존 시트 대조 전용/자동 덮어쓰기 금지·공급사코드+차량번호 식별·미확인 차이 HOLD·공통 시트/ERP 세션 분리를 기록했다. API/홈페이지 직접 공급사 경로는 변경하지 않음.
- 읽기 대조: 공급사 원본15파일/18코드 및 현재12입력 탭, 추가 F01 주상품 조회. 현재 입력의 실제 차량번호 누락 발견0, J&J 상태2차이·스타2대 원본빈값/공통금액 존재·연식15차이. 표시 차이와 원본 오류 가능성을 구분하며 수정0. absent 스위치플랜8·에스에이30·연카0행은 탭 부재로 별도 HOLD. F01의 실제차량12개 미조회는 게시 조건/검증 HOLD 원인 확인 필요. 정책은 현재 차량 귀속 근거 부족으로 비교 HOLD.
- 비공개 전수 조회 및 차이 기록: checkout 밖 freepass-sheet-comparison-20261006의 snapshots.json/audit.json/비교결과.md. 종합296행 drift 관측/재복원 없음. 이번 관리 결정은 규격/권한 기록이며 라이브 값·서식 변경0, 자동 감시·운영 cutover 완료 아님.

### 2026-10-06 공통 시트→Data→ERP 수집 범위 정합 — CODED / TESTED / 실제 시트 읽기 검증

- 대표 «프리패스데이터에서 공통시트 데이터 잘 연동해서 erp 구성». ERP 대상은 기존 계약의 ERP.com으로 잠정 해석(대상 확인 질문 답 미수신). ERP 소비자 인증/호환 API는 기존 구현을 사용하며 ERP의 별도 원천 writer를 만들지 않는다.
- 구현 pin: `ccc5094ddf54d698e71dd64b45f097c871c6cab5` (PR #397). 이 다음 기록 커밋은 구현 pin을 명시하는 handoff다.
- 현행 기계 정본 버전 supplier-input-presentation/2026-10-06.2. 수집기 및 빈 칸 입력 export를 현재12탭/15코드에 맞췄다. 전체 등록15탭/18코드는 보존, absent3탭은 보고서 HOLD. PARTIAL/COMPLETE coverage와 Domain head 판정 유지; canAssertSourceAbsence=false, 부재로 기존 재고 삭제/판매완료 금지. 없어진 등록 탭이 다시 나타나면 capture는 scope drift로 멈춘다.
- 실제 Sheets connector 조회12탭/171행 전후 effectiveValue 동일, 날짜 실제 값 보존 캡처·정규화 확인: VALID133, 나머지38행은 연식/등록일23·차종확인5 등 차량번호/값 근거 문제로 HOLD. UI 후보를 차종 정본으로 인정하지 않음. 원문·보고서는 checkout 밖 비공개 증거 디렉터리, 운영 쓰기0.
- 검증: 관련 Vitest147/147, 시트104/104, TypeScript build 및 architecture/data-access checks PASS. 전체 Vitest1651 PASS/14 SKIP, runtime-policy watchdog1 FAIL(로컬 Git Bash의 jq 미설치); 전체 PASS로 표현하지 않는다.
- HOLD: 운영 source ingestion/배포/main 병합/ERP readback·cutover 미실행, 운영 신원과 consumer wiring은 이 환경에서 확인 불가. Canonical 미확인38행을 임의 보정하지 않음. 종합은 새 조회296행으로 drift(기준300), 외부 작업 보존을 위해 이번 재복원 없음. 지속 자동 강제·ERP 반영 완료로 확대하지 않음.
- next_start_here: PR #397의 현행 범위 변경 검토 → 운영 수집 dry-run에서 writer/source head/기존 Canonical 대사 → 별도 운영 승인과 인증 신원으로 적용·되읽기 → ACTIVE release/ERP 소비자 읽기 parity 확인. 호환 `/catalog-compat`과 Canonical `/catalog` 전환을 혼동하지 않는다.

### 2026-10-06 대표 공통 시트 규격 잠금 — CODED / TESTED / PERSISTENCE VERIFIED

- 대표 최신 지시로 기계 정본 changeControl과 버전 supplier-input-presentation/2026-10-06.1 고정. 현재12개 공급사 탭·100행/종합300행·앞7개 고정 후보·정책자유입력·노란배경금지·차종연쇄금지·2만km와 향후 동시 변경 절차를 RUNBOOK 현행 절 및 AGENTS에 명시. 문서 중 과거 지시는 이력이며 재적용 금지.
- 전용 실행기는 물리 탭 구성 drift를 쓰기 전에 거절. 외부에서 바뀐 종합290행은 기존300행 결정대로 복원. 입력값/서식/다른 탭 변경0. check:sheets104/104 PASS. 구현 pin `0d1b955aa8f521bcac369d0c5bec6c5f034f4d27` (PR #397).
- HOLD: 자동 감시/운영pin 연결 없음, 열림 속도 실측/화면 검증 및 신규 스타5대 차종·정책 정본 연결은 계속 미완료. 규격 잠금을 운영자동화 완료로 표현하지 않음.


### 2026-10-06 입력 경고·노란 배경 정리 — PERSISTENCE VERIFIED

- 대표 후속: 잘못됨 경고 개선, 노란 배경 제거. 입력 UI 전용 정적 선택 목록을 기존 게시값+실제 기존 표시값으로 구성해 현재 입력 검증 불일치0 확인. 차종 정본·원본 값 변경0, 수식0, 새 자유입력 후보는 재갱신 필요.
- 보이는13탭 노란5908칸 제거(필터행168칸 추가 마무리), 새 조회0. 13탭 userEnteredValue 전후 동일. 전용 계획기/정본/시험 수정, check:sheets103/103 PASS. 자세한 범위와 정본 분리는 SUPPLIER-INPUT-SHEET-RUNBOOK 최신 절. 구현 pin `bb41f0183208846bfd1e5a0c8e744d36780ba440` (PR #397).
- HOLD: 속도 실측/화면 검증 및 이전 스타 신규차종·정책 연결 보류는 유지. 운영 데이터 적재·마스터 승격·다른 공급사 최신화 없음.


### 2026-10-06 스타·스카이 기존 원본 최신화 대조 — PERSISTENCE VERIFIED / 신규 차종·정책 HOLD

- 대표 지시 «스타스카이 오늘 기존 시트에 업데이트 해놨대 그거만 맞춰보자». ERP4 원천 등록과 Drive 현행 파일 제목으로 동일 원본을 확인, 스타재고·스카이재고·운영정책 전체 범위 읽음. 스타재고28대, 스카이재고0대, 공통 스타23대. 차량번호는 공백만 제거해 대조했으며 공급사 원본은 읽기 전용으로 유지.
- 전체 공통 시트 백업 후 스타 및 같은 차량번호의 종합 칸에 요금·주행거리·입고일 변경 반영. 빈 원본 값과 요금 «-»는 기존 유효값을 지우지 않음. 날짜는 기존 serial 형식 유지. 신규5대는 빈 행에 원문·상태·요금·직접 기재된 사실만 추가, 차종4칸은 «확인 필요»로 표시하고 정책을 이웃 차량에서 복사하지 않음. 기존 차종 정정값은 원본의 오래된 정제칸으로 되돌리지 않음.
- 실행:71개 updateCells 요청,251칸. 새 조회에서251칸 모두 요청값 일치. 현재 원본 스카이 재고가0대이므로 숨김 보관 탭 및 관계사명 복원 없음. 그 외 공급사 탭·서식·검증·그리드 쓰기0. 외부 변경으로 종합290행/일부 공급사 탭 삭제 상태가 관측됐으나 이번 scoped 최신화에서는 복원하지 않음.
- HOLD: 신규5대 FreePass Data 차종 정본/정책 연결 및 다음 적재·정정 이력 연결, 원본 연식2000/2020과 기존 정정값 충돌2건, 원본 주행거리 공란1건, 신규 캐스퍼 원본24개월52,000원·36개월48,000원(임의×10 하지 않고 그대로 보존/확인 표시). 차종·정책 전체 연결 완료가 아니다. 개별 원문/전후/쓰기 감사는 체크아웃 밖 비공개 freepass-star-sky-20261006/audit.json 보관.
- 검증 단계: PERSISTENCE VERIFIED(위251칸), 코드 변경/배포 없음. main43201d4 확인. handoff pin `dd76fbcb71c71d5595347faf988b25160e01573f` (PR #397).


### 2026-10-06 대여료 앞 경량 드롭다운·색상, 업체100/종합300행 — PERSISTENCE VERIFIED

- 최신 사용자 지시대로 앞 7항목 고정 목록과 상태·상품 두 열 TEXT_EQ 색을 적용. 현재 입력 14탭 100행, 종합 300행(머리 포함). 값·차종명·금액 유지, 스타 아래 7행은 위 빈 행에 보존. 자세한 실행 정본과 필터 복사 주의는 SUPPLIER-INPUT-SHEET-RUNBOOK 최신 절.
- 코드: dropdownPolicy.lightweight 및 scripts/shared-sheet-lightweight.mjs. 이전 일반 전체 복원·행별 연쇄 빌드/배포는 계속 차단. check:sheets 102/102 PASS. 구현 pin `c5b16437cea0a07aa620d2c8a904553d4118a9c1` (PR #397).
- HOLD: 열림 속도 실측/화면 검증, 외부에서 없어진 연카 입력 탭의 운영 의미. 종합은 외부 갱신으로 95→148행, 이번 작업은 종합 값 쓰기 없음.


### 2026-10-06 공통 시트 전체 자유 입력 — PERSISTENCE VERIFIED / 속도 실측 HOLD

- 대표 최신 요청: 드롭다운과 느려지는 요소를 전부 제거. 원본 전체 백업 후 현재 39개 탭 데이터 검증 전부 제거, 조건부 서식 293개 제거, 숨김 보조 수식 44,955개 제거. 차종/금액/종합 등 보조 탭 외 모든 탭의 userEnteredValue를 백업과 새 조회로 탭별 비교해 동일 확인. 새 전체 조회에서 검증 규칙 0개, 조건부 서식 0개, 보조 수식 0개 확인. 일반 서식/정적 목록/빈 보조 탭은 유지.
- 앞선 A:P 유지 및 행별 Apps Script 설치 방향은 폐기. 정본 disabled/freeText/performancePolicy와 빌드·배포 차단으로 재생성 방지. check:sheets 100/100 PASS. 현재 main 076d32bb98aa516003435ae3fd8b8fd00c26a162 확인. 구현 커밋 `c58649025597987fe1ad0a63b01f9e21f4e40d4b` (PR #397).
- 외부 변경으로 연카 입력 탭 8108이 작업 도중 없어졌다. 최초 원자적 batch는 실패하여 변경 없음, 새 메타데이터로 나머지 탭에 적용. 공급사 구성 변경 및 종합 영향은 HOLD; 이 작업은 탭 삭제/복원하지 않았다. 속도 개선 실측·브라우저 화면 검증은 HOLD.
- 후속 질문: 대여료 앞에만 드롭다운을 두는 방법을 문의. 고정 목록은 보조 수식 없이 가능하나 조건별 연쇄는 행별 갱신과 실측 필요. 재적용 지시 전까지 전체 자유 입력 유지.


### 2026-10-06 공통 시트 차종 행별 드롭다운 — CODED / TESTED, DEPLOYMENT HOLD

- 대표 요청: 조건별 차종 드롭다운은 유지하되, 선택·편집한 행만 갱신해 44,955개 숨김 후보 수식을 걷어낸다. `ai-ops/docs/차종-기준-한장.md` 기준에 따라 마스터 이름·차종 값·제원은 변경하지 않고 게시된 목록만 소비한다.
- 기준: main `076d32bb98aa516003435ae3fd8b8fd00c26a162`, 앞 작업 commit `eba195aa495faa6e9ebd34d4a3eae4c8c0a7c793`, 기존 PR #397/같은 작업 가지에 추가.
- 구현 commit `07f24004bb3548da228444ae94e8f20944a8c094` pushed. 시트 전용99 PASS(신규10), diff 검사 PASS. 실제 게시 목록527키·중복0·제조사17 확인. 비공개 생성 산출물은 이번 작업 PC의 Codex tmp `freepass-cascade-20261006/script-content.json`; 운영 파일 ID·인증을 Git에 복제하지 않는다.
- 구현: bound Apps Script onEdit/onSelectionChange·선택 행 복구 메뉴, 다중 행 붙여넣기, 값 보존·불일치 경고·정확한 workbook/sheet/header binding, 같은 계층 규칙의 API 검증 계획기. 생성/설치 CLI는 운영 ID를 private artifact에만 넣고 기존 코드·trigger 충돌을 HOLD하며 설치 후 되읽기를 남긴다.
- 실제 확인: Sheets 연결 `owner@example.com`, 40탭/4,383,859칸/조건부 서식309, 숨김 helper15탭/전체 열 참조 XLOOKUP44,955. 설치 CLI는 `APPS_SCRIPT_AUTH_UNAVAILABLE`로 네트워크·시트 쓰기 전 종료. Apps Script 설치가 가능한 인증 경로가 없으며 Sheets 권한을 대체로 쓰지 않는다. 현재 시트 변경 0, 기존 helper 수식 제거 0.
- 검증: 신규 Node 테스트 10 PASS(계층 부모·미확인 값 보존·다중 행·범위/ID·동시 값 변경·API 생성·기존 script 충돌 보존·인증 없을 때 무쓰기). 운영 이벤트·seed·helper 참조 제거·속도 개선·API publisher 연결은 미검증 HOLD.
- next_start_here: 공급사 runbook의 2026-10-06 추가 결정/운영 전환 순서. 기존 pyh Apps Script API 인증 경로를 확보하고 생성된 private bundle로 설치·이벤트·API 입력 검증을 먼저 끝낸다. 보조 수식부터 제거하거나 설치 코드만으로 완료 선언하지 않는다.

### 2026-10-06 공통 입력 시트 드롭다운 축소·연주행 표기 고정

- 대표 결정: 속도 때문에 대여료 앞(A:P)만 기존 드롭다운 유지. 첫 대여료 `1개월`(Q)~`비고`(BV)는 자유 입력. `연 20,000km`는 `2만km`. 대화 기억으로만 두지 않고 `supplier-input-sheet-spec.v1.json` 및 `SUPPLIER-INPUT-SHEET-RUNBOOK.md`에 기록한다.
- 기준 commit: main `076d32bb98aa516003435ae3fd8b8fd00c26a162`; 작업 가지 `codex/shared-sheet-dropdowns-before-rent`.
- 구현 commit: `81bb2e4f87329b7d8995b82bf73ee3fa0776d3d7`, PR [#397](https://github.com/freepass-creator/freepass-data/pull/397). 15탭 첫 데이터 행과 마지막 행 새 조회에서 Q:BV 검증 0, 첫 데이터 행 A:P 기존 검증 총 105 유지. 화면 확인용 별도 로그인은 사용자에게 요구하지 않는다(대표 10-06: 기존 API 연결로 처리).
- 실제 적용: Google 연결 계정 `owner@example.com`, 현재 공급사 입력 탭 15개 Q2:BV1000 검증 제거(필터 숨김 행 포함). 연주행 AN열에서 명시한 같은 거리 표기 118칸만 `2만km`; 새 조회에서 이전 표기 0·새 표기 118·AN 검증 0. 종합 수식·금액·차종 사실 변경 없음.
- 코드: 자유 입력 칸의 과거 목록 정의는 변환 이력용으로 보존하되 드롭다운 설정·탭 일관성 계획기에서는 재적용하지 않는다. 명시한 연주행 별칭은 정규화 계획기에 연결했고 `2만km` 재실행은 변경 0.
- 검증: 시트 전용 Node 테스트 89 PASS, git diff --check PASS. 운영 쓰기 응답과 새 API 조회 확인. 브라우저 화면 검증·응답 시간 개선 실측·자동 동기화 연결은 미검증이며 이번 완료 주장에 포함하지 않는다.
- next_start_here: 이 절과 공급사 runbook의 2026-10-06 결정을 먼저 읽고 옛 정책 드롭다운 목록을 복원하지 않는다. 코드 변경의 main 반영은 별도 PR로 추적한다.
### 2026-10-09 사진 보강 + 폐기 엔진 최소 slice (정산/발행 계약 제외)

- 목적/정본: 현재 사진 소비 연결 보강과 과거 버전 폐기. main5bbe271 기준, PR401의07dbf71에서 사진 변경과 pre-ONE 실행 폐기만 재사용. 새 구현/저장소/정본 없음. Academy READY, 다른 dirty 작업 보존.
- 분리 이유: 사진 두 파일만 떼면 main에 남은 expired workflow-ref-pin으로 모든 PR의 Canon이 실패한다. 예외를 늘리지 않고 구 실행기 폐기7파일과 본 인계만 회수한다. contracts/·정산·F01/F86발행 정책·보증금/기간 freshness 변경은 포함하지 않는다. PR401 전체이력/그밖변경 보존, 이 slice가 main에 합쳐지면 PR401에서중복개발하지 않고main을 합쳐회수한다.
- 변경: 사진 immediate HTTP502/503/504만1회 동일 총deadline 재시도, 느린 실패/timeout/권한/404/429 재시도 금지. 정확사진 identity cache의64-entry cap,32MiB/30초TTL/8inflight 및 공개상품 재검증 유지. safe TIMEOUT/TRANSPORT_FAILED audit code. pre-ONE workflow는 실행/예약/신원/외부engine없이 RETIRED 안내, CLI모든모드는외부명령전거부. 원문/이력보존.
- 검증: 관련사진92PASS, historical delivery13PASS, build/diffcheck/repository canon PASS. exact 원격 CI로 전체 검사 확인한다.
- 남음: 미배포, 새 수정 효과를 과거 JPEG200/ERP5 local51장decode 성공으로 입증하지 않는다. Claude 조직 접근제한 FAILED는독립검토PASS아님. 운영전체94대/전체화이트라벨 안정화 미검증. DB/시트/IAM/현행ERP writer/15분스케줄 변경0.
- next_start_here: 이최소slice 원격CI확인→main병합→승인된사진runtime 배포·exact revision/대표앨범readback. PR401/399/400의 계약 선점 통합은 이slice로해결했다고선언하지 않는다.
### 2026-10-08 대표 지시 — 상품 시트는 F01 하나

- 목적: 이안카·손오공의 중앙 데이터/ERP/F01 연동을 맞추며 F86을 현행 시트 소비처에서 제외한다. Admin·화이트라벨 소비처는 유지한다.
- 대상: Data main e48a351a2ca7e21575d062df0192f3e1c162fd17. 기계 정본 version1.2/publication.activeWorkbooks=[F01], 기존 F86 ID/서식/원본 이력은 보존한다. 새 F86 입력 원천 전환은 승인하지 않는다.
- 실행 코드: ERP4 PR557 main c9fcf96b272ba5a89f5a36a28189fa2b716b212c. 같은 writer/잠금/cron/source pin에서 F01 칸·핵심축·기간/거리별 요금/보증금·사진·120분 스냅샷 신선도를 검증한다. F86 발행/감사 의존성 제거.
- 검증: ERP4 CI/Canon/source-contract PASS, 로컬 F01 실행 fixture 반례10 PASS(F86 API0). Claude 호출은 CLAUDE_PROCESS_FAILED로 독립 검토 PASS가 아니다.
- 실회차: https://github.com/freepass-creator/freepasserp4/actions/runs/37703068220 진행 중. 완료/새 되읽기 전 LIVE 완료로 세지 않는다.
- 남음: 이안카 원천 freshness, 공통 시트 HTTP400 및 기존159저장/158되읽기 불일치, 전체 소비처 cutover. F01 성공을 이들 해결로 확대하지 않는다.
- next_start_here: 위 실회차 F01 칸/사진·ERP 대사와 공급사별 원천 receipt를 읽고 각 상태를 별도 기록한다. 기존 heartbeat15는15분/읽기전용/변화시에만 알림을 유지하며 F01만 시트 완료 조건으로 삼는다.


### 2026-10-05 손오공 구독 보증금 0·보험료 별도 점검

- 원인: 상품 price.<기간>.deposit 의 0 은 공급사 API 의 자리표시자이고 규칙은 deposit_note «월 대여료 × 약정연수 (최대 3개월)» 에 있다(원문은 손으로 안 덮음). 카톡 참조 카탈로그는 이미 이 규칙으로 계산했지만 정본 매핑(erp5-product-mapping)은 UNKNOWN_DEPOSIT 이었다. 이제 도메인 `depositFromYearsRuleNote` 로 읽을 때 계산(12개월 1배·24개월 2배·36개월↑ 3배)하고 쓰지 않는다. 날것 price.deposit 을 직접 읽는 소비처는 0 을 보증금 없음으로 읽지 말고 매핑·카탈로그 값을 써야 한다.
- 정책 POL-0020 insurance_included «보험료 별도» → 공식 안내 «대여료에 보험료 포함»: 정책 정정기 계획(비공개)로 처리, 정정기 허용 칸 insurance_included 에 «보험료 포함/별도» 형식 허용 추가.
- 남음: POL-0020 연령하향(만21세·21세+10만·23세+7만 ↔ 공식 만25.5세만 +10만)·분납(가능 ↔ 2회까지)은 별건(대표 10-05 21·23세 판매 방침 층 적용 필요).

### 2026-10-05 뮤카(RP035) 조건 변경 — 분납 폐지 반영

- 목적: 대표 10-05 지시. 보증금 분납 폐지 + 영업 분납 정액 줄 삭제. 선납 정액(100만·120만)·추가보증금×10%(40만 한도)·프리패스 차량가×1% 는 그대로. 정책 효력일 2026-10-05.
- 변경: `src/application/kakao-catalog-reference.ts` 뮤카 지급 — 분납은 `contractDate` 가 효력일 이후면 `MEWCAR_INSTALLMENT_ABOLISHED_CONFIRM_REQUIRED`(확인 필요, 계산 안 함), 계약일을 모르면 `MEWCAR_CONTRACT_DATE_REQUIRED`, 그 전 계약은 옛 규칙. `tests/kakao-catalog-reference.test.ts`·`docs/READ-RUNTIME.md` 갱신.
- 남음: 호출부(접수·정산 입력)가 `contractDate` 를 넘기게 하는 일(넘기지 않으면 분납은 멈춘다). 근거 문서는 비공개(ai-ops).

### 2026-10-05 후속 목록 (정책 정정기·빈 칸 채우기 반영 뒤)

- [완료 2026-10-05] 이안카 정책 동기화(`src/infra/iancar-policy-sync-firestore.ts`): 상품 119 + 정책 4를 한 `db.runTransaction`으로 묶고 사전 `updateTime` 조건을 재확인한다. 소유 가드(#388)는 백업·쓰기 전과 트랜잭션 내부 현재 데이터 기준으로 모두 검사한다.
- 빈 칸 채우기 읽기 어댑터: 완료(confirmed 기준 = products `확정 === true` 그리고 `검수상태 === "확정"` 둘 다). 적용은 줄확인 지원 시트고치기(ai-ops#62)로만.
- 배움 → 프리패스 데이터 다리 코드(docs/POLICY-CORRECTION.md 설계 메모).

### 2026-10-05 이안카 정책 동기화 한 트랜잭션

- 목적: `applyIancarPolicySync`가 상품 정책 연결 119건과 정책 4건을 따로 커밋해 생기던 반쪽 반영 위험을 제거한다.
- 대상 revision: `work/freepass-data/iancar-sync-one-transaction-20261005` `106d565c788e8ef39cf8b136951eb8e55f069913` 기준.
- 변경: `applyIancarPolicySync(input, deps?)` 주입점을 추가하고, 사전 상품 119·정책 4 읽기/백업 뒤 단일 `db.runTransaction`에서 123개 문서 `updateTime` 사전조건, 소유 가드, 상품 `update`, 정책 `set(merge)`을 수행한다. 기존 호출부는 변경 없음.
- 검증: `npm.cmd test -- tests/iancar-policy-sync-transaction.test.ts` 6 PASS, `npm.cmd run build` PASS, `npm.cmd run check:standards` PASS(standards status는 기존 PARTIAL 유지: unresolved capability 9개).
- 남음: 실제 Firestore 쓰기·fetch·push·commit은 사용자 실행 규칙상 미실행. next_start_here: 네트워크 가능한 운영 환경에서 동일 코드로 dry-run/승인 실행 시 backupPath와 정책 4개 readback을 확인한다.

### 2026-10-05 공통 시트 빈 칸 채우기 계획기

- 목적: 공급사 15탭 차량 줄의 빈 칸만 프리패스 데이터 정본 값으로 채우는 비공개 시트고치기 계획 파일을 만든다. 시트 쓰기·커밋·push 없음.
- 대상 revision: work/freepass-data/sheet-blank-fill-20261005 `0ed468a6c753e842e86648d8aebd614d801cd8db` 기준.
- 변경: `src/application/sheet-blank-fill.ts`, `src/jobs/plan-sheet-blank-fill.ts`, `tests/sheet-blank-fill.test.ts`, `docs/SHEET-BLANK-FILL.md`, `package.json` 스크립트 추가.
- 검증: `npm.cmd run check`와 `npm.cmd run check:standards` 실행 결과를 최종 보고에 남긴다.
- next_start_here: 비공개 캡처 JSON을 15분 안에 넣어 `SHEET_BLANK_FILL_INPUT`/`SHEET_BLANK_FILL_OUT`으로 계획·보고서만 만들고, 적용은 상황실 시트고치기 엔진에서 별도 수행한다.
### 2026-10-05 정책 정정기 일반 경로 추가

- 목적: `policy/<정책코드>`의 공급사 조건층과 판매 방침층을 근거·시행일·계획 digest로 정정하는 일반 정정기를 추가했다.
- 변경: `policy-correction` 도메인 검증, Firestore 적용기, `repair:policy-correction` job, 테스트, 짧은 운영 문서 추가. 기존 공급사 전용 정정기 코드는 건드리지 않고 `package.json` 스크립트만 추가했다.
- 검증: `tests/policy-correction*.test.ts` 추가. 전체 `npm.cmd run check`와 `npm.cmd run check:standards`는 이 작업 마지막에 실행 결과를 보고한다.
- 남음: `policy_field_owner: "policy-corrector"` 표시는 이번에 쓰지만, 기존 공급사 전용 보정기·매일 수집기가 이 표시를 보고 덮어쓰지 않게 하는 방어 로직은 후속 작업이다.
- next_start_here: 실제 운영 적용은 `POLICY_CORRECTION_PLAN` dry-run의 `planDigest`를 확인한 뒤 같은 digest를 `AUTHORIZE_POLICY_CORRECTION`으로 넣고 `--apply`를 붙인다.

### 2026-10-05 하루 한 번 박제 첫 예약 실행 — 예약이 만들어지지 않음(읽기만 점검)

- 점검(05:17 KST, 읽기만): `shared-sheet-daily.yml` 의 03:40 KST(`40 18 * * *`) 예약 실행이 **만들어지지 않았다**. 이 워크플로 실행 목록은 10-04 수동 실행 셋(시험 37188258463 · 첫 적용 37188552323 · 날짜 실제 값 시험 37203529314)뿐이다. 워크플로 상태 active, 변수·권한 변경 없음.
- 원인(근거): GitHub 예약 누락·지연. 같은 저장소의 «매시» 감사(`erp5-continuous-audit.yml`)도 실제 예약 실행은 4~6시간 간격(10-04 08:44·14:56·18:45 UTC), 수집·배달 예약도 같은 간격이다. 관문 실패가 아니라 실행 자체가 없다.
- 감시: 마지막 매시 감사 37225665365(10-04 18:45 UTC)의 `daily-writer-guard` = OK · writes 5,632 · 경로 없는 쓰기 0 · 허용 밖 0 · 실행 구간 밖 0 · 조용한 적용 0 · 구간 안 박제 실행 3.
- 정정 이력 보충값(03:17 KST): 10-04 이력 629 → 번호 없는 줄 9 제외 620, 증거 버킷 파일과 같아 다시 올리지 않음, 합치기 통과(620·건너뜀 0).
- 고침(PR #366): 같은 날 04:40·05:40·06:40 KST 재시도 예약. 박제 단계를 «캡처·계획(쓰기 없음)»과 «쓰기(Apply to FreePass Data)» 두 단계로 나누고, 관문은 «실행 생성 시각의 KST 날짜»가 오늘인 apply 실행 중 쓰기 단계에 들어간 것(성공·실패·진행 중, 이전 시도 포함, 나누기 전 판의 한 단계도 보수적으로)이 있으면 건너뜀 — 캡처·계획에서 멈춘 실행은 그날 재시도를 막지 않는다. 오늘 범위를 페이지 끝까지 읽고, 조회 실패는 멈춤, 수동 apply 는 상황실 통제 예외. 캡처는 시트 읽기 일시 오류(시간 초과·429·5xx)를 30초 뒤 세 번까지 다시 읽음(쓰기 전). 관문의 감시 신선도(3시간)는 그대로.
- 오늘 박제(상황실 수동 apply): 시험 실행 37231963146 통과(레코드 206 · 공급사 입력값 192 · 날짜 실제 값 295 · 쓰기 0) → 수동 apply 37232401933 은 캡처 단계 시트 읽기 일시 오류(SHARED_SHEET_READ_UNKNOWN, 쓰기 전 멈춤 — 쓰기 0) → 재실행 37232583749 **성공**: 레코드 206 · 공급사 입력값 192 · 정정 이력 620 · 날짜 실제 값 295 · 기간 대사 712=712 · writerReady → PARTIAL_HOLD · committed 49 · held 114 · readbackMismatches 0 · 증거 보관·되읽기 확인. 수동 apply 변수는 바로 지움(상황실).
- 보류 114(10-04 첫 적용 47 대비 증가)의 사유: 세부모델 이름 변경 65(`SHARED_MODEL_CHANGE_REQUIRES_SEPARATE_COMMAND` — 10-04 공통 시트 세부모델 이름 v1 반영으로 정본과 이름이 달라짐, 정본 이름 바꿈은 따로 명령) · 연식↔최초등록 불일치 25 · 차종 식별 불완전 11 · 가격 기간 없음 9 · 번호 미배정 5 · 배터리 용량 형식 4(10-04 표시 형식 «0.###»가 정수를 «22.kWh»로 보임 — 정규화기 수정 PR #367) · 최초등록일 형식 3(공급사가 «주문발주»·드라이브 주소를 적음) · 번호 없음 3 · 상품구분 2 · 자산 상태 2 · 주행거리 1(«매각»).
- 보류 47 → 114 대조(10-04 첫 적용 37188552323 과 사유별): 같은 사유 그대로 — 연식↔최초등록 불일치 25 · 차종 식별 불완전 11 · 가격 기간 없음 9 · 번호 미배정 5 · 최초등록일 형식 3(공급사가 «주문발주»·드라이브 주소를 적음) · 번호 없음 3 · 상품구분 2 · 자산 상태 2 · 주행거리 1(«매각»). **새로 생긴 것 둘**: 세부모델 이름 변경 65(`SHARED_MODEL_CHANGE_REQUIRES_SEPARATE_COMMAND` — 10-04 공통 시트 세부모델 이름 v1 반영으로 정본 이름과 달라짐, 정본 이름 바꿈은 따로 명령) · 배터리 용량 형식 4(10-04 표시 형식 «0.###"kWh"»가 정수를 «22.kWh»로 보임 — 정규화기 수정 #367). 47 + 65 + 4 − 겹침 2 = 114.
- 판단: 10-04 서식 통일(글자→숫자·날짜 463칸, 연도 포함 날짜)로 «원문이 바뀌었다»는 이유의 보류는 없다(그런 보류 사유 자체가 없고, 다른 사유 수도 그대로). 형식 때문에 생긴 것은 배터리 4뿐이며 정규화기에서 같은 값으로 받게 고쳤다(#367) — 원문 이력에 따로 «형식 변경» 표시를 둘 필요는 없다(원문은 처음·최신을 그대로 보존하고, 뜻은 정규화가 맞춘다).
- next_start_here: 재시도 PR 반영 뒤 첫 예약 실행의 관문·DRY_RUN 숫자·적용 결과(APPLIED/PARTIAL_HOLD·committed·held·readbackMismatches 0)·증거 보관과 다음 감시 OK 를 이 아래에 남긴다.

### 2026-10-05 정정 원문 박제 — 외부 차량번호 사양 조회 18대

- 대표 규칙(10-04): 공급사 첫 원문은 영구 보존, 원문으로 하나로 안 정해지는 차는 외부 차량번호 사양 조회 결과를 «정정 원문(출처·시각)»으로 따로 저장. 쓰기 길이 없어 정정기에 `productSourceCorrections`(#379)를 더함 — `products/<id>.원문`은 건드리지 않고 `원문_정정`(최신)·`원문_정정_이력`(누적)에 차명·연식·최초등록·연료·배기량·출처·조회일, 항목마다 결정적 키(계획 digest·상품·출처)·기록 시각. 재실행은 건너뜀, 계획 때 정정 원문 digest(`expectedCurrentDigest`)와 다르면 거부, 이력은 배열만·옛 이력 보존 확인, 이력에 없는 기존 정정은 덮지 않고 거부, 트랜잭션 재시도에도 안전. 독립 검토(상황실 Codex) 지적 4회 고친 뒤 반영.
- 적용(AI 상황실): 조회 20대 중 이름이 나온 18대. 재감사(새로 읽음): 18대 모두 정정 원문 = 조회 결과, 이력 1개씩(= 정정 원문), 키·기록 시각 있음, 공급사 원문 차명과 상품 차종·제원 칸 그대로, 그 밖 상품 차종 칸 변화 0.
- 후속(운영 위험 낮음 — 상황실 한 곳에서만 실행하면 손상 없음): 트랜잭션 안에서도 «옛 이력 ⊆ 쓸 이력» 확인 · 같은 정정 값이 이미 이력에 있으면 키가 달라도 건너뜀.
- next_start_here: 남은 외부 조회 후보(하루 20대, 결과는 같은 방식으로 박제) · 마스터 정비(베뉴 겹침·RAV4 6세대·볼트 EV 부분변경 달) · 매일 박제 뒤 값 유지 확인.

### 2026-10-05 차종 마스터 표시 이름·에이스맨·괄호 이름 정비 · 외부 사양 조회로 정한 상품 · 세부트림

- 정정기 `masterTitleRepairs`(#378 — vehicle_master.title, 바꿀 값은 반드시 «최종 제조사 + 최종 세부모델», 저장 글자 그대로 사전조건, 퇴역 마스터 거절, 별칭 없음 — 옛 표시 이름은 백업·감사). 독립 검토 지적(정규화 비교) 고친 뒤 반영.
- 마스터 정비(110건, 적용 AI 상황실, 되읽기·감사 110): 표시 이름 80행(이름 정정 뒤 옛 이름이 남아 있던 것 + 아래 이름 바꾼 마스터) · 에이스맨 «에이스맨 1세대» → «에이스맨 J05»(규칙 1 세대명 대신 개발코드, BMW 그룹 보도자료 «J05», 국내 출시 2025-03-13, gen_code J05) · 괄호 이름 6개 괄호만 빼기(규칙 ②: «엑센트(신형)» → «엑센트 신형», i30·베르나·투스카니·프라이드 «신형», «야리스 비츠») — 세부트림 행 20·상품 2 포함.
- 상품 15대(일괄 계산 보강·외부 사양 조회): 보강 규칙(전기 전용 차는 마스터 트림 연료로)으로 정해진 어벤저 3 · 외부 차량번호 사양 조회(«정정 원문» — 그 결과만 믿고 공급사 세부모델·별칭은 쓰지 않음, «가솔린+전기» = 하이브리드)로 정해진 11 · 모델 칸까지 다른 차 1(«아이오닉/더 뉴 아이오닉 일렉트릭» → «아이오닉 5 / 아이오닉 5 NE»). 조회 20대 중 못 정함 8: 볼트 EV 부분변경 시작 달이 마스터에 연도만 · «베뉴»와 «베뉴 QX» 마스터 기간 겹침 · RAV4 6세대 마스터 없음 · 조회도 선택창만 뜬 차.
- 상품 세부트림 5대(조회 결과의 등급 → 마스터 세부트림 이름: «C 클래식» 2 · «기본형» · «프리미어» · «익스클루시브»).
- 재감사(새로 읽음): 실행 전 사본 + 계획 = 지금 값(마스터·트림·상품 차이 0), 표시 이름 어긋남 0, 괄호 이름 0. 세부모델이 마스터 이름인 상품 1,658 → 1,673 / 1,760.
- 진행 중: 정정 원문 박제 정정기(#379 — 공급사 첫 원문은 그대로, `원문_정정`·`원문_정정_이력`에 출처·조회일, 재실행 안전 키·기대 이전값·이력 보존 확인) 반영 뒤 조회 결과 18대 박제. 공통 시트 쪽 바꿀 칸(조회 20대 중 공통 시트에 있는 3대 12칸)은 대표 손작업 목록으로.
- next_start_here: #379 반영·18대 박제 → 재감사 · 마스터 정비(베뉴 겹침·RAV4 6세대·볼트 EV 부분변경 달) · 남은 외부 조회 후보(하루 20대) · 매일 박제 뒤 값 유지 확인.

### 2026-10-05 상품 제조사·모델 칸 53대 정리(정정기 상품 차종 칸 고치기)

- 일괄 계산의 확인 필요 중 «모델 이름이 마스터에 없음» 82대: 빈 제조사, «아이오닉5»처럼 띄어쓰기 다른 모델, 제조사 칸 틀림(기아 → 아우디 A6), 모델 칸에 세부모델이 들어간 것(«디 올뉴니로EV»). 정정기가 상품 세부모델만 고칠 수 있어 `productIdentityRepairs`(#376 — 상품 maker·model·sub_model 을 한 번에, 저장 글자 그대로 사전조건, 퇴역 아닌 마스터 하나와 정확히 일치, 근거 필수, 마스터 이름 바꾸기·퇴역과 다른 계획) 를 더함. 독립 검토(상황실 Codex) NOT_OK 3 → 고친 뒤 OK.
- 계획 53 · 보류 29(칸·원문 모두 빈 21, 어벤저 닷지/지프, 도어 없는 미니 쿠퍼, 컨트리맨 등). 모델은 모델 칸·원문으로 마스터에 있는 모델 하나일 때만, 세부모델은 일괄 계산과 같은 규칙(+ 전기 전용 차는 마스터 트림 연료로, 괄호 속 코드, «더 뉴K8»처럼 붙여 쓴 부분변경 이름 — 보강 뒤 일괄 계산 558대 판단 불변 확인). Codex 검토: 보류 제안 4 반려(공급사 모델 칸 «디 올뉴니로EV»+연식+전기 = SG2 하나 / 티볼리 X170 은 마스터 이름, «X100»은 마스터 표시 이름 칸의 옛 값), 추가 제안 3 수용(아이오닉 5 NE — N 은 롱레인지·익스클루시브 등급 없음 / 그랜저 GN7 — «디 올 뉴 그랜저»는 GN7 출시 이름).
- 적용 AI 상황실, 되읽기·감사 53. 재감사(새로 읽음): 53대 세 칸 모두 계획대로, 계획 밖 상품 변화 0. 세부모델이 마스터 이름인 상품 1,605 → 1,658 / 1,760.
- 곁에서 발견(마스터 정비 목록): 마스터 표시 이름(title) 칸이 이름 정정 뒤에도 옛 이름(예: «더 뉴 티볼리 X170» 행의 title «X100»), 에이스맨 마스터 이름 «에이스맨 1세대»(세대명 규칙 위반).
- next_start_here: 확인 필요 최종 목록(보류 29 + 외부 사양 조회 결과) · 마스터 title·에이스맨 이름 정비 · 다음 매일 박제 뒤 값 유지 확인.

### 2026-10-05 일괄 계산 — 상품 세부모델 558대를 차종 마스터 이름으로

- 기준 v1 잠금 뒤 첫 일괄 계산. 상품 1,760대 중 이미 마스터 이름 1,047 · 계획 558 · 확인 필요 155. 정정기 `repair:vehicle-name-parity` 의 `productRepairs`(products.sub_model 만, 옛 값을 사전조건으로)로 200·200·158 세 묶음(한 묶음 상한 200).
- 판단(«원문으로 뜻으로 하나일 때만»): 최초등록 월(없거나 깨졌으면 연식 기간 — 전년 7월~그해 12월, «YYYY-01-01»은 공급사 자리값으로 보고 연도만)과 겹치는 마스터 세부모델(생산 기간은 트림 행의 월) 가운데 연료(하이브리드·전기 — 하이브리드 이름 세부모델이 없으면 그 마스터에 하이브리드 행이 있을 때만), 차체 낱말(밴·쿠페·슈팅 브레이크·롱 휠 베이스·픽업, 2인승), 원문에 적힌 이름(부분변경 이름·코드·세대 «N세대», 미니 5도어 F65·3도어 F66)으로 하나가 될 때만. 부분변경 이름이 «안 적힌 것»만으로 옛 세부모델을 고르지 않음. 어긋나면 확인 필요.
- 검토: Codex 계획 검토 5회(오배정 지적 — 니로 EV·뉴모닝 SA·레이 2인승 밴·RAV4 6세대·자리값 날짜 — 을 규칙으로 막거나 보류로). 마지막 지적 «디 올 뉴 니로 EV → 니로 EV SG2»는 반려(니로 EV DE 생산 2021-12 끝, «디 올 뉴 니로»가 SG2 공식 이름). 적용 AI 상황실, 되읽기·감사 200·200·158.
- 재감사(새로 읽음): 558대 모두 계획한 이름, 계획 밖 상품 변화 0(제조사·모델·세부트림 칸 포함, 새 상품·없어진 상품 0). 세부모델이 마스터 이름인 상품 1,047 → 1,605 / 1,760.
- 확인 필요 155: 세부모델이 하나로 안 정해짐 73(외부 사양 조회 후보, 판매 중 먼저) · 제조사·모델 칸 문제 82(빈칸·«아이오닉5» 표기·마스터에 없는 차종 — 정정기는 세부모델만 고침).
- next_start_here: 다음 매일 박제 뒤 558대 값 유지 확인(다른 수집 경로가 시트 값으로 덮는지) · 제조사·모델 칸 82대 «추천안+근거» 계획(필요하면 정정기 모델·제조사 칸 확장) · 외부 사양 조회 73대.

### 2026-10-05 V60 크로스컨트리 정리 · 차종 기준 v1 잠금

- 결정(AI 상황실 10-05, 대표 원칙 «세대명 안 씀·예외 만들지 않기»): 2세대(국내 2019-03~) «V60 크로스컨트리 2세대» → «V60 크로스컨트리»(공개 개발코드 없음 → 모델명, 규칙 1) · 1세대(국내 2015-09~2018, 트림 행 0·상품 0, 규칙 17 범위 밖)는 이름을 «V60 크로스컨트리 확인 필요»로 비킨 뒤 퇴역(2세대로 이음) · 새 마스터 «V60 크로스컨트리 FL»(볼보코리아 2022-09-27 부분변경 출시 때 공식 부분변경 이름 없음 → FL, 5시리즈 G30 FL 선례대로 이름·연식만). 우리 차 1대는 원문(B5·최초등록 2021-03, B5 는 2세대 전용)으로 2세대 확정 — 외부 사양 조회 안 함.
- 정정기는 같은 묶음에서 이름 바꾸기와 퇴역을 같이 못 하므로 두 묶음(이름 6건 → 퇴역 1건). Codex 계획 검토 통과. 적용 AI 상황실, 되읽기 6·1.
- 재감사(새로 읽음): 실행 전 사본+두 묶음 = 지금 값(마스터·트림 차이 0) · 마스터 1,870 → 1,871 · 퇴역 5 → 6 · 끊긴 연결 0 · 퇴역 마스터에 남은 연결 0 · 트림-마스터 이름 불일치 272 그대로.
- 남은 일(이번 범위 밖): 2025-11 이후 «B5 Ultra» 트림 행 1을 FL 마스터로 옮기기(세부트림 정비 때) · 1세대 별칭 «V60 크로스컨트리»는 지금 별칭으로 찾는 코드가 없어 문제 없음 — 별칭 검색을 붙일 땐 퇴역 마스터를 뺀다. 상품 1대 세부모델 «V60 크로스컨트리 2세대» → «V60 크로스컨트리»는 공통 시트 쪽(대표 손작업, 바뀔 칸 목록 상황실로).
- **기준 v1 잠금(규칙 22)**: 세부모델 이름 v1(`docs/VEHICLE-SUBMODEL-NAMES-V1.md`)이 프리패스 데이터 차종 마스터에 반영됨(1~6차 + 정본 카탈로그, 각 재감사 차이 0). 2026-10-05 부터 차종·제원 기준 한 장 규칙 1~22 = «기준 v1». 바꾸는 건 대표 지시가 있을 때만, 날짜를 정해 «v1 → v2»로 남긴다. 기준 한 장 문구는 AI 상황실이 ai-ops 에 반영.
- next_start_here: 마스터 완료 → 일괄 계산 시작(상품 1,760대 전체 이름 맞추기) · 세부트림 이름 정비 · 정정기 후속 PR(운영 위험 낮음 7건) · G90 롱 휠 베이스 행 터보 칸 모순 · 셀토스 하이브리드 생산 시작 제원 정비.

### 2026-10-05 보류 3대 해소 — 수입차 부분변경 FL 마스터 2 · 정본 카탈로그 3대

- 근거: 수입사는 완전변경에도 «뉴»·«더 뉴»를 붙여(BMW «뉴 5시리즈» 2020-10 LCI, 벤츠 «더 뉴 E-클래스» 2020-10 부분변경) 이름으로 부분변경이 갈리지 않음 → 규칙대로 코드 뒤 FL(공통 시트 값과 같음). 셀토스 하이브리드는 국내 계약 2026-01 — 차종 마스터 생산 시작 2026-07 이 틀린 값(정정기로 못 고치는 칸, 제원 정비 목록으로 상황실에 넘김)이라 보류 사유가 아님.
- A 차종 마스터(`repair:vehicle-name-parity`): 새 마스터 «5시리즈 G30 FL»·«E-클래스 W213 FL»(이름·코드·연식만), 되읽기 2. B 정본 카탈로그(`rename-vehicle-models`, A 뒤): 차종 3 + 상품 3 → «5시리즈 G30 FL»·«E-클래스 W213 FL»·«셀토스 하이브리드 SP3», renamed 3 · readbackOk. Codex 계획 검토 «A 먼저면 통과». 적용 AI 상황실.
- 재감사(새로 읽음, 읽기만): A 실행 전 사본+계획 = 지금 값(마스터·트림 차이 0, 계획 밖 새 문서 0) · 마스터 1,868 → 1,870 · 끊긴 연결 0 · 퇴역 연결 0 · 트림-마스터 이름 불일치 272 그대로. B 바뀐 칸은 세 차종·세 상품의 세부모델·표시 이름·revision(+1)·수정 기록뿐, 나머지 156+156 문서 변화 0. 세부모델이 마스터 이름인 정본 차종 155 / 159(남은 4는 옛 세대 이름 «올 뉴 카니발»·«더 뉴 스타리아»·«뉴모닝»·«더 넥스트 스파크» — 이번 범위 밖).
- 다음 매일 박제 보류 기대값: 세부모델 이름 변경 사유 4 → 1(시트 QM6 «더 뉴 QM6 HZG FL», 대표 손작업으로 «더 뉴 QM6 HZG»가 되면 0) + 그날 새 줄.
- next_start_here: V60 크로스컨트리(지지오토 결과 뒤) → 기준 v1 잠금(규칙 22).

### 2026-10-05 정본 카탈로그 차종 이름 맞추기 · 차종 마스터 4차 나머지 적용

- 정본 카탈로그(`catalog_vehicle_models`·`catalog_products`): 매일 박제(run 37232583749)가 세부모델 이름 변경 65건을 `SHARED_MODEL_CHANGE_REQUIRES_SEPARATE_COMMAND` 로 보류 — 공통 시트엔 v1 이름, 정본 카탈로그엔 옛 이름. 고치는 검토된 명령 `rename-vehicle-models`(#336, 차종 + 그 차종을 쓰는 상품을 한 거래로, 되읽기)를 그대로 씀. 줄마다 매일 박제 증거의 공급사 원문(차명·연식·최초등록·연료)과 대조, 목표 이름은 차종 마스터 이름만, 하이브리드 이름 ↔ 연료 일치(니로는 하이브리드 전용 예외), 최초등록이 그 세부모델 생산 시작보다 앞서면 보류. Codex 계획 검토(보류 1 → 통과). 적용 AI 상황실(origin/main 69d4d80): renamed 62 · readbackOk.
- 재감사(새로 읽음): 실행 전 사본+계획 = 지금 값(계획 밖 문서 변화 0 — 칸 순서 차이는 비교에서 제외). 세부모델이 차종 마스터 이름인 정본 차종 104 → 155 / 159.
- 보류 3(다음 매일 박제에서도 보류로 남을 것): 5시리즈 G30 FL·E-클래스 W213 FL(차종 마스터에 그 이름 없음 — 수입차 부분변경 이름 근거 필요) · 셀토스 하이브리드 SP3 1대(원문 최초등록 2026-04 < 마스터 생산 시작 2026-07). 시트 쪽(대표 손작업): QM6 1대 시트 값 «더 뉴 QM6 HZG FL» → «더 뉴 QM6 HZG»(대표 10-04 규칙, 정본은 이 이름) — 시트가 고쳐지기 전엔 이 1건도 보류. 다음 매일 박제 보류 기대값: 65 → 4(시트 QM6 고치면 3) + 그날 새로 생긴 줄.
- 차종 마스터 4차 나머지(16건, Codex·Gemini 격리 교차 확인 같은 근거 0/7, Codex 계획 검토 통과): «렉스턴 스포츠 Q200»·«더 뉴 렉스턴 스포츠 Q200»(KGM 공개 코드, 부분변경은 원래 세대 코드 — 그랜저 GN7 선례, gen Q215/Q250/Q260 → Q200) · 칸은 공식 공개 코드 확인 안 돼 «렉스턴 스포츠 칸»·«더 뉴 렉스턴 스포츠 칸»(행 «렉스턴 스포츠 칸 Q201» → «렉스턴 스포츠 칸») · «더 뉴 레이 밴 TAM»(괄호 제거, 행 6 모두 2인승)·«더 뉴 기아 레이 밴 TAM» · «모닝 어반 밴 JA»(차체 낱말은 코드 앞). 적용 상황실, 되읽기·감사 16. 재감사 차이 0, 트림-마스터 이름 불일치 290 → 272.
- V60 크로스컨트리: «V60 크로스컨트리 P3» 안은 거둠(플랫폼 이름은 개발코드가 아님 — Codex) — 지지오토 결과 대기.
- next_start_here: V60 CC · 수입차 부분변경 이름(G30·W213) 근거 · 셀토스 하이브리드 날짜 모순 · 정정기 후속 PR(운영 위험 낮음) → 기준 v1 잠금(규칙 22) → 상품 전체 이름 맞추기.

### 2026-10-05 세부모델 이름 v1 — 차종 마스터 4차(스타리아) 적용

- 대표 10-05 «스타리아 세부트림도 니네가 찾아서 뭘로 하는 게 맞다고 얘기해 줘야지» → 결정 대기에서 빼고 근거로 결론. 근거: 현대 가격표 구조(투어러·카고·라운지·리무진 = 차체·인승 라인업, 등급 = 스마트·모던·프레스티지·인스퍼레이션, 2024년형·더 뉴 스타리아 같은 구조) · 중고차 표기(«스타리아 2.2 디젤 라운지 7인승 2WD 인스퍼레이션» — 세부모델 하나, 차체는 등급 쪽) · 같은 등급 이름이 차체마다 다름(영업자 혼동) · 2025-02 하이브리드 리무진은 가격표 등급 이름이 «리무진». Codex·Gemini 격리 교차 확인(같은 근거 0/6).
- 결론: 세부모델 «스타리아 US4»·«스타리아 하이브리드 US4»·«더 뉴 스타리아 US4»·«더 뉴 스타리아 하이브리드 US4»·«더 뉴 스타리아 일렉트릭 US4». 세부트림 = «차체 + 등급»(투어러 스마트·투어러 모던·카고 스마트·카고 모던·라운지 프레스티지·라운지 인스퍼레이션·리무진 인스퍼레이션, 2025-02 하이브리드 리무진만 «리무진») — 미니 «C 에센셜» 선례. 기준 한 장은 안 바뀜.
- 계획 128건(Codex 계획 검토 3회 → 통과): 세부트림 56행(옛 이름 trim_aliases), 세부모델·연결 31행, 새 마스터 2(신차 구분은 원래 마스터 값), 차체별 빈 일렉트릭 마스터 4개 퇴역, 옛 파워트레인 칸은 지우지 않고 차체를 붙여 옮김(같은 칸 = 연료·인승·구동·터보·배기량 모두 같을 때만). 적용 AI 상황실(origin/main cbf6076), 되읽기·감사 128.
- 재감사(읽기만): 실행 전 사본+계획 = 지금 값(차이 0). 끊긴 연결 31→0 · 안 갈린 하이브리드 행 40→25 · 퇴역 1→5 · 퇴역 마스터에 남은 연결 0.
- 상품·공통 시트는 안 바꿈(대표 손작업) — 바뀔 칸 4대 목록은 상황실이 대표께. 원문으로 부분변경 전 하이브리드로 확인된 차 1대 포함(원문 차명 «스타리아 하이브리드 1.6 HEV 투어러 11인승 모던», 최초등록 2025-09 → «스타리아 하이브리드 US4 / 투어러 모던», 지금 상품 세부모델 «더 뉴 스타리아»는 틀림).
- 남음(4차 나머지): V60 크로스컨트리(2세대 «V60 크로스컨트리», 1세대 «V60 크로스컨트리 P3»로 바꾼 뒤 퇴역 — 지지오토 대조 뒤), 렉스턴 스포츠 코드, 레이 밴, 세부트림 이름 정비, 정정기 후속(운영 위험 낮음).

### 2026-10-04 세부모델 이름 v1 — 프리패스 데이터 차종 마스터 3차 정비 적용

- 정정기 확장 #355: 모델명(`masterModelRepairs`·`trimModelRepairs`, 옛 이름 `model_aliases`) · gen_code(`masterGenCodeRepairs`, 옛 값 `gen_code_aliases`, 빈 칸은 근거가 있을 때만 채움) · «variants 안 세부트림 ⊆ 최상위 trims» 검증 · 마스터와 연결 행의 모델명 일치(재연결·생성 포함, 트랜잭션 안) · 별칭 보존(저장 원문 포함, 되읽기) · 계획·저장값 형식 검사(생성 문서 허용 칸·형식, 파워트레인 칸, 한 칸 문서 ID). 검토: Codex 여러 차례 + 상황실 독립 Codex. 후속(운영 위험 낮음, 실데이터 형식 이상 0 전제): 비문자열 master_id·retired 조회, 빈 별칭·«|» 키 충돌, 적용 단계에서만 거절되는 입력의 사전 검증.
- 결정 9줄 Codex·Gemini 격리 교차 확인(같은 근거 0/9): 아이오닉 5·6·9 띄어쓰기 · 더 뉴 아이오닉 6 CE · 아이오닉 9 ME · 아이오닉 5 N NE · G90 롱 휠 베이스 RS4 · GV80 쿠페 JX1C(블랙은 세부트림) · 모델 Y L. gen_code 정리(AX1·X170·F66·CV, 빈 칸 ME·CE). 같은 이름 마스터로 끊긴 연결 다시 잇기(팰리세이드 LX2·아반떼 AD·G90 RS4·C-클래스 W205/W206·V60 CC). 들어오는 행 세부트림 «기본»→«기본형», 마스터 세부트림 목록은 지우지 않고 더함.
- 계획 1묶음 137건(Codex 계획 검토 3회 → 통과), 적용 AI 상황실(origin/main 1bb4645), 되읽기·감사 137.
- 재감사(읽기만): 실행 전 사본+계획 = 지금 값(마스터·트림 차이 0). 끊긴 연결 61→31(남은 31 = 스타리아, 대표 답 대기) · 이름 불일치 302→290 · 같은 이름 마스터 묶음 6 · 트림 키 중복 0 · 퇴역 마스터에 남은 연결 0.
- 남음(4차): V60 크로스컨트리 세대 가르기(대표 «지지오토 조회» — 상황실 조회 후), 렉스턴 스포츠 코드, 레이 밴(승용 세부트림 섞임 — 원문 대조), 세부트림 이름 정비(아반떼 AD «GDI 스타일» 등), G90 롱 휠 베이스 행 터보 칸 모순(제원 정비), 스타리아. 이름 불일치 290 의 대부분은 규칙 17(최근 10년·우리 차) 밖 옛 세대.
- next_start_here: 4차 → 기준 v1 잠금(규칙 22) → «마스터 완료, 일괄 계산 시작».

### 2026-10-04 세부모델 이름 v1 — 프리패스 데이터 차종 마스터 2차 정비 적용

- 정정기 확장: #352 옛 마스터 «퇴역» 표시(지우지 않음 · 트림 연결·상품 이름 사용이 남으면 거부 · 연쇄 금지 · 퇴역 마스터 동결) · #353 `masterVariantRepairs` 에 최상위 `trims` (freepass-admin `src/adapters/erp5/vehicle-master.ts` 가 `trims ∪ variants[].trims` 로 세부트림을 대조).
- 결정표 27줄을 Codex·Gemini 격리 교차 확인(같은 근거 문장 0/27) → 합의 24줄 + 대표 QM6 답(기준 한 장 3번 규칙 예, ai-ops 41dcea1). 계획은 Codex 검토 3회(보류 2 → 통과), 적용은 AI 상황실(실행 환경 `FIREBASE_PROJECT_ID=freepasserp5`, #353 이 들어간 main). 2묶음 되읽기·감사 171·160.
- 바꾼 것: 끊긴 연결 복구, 개발코드 이름 정정(GN11→더 뉴 그랜저 GN7 · CV1→CV · AX1e→AX1 · X100→X170), FL 마스터 새로(G80 RG3 · GV80 JX1 · GV70 JK1 · 일렉트리파이드 GV70 JK1 · 모델 3·Y), 일렉트릭 분리(코나 OS·SX2 · 니로 DE), G70 2020-10 부분변경 기준으로 G70 IK / 더 뉴 G70 IK, 미니 쿠퍼 F66·F65 와 세부트림 이름, «쿠퍼 S»(F66/F65) 퇴역 표시 1건. 새 마스터 12개는 옮겨 오는 행으로 파워트레인·세부트림을 채움. 상품 칸은 안 바꿈(일괄 계산 때).
- 재감사(새로 읽음, 읽기만): 실행 전 사본+계획 = 지금 값(마스터·트림 차이 0). 같은 이름 마스터 묶음 7→6 · 트림 키 중복 0→0 · 끊긴 연결 230→61 · 퇴역 마스터에 남은 연결 0 · 트림-마스터 이름 불일치 386→302 · 안 갈린 하이브리드 행 44→40 · 세부모델이 마스터와 맞는 차 992→995.
- 남음: 정정기 다음 확장(마스터 gen_code·모델명 띄어쓰기, «variants 안 세부트림 ⊆ 최상위 trims» 검증 — 상황실 권고), 스타리아 세부트림(대표 답 대기), 렉스턴 스포츠 칸·V60 크로스컨트리 코드, 남은 끊긴 연결 61. 계획·백업·runId 는 비공개 경로(ai-ops 인수인계).
- next_start_here: 정정기 확장 → 나머지 정리 → 기준 v1 잠금(규칙 22) → «마스터 완료, 일괄 계산 시작».

### 2026-10-04 세부모델 이름 v1 — 프리패스 데이터 차종 마스터 1차 정비 적용

- 대상: `vehicle_master`·`vehicle_trim_master`(기준 한 장 0절 5번 «지금 기준»). 정정기 확장 #348 로, 5묶음(176·176·193·197·90건). 계획은 Codex 재검토 4회 후 GO, 대응표는 Codex·Gemini 독립 일치(Gemini 는 격리 폴더 실행 — 같은 폴더에서 돌리면 Codex 답을 베낌, 근거 문장 겹침 수로 독립성 확인). 적용은 대표 승인 범위로 AI 상황실(실행 환경 `FIREBASE_PROJECT_ID=freepasserp5` — 빠지면 시작에서 멈춤, 쓰기 0).
- 바꾼 것: 이름 바꿈(옛 이름은 `sub_model_aliases`), 하이브리드 세부모델 분리(규칙 15·18, 벤츠·BMW 제외), 등급을 세부모델에서 빼서 합침(하이루프·X-Line·스타리아 카고/라운지/투어러), 데이터에 없는 세부모델만 새로(기존 ID 재사용 우선), 하이브리드를 뺀 원래 마스터 variants 정리.
- 재감사(새로 읽음, 읽기만): 적용 전 스냅샷+계획 = 지금 값(마스터·트림 차이 0). 같은 이름 마스터 묶음 8→7 · 트림 키 중복 0→0 · 끊긴 연결 395→230 · 트림-마스터 이름 불일치 790→386 · 안 갈린 하이브리드 행 243→44 · 세부모델이 마스터와 맞는 차 876→992(차 이름은 아직 안 바꿈 — 일괄 계산 때).
- 보류·2차: 코드 확인 7건(그랜저 GN7↔GN11, EV6 CV↔CV1, 캐스퍼 일렉트릭 AX1↔AX1e, 티볼리 X170↔X100, 볼트 EV, 렉스턴 스포츠 칸 Q250, V60 크로스컨트리 세대), 미니 3도어·5도어, G70 IK·슈팅 브레이크 기존 ID, QM6 세 갈래, 스타리아 리무진·더 뉴 스타리아, 같음 세부모델의 끊긴 연결, 합쳐진 뒤 남는 옛 마스터 정리. 계획·실행 기록·백업은 비공개 경로(ai-ops 인수인계).
- next_start_here: 2차(위 보류) → 기준 v1 잠금(규칙 22) → «마스터 완료, 일괄 계산 시작»(공통 시트·공급사 시트·상품 차종 칸).


### 2026-10-04 하루 한 번 박제 자동 실행 권한 적용(대표 승인 ①안)

- 코드·문서: #347(전용 워크플로 `shared-sheet-daily.yml` · 장기 키 없는 시트 읽기 · 매시 감사 `daily-writer-guard` job · 예약 관문 = 최근 감시 성공 · 수동 apply 변수 관문) · #337(`docs/SHARED-SHEET-DAILY-IDENTITY-PLAN.md` 확정판). 실행 명령 묶음(실행·되돌리기 분리, ID 포함)은 ai-ops 비공개 인수인계에만 있다.
- 실행(AI 상황실, 단계마다 되읽기): 서비스 계정 `github-data-inventory-writer` · 맞춤 역할 `freepassDataDailyWriter`(권한 다섯, 지우기 없음) · `(default)` 데이터베이스 조건 바인딩 · 새 WIF 풀(이 저장소·main·`shared-sheet-daily.yml`·environment) · 증거 버킷 만들기·보기(버킷 정책에 조건이 있어 `--condition=None` 필요) · 공통 시트 «보기» 공유 · environment 변수 · Firestore 쓰기 감사 로그 + 다른 계정 쓰기 로그 저장 전 제외 + 감사 계정 data_access 로그 보기.
- 검증: 시험 실행 run 37188258463(레코드 206 · 공급사 입력값 192 · 보류 47 · 기간 712=712 · writerReady) → 통제된 첫 적용 run 37188552323(PARTIAL_HOLD · committed 3 · held 47 · readbackMismatches 0, 감사 로그에 쓴 문서 경로가 남음 확인, 수동 apply 변수 바로 지움) → 감시 run 37190197244(daily-writer-guard OK · writes 5,632 · 경로 없는 쓰기 0 · 허용 밖 0 · 실행 구간 밖 0 · 조용한 적용 0).
- 상태: `FREEPASS_DATA_SHARED_SHEET_DAILY=on`, 첫 예약 실행 10-05 03:40 KST. 이때부터 공통 시트 → 프리패스 데이터 박제는 사람 손 없이 돈다. 운영자 PC 수동 박제는 멈춘다(예외는 AI 상황실 지시).
- next_start_here: 10-05 아침 첫 예약 실행(관문 통과·적용·되읽기 0)과 다음 매시 감시 OK 를 확인해 이 아래에 «2026-10-05 첫 예약 실행» 으로 남긴다. 남는 점: 증거 버킷 «보기»가 버킷 전체 범위 — 접두어 조건으로 따로 좁힌다.

### 2026-10-04 다나와 사본 삭제 · 기준 규칙 17~22

- 기준 한 장(ai-ops): 2aaed92 규칙 17(먼저 완성할 범위 = 최근 10년, 그랜저 IG부터) · 98d0ad5 규칙 18(하이브리드·EV는 꾸밈말 — 더 뉴 토레스 하이브리드 J140)·19(판단 원칙: 영업자 혼동 → 우리 규칙 → 제조사, 셋 추천 합의; 테슬라 FL, 미니 C·S 세부트림) · aef3f64 규칙 20(세부모델 별칭 칸을 프리패스 데이터에)·21(다나와는 한 건씩 근거로만)·22(세부모델 이름 v1 반영 후 «기준 v1» 잠금).
- 다나와 사본 삭제(대표 «지우고», 다나와 이용약관 «동의 없이 무단복제·가공 금지»): 회사 드라이브 비공개 작업기록 폴더의 다나와 브랜드 목록 사본 13개·대조 사본 1개를 휴지통으로, 작업기록 압축본은 다나와 원문을 뺀 판으로 교체, 로컬 임시 사본도 삭제. 삭제 기록은 같은 폴더에. 우리 이름 표(`docs/VEHICLE-SUBMODEL-NAMES-V1.md`)는 남김. 드라이브 ID 는 비공개 ai-ops 인수인계(`docs/handoffs/차종마스터-작업기록-20261004.md`)에만.
- 다음: 세부모델 이름 v1 을 프리패스 데이터 차종 마스터에(이름 바꿈 12·새로 넣음 32·하이브리드 떼기 약 28개 세부모델 176행·세부모델 별칭 칸·세부트림 맞춤) → Codex → 상황실 경유 대표 승인 실행 → 기준 v1 잠금 → «마스터 완료, 일괄 계산 시작».


### 2026-10-04 차종 레퍼런스 적재 실행기 막음(#339 사후 검토)

- #339(e77a7a7, `ingest:vehicle-reference`)는 관문 없이 main 에 들어왔다. `VEHICLE_REFERENCE_IMPORT_APPROVED=true` 와 입력 파일만 있으면 시험 실행 없이, Catalog 쓰기 주인(EXCLUSIVE) 검사·access.write 기록 없이 운영 Firestore(`vehicle_master_source_documents` 등)·Storage 에 바로 썼다. 기존 `capture/ingest/promote-vehicle-master-*` 경로와도 겹친다.
- 조치: `scripts/import-vehicle-reference.mts` 를 어떤 환경 변수로도 실행하지 않도록 막았다(`VEHICLE_REFERENCE_IMPORT_BLOCKED`, 종료 코드 1). 정규화·봉인 코드와 시험은 그대로 둔다.
- 운영 흔적(10-04 읽기만 조회): `vehicle_master_source_documents` 에 `sourceName == FreePass Vehicle Reference` 0건, 프로젝트 버킷(`freepasserp5-data-audit-evidence`)에 `vehicle-master/reference-import/` 0건 — 조회한 범위에서 실행 흔적을 찾지 못했다(과거 미실행을 증명하는 것은 아니다).
- 다음 할 일: 레퍼런스 데이터셋을 기존 차종 마스터 적재 경로의 한 원천으로 합친다(시험 실행 기본 → 계획 digest 승인 → 쓰기 주인 검사·access.write → 되읽기). 합친 뒤에만 실행기를 다시 연다. 차종 마스터 정비 순서는 차종 마스터 세션이 정한다.

### 2026-10-04 급한 작업 세션 하루 기록 — 휘발성 방지(대표 «작업한 것들 단단히 붙들어 둬라»)

- 비공개 작업 기록: 회사 드라이브 비공개 폴더 «급한작업 작업기록 2026-10-04»(ID는 ai-ops 비공개 인수인계에만). 임시 폴더 전체 압축(파일 502개, 원본 3,010MB → 43MB, 무결성 확인) + 핵심 파일 13개(계획·적용 영수증·원문 점검표·지지오토 조회 목록·원문 정정 기록). 차량번호는 이 공개 문서에 적지 않는다.
- 운영 적용 회차(전부 `apply-vehicle-name-reference-repair` 또는 `rename-vehicle-models`, 개인 백업 → 단일 트랜잭션 → 되읽기; 백업은 운영자 PC `~/.codex/private/freepass-data-vehicle-name-backups` 와 위 드라이브 압축 안 `private-backups/`):

| 시각(UTC) run | 대상 | 건수 | 원천/계획 digest 앞 16자 |
|---|---|---|---|
| `2026-10-04T03-56-13-433Z-3cabe1de…` | products.sub_model | 59 | (위 «첫 적재» 항목) |
| `2026-10-04T04-17-25-043Z-e50b50f4…` | vehicle_trim_master.trim | 25 | plan `8a5d4d9c8302352…` |
| `2026-10-04T04-24-57-504Z-34dc862a…` | vehicle_trim_master.trim | 4 | source `401247c185c288cb` |
| `2026-10-04T04-29-44-634Z-4fa64829…` | products.sub_model (판매 범위) | 89 | source `b739160eaeb5878b` |
| `2026-10-04T04-36-21-448Z-37f8dc4f…` | products.sub_model (판매 범위 2차) | 33 | source `9d62df6d3cb65717` |
| `2026-10-04T04-49-13-329Z-3583aa6d…` | products 2 · vehicle_trim_master 4 | 6 | source `aba7e6aa5fe052dd` |
| `2026-10-04T04-51-54-233Z-075abe58…` | vehicle_master 1 · products 11 (별칭) | 12 | source `3e441aba4b6e6ec3` |
| `2026-10-04T05-26-05-436Z-fb146bcb…` | 레이 빈 sub_model 채우기 | 5 | plan `3ae9aef0d0816598` |
| `2026-10-04T05-26-13-568Z-21ab7599…` | products.trim_name | 1 | plan `61885abc54ea963d` |
| (rename) | 공유 VehicleModel 세부트림 KA4 | 3 | plan `23c7bd579cb22f2b` |

- 첫 박제(공통 시트 → Canonical): products 159 · RAW 206 (위 «첫 적재» 항목에 digest·숫자).
- 공급사 원문 점검(읽기만, 10-04 오후):
  - 옵션 원문: 공통 시트 206줄 중 옵션 있는 184 · 빈칸 22. 공급사 시트(웰릭스·빌린카 등 12곳)에 있는 158대는 옵션 글자까지 전부 같음(0 불일치). 빈칸은 공급사 원문에도 없음(에스에이 17 — 원문.전체.옵션 빈칸, 우리캐피탈 1 등 — 우리가 지운 것 아님). 이상값: `-` 7 · 트림이 옵션 칸에 들어간 1 · 내용 없는 빈 줄 2.
  - 차명 원문(products 1,760 + 공통 시트에만 있는 12 = 1,772): Codex 전수 판정 정상 1,567 · 비어 있음 49 · 모순 65(그중 입력 연식 의심 42) · 깨짐 91. 판매 중 545대: 정상 502 · 비정상 43. 공통 시트 204대: 정상 182 · 깨짐 13 · 모순 9.
  - 지지오토 조회 목록: 비정상 중 «원문 + 연식·최초등록 + 상식 규칙»으로도 세부모델이 안 정해지는 차만 Codex 2차로 걸러 42대(판매 중 5 · 공통 시트 5, 그 순서로 정렬). 원문으로 정해지는 94대는 조회하지 않는다(별도 목록). 번호 없는 2줄은 조회 불가.
- 열린 것: #337 매일 박제 신원 계획(대표 승인 대기 — 전용 데이터베이스 vs 맞춤 역할+조건+감지) · 그 전까지 매일 박제는 운영자 PC 수동 · 지지오토 42대 조회는 AI 상황실이 다음 날 아침부터(결과는 «정정 원문(출처·시각)»으로 박제, 공급사 첫 원문은 그대로) · F03 을 기준으로 읽는 곳 7군데 전환(차종 마스터 세션 계획, #340).
- next_start_here: 차 한 대씩 이름 맞추기는 멈춤(기준 한 장 규칙 13). 차종 마스터(프리패스 데이터 vehicle_master·vehicle_trim_master) 정비 «마스터 완료» 알림 → 공급사 시트·공통 시트·프리패스 데이터 차종 칸 일괄 계산 → 그때 F03 읽는 코드(드롭다운 원천·이름 정정 실행기·이름 변경 계획 원천)도 마스터 기준으로 바꾼다.

### 2026-10-04 차종 마스터 전담 세션 하루 기록 — 휘발성 방지(대표 «작업한 것들 단단히 붙들어 둬라»)

- **세션**: `[B3Q] FREEPASS-DATA · 차종 마스터`(옛 «고도화 전 정리», 대표가 10-04 차종 마스터 전담으로 지정). 대표가 이 창에서 직접 오더·보고.
- **작업기록 원본(비공개 회사 드라이브)**: 폴더 «차종마스터 작업기록 2026-10-04»(ID 는 비공개 저장소 ai-ops 인수인계에만) — 임시 폴더 `fp-move` 통째(zip 379개: 계획 JSON·실행기·Codex 검토 기록·시트 스냅샷·백업 ID) + 참고 17개(다나와 13개 브랜드 타임라인 `brand-*.json`, 엔카 확인 필요 행 수집 `encar-held-20261004.json`, F03↔프리패스 데이터 대조 `diff.json`·범위 `scope.json`·다나와 대응 `match.json`). 업무 데이터(차량번호 포함 스냅샷)는 이 드라이브에만 두고 저장소에는 넣지 않는다.
- **F03 시트 적용 회차(그 뒤 F03은 투영으로 전환, 쓰기 멈춤)** — 시트 쓰기는 이 세션 권한 판정에 막혀 대표 승인으로 AI 상황실이 실행, 되읽기 다른 행 0·재감사 위반 0:
  - 차종 4단 구조 최종(세부트림 파워트레인 버림·셀토스 SP3·제원 구동 3값·파워트레인_보조 2,324행): 백업 사본(ID 는 비공개 기록), 차종마스터 262칸·별칭 갱신 27·추가 151
  - 인승 뗌·기아 X-Line: 백업 사본(ID 는 비공개 기록), 28칸·별칭 17
  - BMW xLine·현대 H-Pick: 백업 사본(ID 는 비공개 기록), 13행·별칭 13
  - 행 추가 후보(그랜드 스타렉스 CVX 프리미엄 1행·세부모델 별칭 5): 백업 사본(ID 는 비공개 기록)
  - 투영 표시: 네 탭 A1 메모 «투영 — 직접 수정 금지, 정본은 프리패스 데이터»(값 변경 없음)
- **코드·문서 PR**: 정본 함수 #325(파워트레인 표기)·#331(인승 뗌·X-Line)·#332(제조사별 공식 표기), 기록 #327·#335, 옮기기 계획 #340(SSOT F03 절 «F03 → 프리패스 데이터 차종 마스터 옮기기»).
- **기준 한 장(ai-ops `docs/차종-기준-한장.md`) 오늘 커밋**: 990cea1·9f87452(다나와 기준 — 이후 대체) → ed8a872(엔카·다나와 둘 다 근거, 이름은 우리 규칙) → 8ccba18(0-1절 «어기지 말 규칙» 1~12, 특별 이름 우선 «쏘나타 디 엣지 DN8») → 5ecbe75(13 마스터부터, 그다음 일괄 계산) → 7f70f75(14 출시 수식어 안 붙임 «그랜저 IG·더 뉴 그랜저 IG·그랜저 GN7·더 뉴 그랜저 GN7») → 798a819·682cbbb(15 하이브리드·전기차 세부모델 따로, 모델명 뒤·코드 앞) → 99b1921(16 파생 낱말은 제조사가 붙인 그대로 — 하이브리드·일렉트릭·EV·EVX). 상황실 쪽: 72ff613(정본 = 프리패스 데이터, F03 투영), 근거 셋(옛 F03·다나와·엔카).
- **숫자(읽기만)**: F03 활성 세부트림 1,605 중 프리패스 데이터와 같음 490·이름 없음 449·세부모델 없음 661. `products` 1,760대가 쓰는 F03 세부모델 129·세부트림 224행, 그중 마스터에 없는 세부모델 34개. `products` 세부모델 이름이 마스터와 안 이어짐 817대. 다나와 대조: F03 세부모델 268 중 같은 이름 42·바로 대응 86·후보 여럿 35·없음 80·미수집 브랜드 25(벤츠·BMW·아우디·도요타).
- **남은 결정(대표)**: 세부모델 별칭 칸을 프리패스 데이터에 만들지 · 토레스 여섯 줄안(토레스 J100 / 더 뉴 토레스 J116 / 더 뉴 토레스 하이브리드 J140 / 뉴 토레스 J150 / 뉴 토레스 하이브리드 코드 확인 필요 / 토레스 EVX U100 — 제조사 표기 따름) · 규칙 «기준 v1 확정» 잠금 여부.
- **GPT 무료 채팅 수집**: 대표가 크롬 ChatGPT(Profile 1)에 다나와 수집 오더를 직접 넣음 — 이 세션이 지켜보기 담당, 아직 그 창을 열어 진행을 읽지 않음(화면 쓰기 전 상황실에 «화면 씀»). 결과는 참고 자료, 묶음마다 무작위 10% 다나와 화면 대조.
- **멈춘 것**: F03 쓰기(투영 전환), freepasserp4 `repair-f03-ssot-projection` 자동 쓰기(#556), 급한 작업 세션의 차 한 대씩 이름 정정(규칙 13 — 이미 들어간 KA4 3대·레이 5대·스타렉스 1대는 PR #338 기록).
- **next_start_here**: 남은 결정 받기 → 기준 v1 잠금 → `products`가 쓰는 세부모델 34개 + 하이브리드 분리부터 프리패스 데이터 차종 마스터 정비안(엔카·다나와·옛 F03 나란히, 우리 규칙 1~16) → Codex → 반영 → F03 읽는 곳 전환(#340 순서) → «마스터 완료, 일괄 계산 시작»을 급한 작업 세션에.


### 2026-10-04 이름 정정 3건 운영 적용 (빈 세부모델 채우기 · 상품 세부트림 · 공유 차종 이름 변경)

- 코드: main `d650022`(#333 빈칸 채우기·상품 세부트림, 근거는 `audit_events`) · `a451d17`(#336 `rename-vehicle-models`, 거래 안 참조 상품 전체 대조). 각 건 시험 실행 → Codex OK → 계획 digest 승인 → 적용 → REST 따로 되읽기.
- ① 레이 5대 빈 `products.sub_model` 채우기(F03 «더 뉴 기아 레이» 4 · «더 뉴 기아 레이 EV» 1, 세부트림은 안 건드림): plan digest `3ae9aef0d081659825b43458fb7f01b1ed46d366195174fb0703db4afb502512`, run `2026-10-04T05-26-05-436Z-fb146bcb-c2e2-40f0-ac94-6c8d8feffde9`, 되읽기 5 · 감사 5. 상품 문서에 근거 필드 없음 확인.
- ② 그랜드 스타렉스 1대 `products.trim_name` «프리미엄 → CVX 프리미엄»(원문 CVX Premium, F03 신규 행): plan digest `61885abc54ea963dddd4706fb844c1ec6b73b044d737b12fd42153dfb24193a3`, run `2026-10-04T05-26-13-568Z-21ab7599-e57c-4ae1-a5c0-8c848e5f3fca`, 되읽기 1 · 감사 1.
- ③ 정본 공유 차종 3개(더 뉴 카니발 KA4) 세부트림 «9인승 프레스티지 → 프레스티지»(인승은 제원, F03 HEV 프레스티지 행은 통합→프레스티지, 다나와 기준도 같다고 차종 마스터 세션 확인): plan digest `23c7bd579cb22f2b72fd49f4486aef2478461cfa9b4db9248ca9d09bf6d991f7`, renamed 3 · alreadyApplied 0 · readbackOk — 모델·상품 revision 2, displayName 일치.
- 계획·백업은 운영자 PC 비공개 폴더(`~/.codex/private/freepass-data-vehicle-name-backups`)에. 차량번호는 이 공개 문서에 적지 않는다.
- 남음: 세부모델·세부트림 기준이 다나와 글자로 바뀜(ai-ops 9f87452). F03 정비 뒤 «F03 갱신» 알림을 받아 프리패스 데이터·시트 이름 맞추기. #337(매일 박제 신원)은 대표 승인 대기 — 그 전까지 매일 박제는 운영자 PC 수동.

### 2026-10-04 F03 인승 뗌 · 제조사 공식 표기(X-Line·xLine·H-Pick) 적용

- 목적: 기준 한 장 2절 5번(인승은 제원)·6번(제조사 공식 표기)을 F03 에 반영. 정본 함수 #331·#332.
- 증거: `docs/ERP-COM-GOOGLE-SHEETS-SSOT.md` F03 운영 규칙 두 줄 — 백업 사본(ID 는 비공개 기록), 되읽기 다른 행 0, 재감사 위반 0. 시트 쓰기는 이 세션 권한 판정에 막혀 대표 승인으로 AI 상황실이 실행.
- 남음(HOLD): 카니발 하이리무진 3·카니발 KA4 2·코란도 투리스모 6·옛 익스플로러 13 등 확인 필요. 행 추가 후보 묶음(그랜드 스타렉스 `CVX 프리미엄` 1행 + Data 세대코드 세부모델 별칭 5)은 적용 완료(백업 사본(ID 는 비공개 기록), 재감사 위반 0).
- next_start_here: 남은 확인 필요 행을 엔카 공개 화면으로 → 같은 방식(Codex GO → 계획·실행기 → 상황실 실행).

### 2026-10-04 vehicle_trim_master 세부트림 정정 운영 적용

- main `5e04298`(#328) 의 `apply-vehicle-name-reference-repair` 로 적용: run `2026-10-04T04-17-25-043Z-e50b50f4-73bc-4133-89b6-345f9f609ee6`, plan digest `8a5d4d9c8302352489037562ba5fcd33e50ee7ecab51fba96cf2f3005dd4c542`, 개인 백업 뒤 단일 트랜잭션, trimCount 25 · 되읽기 25(옛 이름 `trim_aliases` 보존 확인 포함).
- 재조회: 표기·엔진 접두 차이 26건 중 25건 F03 이름과 일치, 남은 1건은 같은 등급 근거가 없어 제외한 MINI `JCW ALL4`. sub_model parity audit 은 변화 없음(이슈 648 · 영향 products 394 — 세부트림 정정은 sub_model 을 건드리지 않는다).
- 기존 HOLD(이번 범위 밖, 다음 순서는 AI 상황실이 정함): F03 대조 기준 vehicle_trim_master 일치 803 · 세부모델은 맞으나 F03 세부트림에 같은 이름이 없는 행 241 · 세부모델 이름이 달라 대조 못 한 행 1,008.

### 2026-10-04 공통 시트 첫 적재 운영 적용 · Catalog writer 소유권 이전 · 이름 정정 적용

- products 이름 정정 59건(표기 56·분류 3) 운영 적용: F03 최종안 재조회로 to 이름·현재 from 59/59 확인 뒤 기존 `apply-vehicle-name-reference-repair`, run `2026-10-04T03-56-13-433Z-3cabe1de-dd89-4f36-889e-eaebcfff6c60`, 개인 백업 뒤 단일 트랜잭션, 되읽기 59/59. 적용 뒤 parity audit: 공통 시트 차 이슈 61→0, 전체 이슈 721→648, 영향 products 466→394.
- Catalog writer 소유권: SHARED_MIGRATION(data·admin) → EXCLUSIVE `service:freepass-data`, revision 1, 되읽기 OK(plan digest `d7081c10…`, rollback = before-image).
- 첫 적재(공통 시트 + `--erp5-capture` + `--supplement`): run COMPLETED·head CURRENT, RAW 206(차 203 + 번호 빈 행 3, HOLD 47 포함)·공급사 입력값 198·정정 이력 168행·후보 206. Canonical products 159(노출 ACTIVE 92 · 비노출 HOLD 67)·자산 159(차량번호 유일)·offer 159·sourceFirstRunId 159. 기간 대사 저장 566 = 제공 566(+HOLD 146 = 712), 되읽기 어긋남 0. 수수료 KNOWN 391·UNKNOWN 175(전부 null). plan digest `b76bfc3c…`.
- 3대 조회(query-canonical-by-plate): 노출 1·비노출 1 정상, 가격 기간 없는 HOLD 1 은 Canonical 0건(RAW·공급사 입력값만).
- vehicle_trim_master 세부트림 정정: 기존 이름 정정 job 을 `trimRepairs` 로 확장(옛 이름 `trim_aliases` 보존, 승인은 계획 전체 digest). 계획 25건(표기 14·XM3 엔진/E-TECH 접두 11), MINI `JCW ALL4` 1건은 같은 등급 근거가 없어 제외.
- ★다음에 할 일: 가격 기간이 없는 차(10-04 6대 — NO_PRICE_TERMS 단독 HOLD)의 정본 구조 — 가격 없으면 정본값 ③을 만들 근거가 없어 지금은 RAW·공급사 입력값만 둔다(AI 상황실 10-04).

### 2026-10-04 F03 차종 4단 구조 최종 적용(세부트림·셀토스 SP3·별칭·제원·파워트레인_보조)

- 목적: 차종 기준 한 장(ai-ops `docs/차종-기준-한장.md`)대로 F03 세부트림에서 파워트레인을 통째로 버리고, 버린 파워트레인은 새 탭 `파워트레인_보조`에 모은다. 제원 구동은 2WD·4WD·AWD 세 값.
- 증거: `docs/ERP-COM-GOOGLE-SHEETS-SSOT.md` F03 운영 규칙 「차종 4단 구조 최종 적용」 줄 — 백업 사본(ID 는 비공개 기록), 되읽기 다른 행 0, 재감사 위반 0.
- 남음(HOLD): 세부트림 확인 필요·엔카 근거 없음 63행, Data 표기 차이 목록(급한 작업 세션), F03 기본형 parity 61.
- next_start_here: 공통 시트·Data 가 F03 새 세부트림 이름을 가져가는지(급한 작업 세션 «F03 트림 갱신») 확인 → `npm run audit:vehicle-name-parity` 재실행.

### 2026-10-04 보충 JSON 준비(공급사 입력값·정정 이력) · 다음에 할 일

- 보충 JSON(비공개, Drive 사본): 공급사 입력값 `SHEET_BACKUP` 6대(products 없는 11대 중 번호가 정해진 차 — 그날 아침 «정본v1 적용 전» 백업 사본의 각 공급사 탭 행, 칸 이름 그대로) + 정정 이력 481건(10-04 칸 변경 기록 488줄 중 번호 미배정 「신차·미정」 7줄 제외, 시각은 UTC). 번호 미배정 5대(신차 4·미정 1)는 차량번호 키가 없어 공급사 입력값을 붙이지 않는다 — 그 행 원문은 RAW 로 남는다.
- 검증: main 의 `capture:shared-sheet --supplement` 로 실제 공통 시트와 합쳐 형식 통과(레코드 206 · 공급사 입력값 6 · 정정 481, 종료코드 0). 첫 적재 때 `--erp5-capture`(products.원문 184+8대)와 함께 쓴다.
- ★다음에 할 일 — Canonical 쓰기를 켜기 전에 꼭: ERP5 등 다른 적재기의 «공통 차량번호 유일성 보장». 공통 시트 적재는 자산 ID 를 차량번호에서 만들어 트랜잭션 안에서 중복을 막지만(#324), 다른 적재기는 ID 체계가 달라 같은 번호라도 계획 단계 스냅샷 검사로만 막힌다. ERP5 경로는 지금 `canonicalWriteAuthorized=false` — 켜기 전에 같은 번호 → 같은 자산 ID(또는 번호 유일 제약)를 모든 적재기에 맞춘다.
- 다음에 할 일(유지): `powertrainText`, 원산지·차종구분·차종크기·색상·차량가격·옵션 정리값.

### 2026-10-04 차량번호 한 줄 세 겹 — 공급사 입력값(②) 보존 · 최초 회차 연결(①)

- 종착지(AI 상황실·대표, ai-ops 「차종 기준 한 장」 5절): 차량번호 한 줄 = ① 원문(처음 + 최신) ② 공급사 입력값(덮지 않고 따로) ③ 우리 정본값(F03 이름·제원·기간별 가격·수수료, 값마다 근거).
- ①: RAW 는 회차마다 74칸 전부 보존(기존). 이번에 `firstRunId`(RAW·후보) → `VehicleAsset.sourceFirstRunId` 를 더해 자산에서 처음 원문 RAW 로 바로 간다.
- ②: 공통 시트는 우리가 고친 값이 섞이므로 ②의 출처로 쓰지 않는다. `capture:shared-sheet --erp5-capture <inspect-erp5-source 캡처>` 가 기존 products 읽기의 `원문`(공급사 시트 수집기가 쓴 값)을 차량번호별로 캡처에 붙이고, 각 행 RAW 옆 `payload.supplierEntered` 로 박제한다. 같은 번호에 원문이 엇갈리면 넣지 않는다. 시트 행 digest·fingerprint 는 바뀌지 않는다.
- products 에 없는 차(10-04 기준 11대)와 정정 이력은 `--supplement <JSON>`(`supplierEntered[]`·`corrections[]`) — 한 번 쓰는 생성 절차: 그날 아침(우리가 고치기 전) Drive 백업 사본의 그 차 행을 칸 이름으로 맞춰 `SHEET_BACKUP` 으로, 칸 변경 기록(10-04 첫 묶음 488줄, Drive 비공개 사본)을 `corrections`(차량번호·시각·칸·전→후·출처)로. 이후 AI 가 시트를 고칠 때마다 같은 형식의 기록을 남기고 데일리 박제에 같이 넣는다.
- 다음에 할 일(코드 없음, 결정 대기): 정리값 `powertrainText`(F03 「파워트레인_보조」 탭 완성 뒤 판단), 원산지·차종구분·차종크기·색상·차량가격·옵션 정리값(지금은 RAW 에만 있다).

### 2026-10-04 공통 시트 203대 ↔ FreePass Data 마스터 연결 대조 · 이름 정정 계획(적용 전)

- 목적: 대표 «차종·제원 마스터를 그대로 갖다 써라 · 새 코드 만들지 마라». freepasserp5 `products` 1,760 · `vehicle_master` 1,816 · `vehicle_trim_master` 2,078(읽기 전용)과 기존 `npm run audit:vehicle-name-parity` 로 공통 시트 203대를 대조했다. #319(Data 우선 적재 규칙)는 기존 parity·repair 경로와 겹쳐 닫았다.
- 결과(203대): products → vehicle_master → vehicle_trim_master 끝까지 연결 137(이름으로 108, `master_id` 로 29), vehicle_master 까지만 47(그 master 에 trim 행 없음 24 · 트림 표기 다름 23), 연결 안 됨 8(세부모델 이름이 master 에 없음 7 · 제조사·모델 조합 오류 1), products 없음 11. F03 행 매칭 195/203(96%), 제원마스터 매칭 연료 100% · 배기량 95% · 구동 19%(구동 별칭 결정 뒤 예상 91%, 남은 18대는 빈칸).
- parity audit(F03 266 세부모델 / master 1,816 / products 1,760): FAIL, issues 721(HOLD 711 · ERROR 10), 공통 시트 차 61대가 `PRODUCT_USES_DRIFTED_MASTER_NAME` 55 · `PRODUCT_REFERENCE_NAME_MISMATCH` 6.
- 이름 정정 계획 생성 절차(한 번 쓰는 절차 — 코드로 만들지 않는다, 9-28 과 같은 방식): ① freepasserp5 세 컬렉션과 공통 시트를 읽기 전용으로 받는다 ② parity audit 의 PRODUCT 이슈 차 + 마스터 미연결 차 중 공통 시트에 있는 차만 고른다 ③ `to` = 공통 시트의 F03 세부모델(원문 대조로 확정한 값), `from` = products.sub_model. 시트 세부모델이 F03 행이 아니거나, 제조사·모델이 다르거나(이 job 은 sub_model 만 바꾼다), 확인 필요 차는 제외 ④ 기아 개발코드 규칙과 어긋나는 F03 이름(「셀토스 2세대」)으로 바꾸는 줄은 제외하고 고도화 전 정리로 넘긴다 ⑤ Codex 검토에서 «다른 차종·세대로 바뀌는» 분류 정정은 별도 승인 목록으로 뺀다 ⑥ 기존 `apply-vehicle-name-reference-repair` dry-run 으로 형식을 확인한다.
- 계획: product 57건(master 0), sourceDigest `0e3f1d5abba038d93cfc254832ab727c9081d2e8b440cb54d1ea9924f6d7fa70`, dry-run DRY_RUN. 분류 정정 2건(픽업→SUV 1 · 다른 세대 1)은 별도 승인 목록. 계획·차량별 목록은 비공개 위치에만 있다(공개 저장소라 차량번호 없음).
- 적용 조건: F03 전체 정비(고도화 전 정리) 뒤 기존 apply 경로(정확한 sourceDigest 승인 · 개인 백업 · 단일 transaction 전제조건 · 감사 · 되읽기). 적용 전 F03 재조회로 `to` 이름이 그대로인지 다시 맞춘다.
- 남음: trim_master 행 없는 24대분 · 트림 표기 차이 23대(고도화 전 정리), 제원마스터 구동 별칭(FWD·RWD→2WD, 4MATIC·콰트로·xDrive·4MOTION·HTRAC→AWD, 4WD 는 원문이 4WD 일 때만), 공통 시트 차종 칸 되쓰기(Data → 시트, gws 백업·쓰기·되읽기, 공급사·사람 입력값은 덮지 않고 표시) — F03 정비와 이름 정정 뒤 한 번에.

### 2026-10-04 공통 시트 캡처 수집기 · 모든 차 박제 규칙 · 시트 차종 정리 운영 기록

- 결정(AI 상황실 = 대표 오더, 10-04): ① 들어온 모든 차를 Canonical 에 넣는다. 시트 «차량상태»는 원문 그대로(`sourceVehicleFacts.supplierStatus`) 보존하고 노출만 가른다 — 출고가능·즉시출고 = Product ACTIVE(노출), 출고협의·계약중·상품화중·출고불가 = Product HOLD(비노출). 목록 밖 상태·이후 상태 변경은 HOLD(`SHARED_SHEET_STATUS_POLICY`, `STATUS_CHANGE_REQUIRES_REVIEW`). 자산 상태 매핑 중 출고불가 → RESERVED 는 임시값이다. ② 한 줄이 틀려도 나머지는 박제 — 74칸 형식이 깨진 줄·같은 공급사+차량번호 중복은 그 줄만 위치 키로 RAW 보존 후 HOLD. 숫자 없는 차량번호(「신차」 등)는 식별자가 아니다. ③ 정리값은 «FreePass Data 에 이미 있는 값 → F03 별칭으로 F03 이름» 이 먼저, 원문 재해석은 Data 에 값이 없거나 원문과 모순일 때만.
- 변경: `capture:shared-sheet`(Sheets values.batchGet + 격자 행 수로 15탭 전체 범위일 때만 complete), 위 ①② 규칙, `CanonicalizationDecision.productStatus`. 계획 사전검사·소유권 이전 job 은 #313.
- 실측(로컬, 실제 시트 캡처 → 빈 Catalog 기준 계획, 쓰기 0): 레코드 206(차 203 + 차량번호 빈 줄 3), CREATE 157 / HOLD 49(연식↔최초등록 불일치 26, 차종 식별 불완전 12 등). 제공 기간 712 = 계산 712. CREATE 중 수수료 확정 기간이 있는 차 120, 모든 기간 확정 86. 계획·캡처는 비공개 경로에만 있다.
- 시트 작업(빠른 길, 백업 → 쓰기 → 되읽기, 모든 회차 되읽기 불일치 0). 백업 Drive 사본: `NEXT-START-HERE 백업 18(ID는 비공개 ai-ops 문서)`(원문 판정·지지오토 전), `NEXT-START-HERE 백업 19(ID는 비공개 ai-ops 문서)`(제원 정정 전), `NEXT-START-HERE 백업 20(ID는 비공개 ai-ops 문서)`(Data 대조 전). 바꾼 칸: 원문 판정·지지오토 36, 제원·연식 27+10, F03 신규 행 반영 14+13+6, Data 대조·F03 개명 6. 차명 원문을 지지오토로 정정한 줄은 비고에 «지지오토 정정 10-04 / 공급사 원문: …». 결과: 시트 203대 중 F03 4칸 일치 190 이상, 세부트림 빈칸 9 → 8(남은 것은 원문·Data·F03 어느 쪽으로도 하나로 안 정해지는 차 — 확인 필요).
- Data(ERP5 products) ↔ 시트 대조(104줄): 이름 규칙 차이만 23, 세부모델 같고 Data 트림이 F03 이름 아님·빈칸 29, 시트가 원문과 맞음 33, Data 가 원문과 맞아 시트를 고침 3, 확인 필요 10, Data 없음 6. Data 쪽은 하이브리드·E-TECH 누락, 「더 뉴」 세대 누락, 제조사 오류 등 원문과 어긋나는 값이 있어 그대로 채택하지 않는다.
- 남음: Data 우선 단계(Data 값 → F03 → 원문과 모순 없을 때만 채택)를 적재 계획에 넣기. ERP4 수동 단계(쓰기 신원으로 캡처·dry-run·apply) — 시트 공유 대상은 `github-inventory-writer@freepasserp5`, 공유는 대표 답 대기. 확인 동선 등록 스크립트 장애(AI-OPS 수리 중). 상태 변경(노출 전환)을 검토 명령으로 반영하는 경로.
- next_start_here: #313·#315 머지 → `ownership_dry_run` 실행(숫자) → Codex → ERP4 수동 단계 PR → 203대 운영 dry-run → apply → `query-canonical-by-plate` 3대 되읽기.
- Data(ERP5 products) 쪽 정정 목록(원문과 어긋남 — 시트는 원문 기준 F03 값을 유지, Data 는 고칠 대상. 차량별 목록은 비공개 판정표 `시트-vs-Data-판정-20261004.md`): 그랑 콜레오스 E-TECH 하이브리드를 비하이브리드 등급으로(ECH 누락) 16대, 하이브리드 세부모델 누락(카니발 KA4 HEV 3·그랜저 4·K5 1) 8대, 「더 뉴」·세대 누락(카니발 KA4·그랜저 GN7·쏘나타 디 엣지·모닝 JA·K9 RJ 등) 9대, 니로 세대 오류(더 뉴 니로 SG2 → 디 올 뉴 니로) 2대, 렉스턴 → 렉스턴 스포츠 오류 1대, 아반떼 MD·뉴모닝·SM7 New Art 를 최신 세대/기본형으로 잘못 둔 것 3대, 제조사 오류(아우디를 기아) 1대, 등급을 옵션·런칭 표기로 둔 것(파이니스트→런칭, 아이코닉 컬러패키지, S350 d → S350 BlueTEC) 5대. 반대로 Data 가 맞아 시트를 고친 것 3대(세대·N Line·기본형), Data 근거로 시트 연식·최초등록을 고친 것 1대(더 뉴 팰리세이드 2023).

### 2026-10-04 F03 세부트림 규칙 남은 행 · 신규 행 · 기아 세대 별칭

- ★현행 규칙(2026-10-04 대표 최종, 아래 옛 규칙 문구를 대체): 차종 4단 구조 «모델 → 세부모델 → 파워트레인 → 세부트림» — 파워트레인(배기량·엔진 이름 TCe·dCi·TSI·TDI·VGT·터보·GDi·VVT·e-S/C 등·연료·구동)은 제원 칸이라 차종 마스터에 통째로 쓰지 않는다. 세부트림 = 엔카 세부등급 그대로, 없으면 등급 이름에서 파워트레인을 버린 나머지, 남는 게 없으면 기본형. 「엔진 이름은 남긴다」는 철회됐다 — `ERP-COM-GOOGLE-SHEETS-SSOT.md` 「차종 4단 구조」 절과 `src/domain/vehicle-trim-name.ts`가 정본.
- (당시 기록) 목적: 세부트림 규칙(정본 `src/domain/vehicle-trim-name.ts` — #310·#312·#314 당시: 배기량·연료·구동만 뗌, 엔진 이름 남김 — 이후 철회, 배기량 뒤 터보·T·D와 붙은 배기량도 뗌)을 F03 전체에 반영하고, 공통 시트에 나왔지만 F03에 없던 차를 추가.
- 변경(시트, 모두 Codex GO·백업·재조회·RAW·되읽기 다른 행 0·불변 ID 그대로): 남은 행 이름 변경 51·통합 9·확인 필요 9·별칭 60, 신규 6행(아반떼 CN8·아반떼 MD·뉴모닝·GV80 기본형·SM7 New Art·G90 RS4 기본형), 기아 세대 별칭 17줄(구분 `세대`), 정정(엑센트 VVT·SM7 V6 원복, G80·G90 구조변경 확인 필요). 기록: `ERP-COM-GOOGLE-SHEETS-SSOT.md` F03 절. 엔카 증거 파일은 세션 임시 폴더(공개 화면 관측, 저장소에 넣지 않음).
- 남음: 확인 필요(카니발 KA4 인승 갈림, 엑센트 모던·프리미엄, PV5 플러스, SM6 LPe PE, G80·G90 구조변경, 쏘나타 디 엣지 비즈니스 1/2, 셀토스 2세대 개발코드), 엔카 증거 없는 세부모델(구형 익스플로러 등)은 손대지 않음, ERP4 발행기 이름 기반 ID·운영 매뉴얼 최종본 PR, 별칭 E열 `vmt_` 15줄.
- next_start_here: 확인 필요 행은 공급사 원문(확인 동선) 또는 엔카 공개 화면으로 하나가 정해질 때만 같은 절차로 고친다. 새 차가 F03에 없으면 엔카 공개 화면 끝 이름을 규칙 파일로 바꿔 신규 행(키는 그 모델 기존 모델행키를 만든 제조사 이름으로 계산).

### 2026-10-04 F03 세부트림 규칙 B(파워트레인 뗀 등급 이름) — 규칙 파일 · 급한 분 적용

- (당시 기록 — 현행 규칙은 위 「차종 4단 구조」) 목적: 대표 확정 「세부트림 = 엔카 끝 이름에서 배기량·연료·구동을 뗀 등급 이름, 없으면 기본형」. 떼는 낱말을 세션마다 다르게 고르지 않도록 `src/domain/vehicle-trim-name.ts` 하나로 고정(시험 `tests/vehicle-trim-name.test.ts`). (당시 판단: 엔진 이름은 남기고 연료 표시는 뗀다 — 2026-10-04 대표 최종 «파워트레인 통째로 버림»으로 철회.) 새로 판단이 갈리는 낱말은 `TRIM_UNDECIDED_TOKENS`에 두고 그 행 이름 변경을 보류한다.
- 변경(시트): 공통 시트 203대 세부모델 먼저 — F03 11행 이름 변경, 21행 확인 필요 표시, 별칭 11줄. 백업 `ERP-COM-GOOGLE-SHEETS-SSOT 백업 09(ID는 비공개 ai-ops 문서)`, 되읽기 기대값과 다른 행 0. 문서: ERP-COM SSOT 운영 규칙(엔카와 다른 점 5., 세부트림 줄), 런북 ⑤, 공통 시트 규격 `basicTrimRule`.
- 남음: F03 나머지(규칙 적용 이름 변경 약 50행·연료·엔진만 다른 행 「통합→」 약 25행)와 엑센트 신형(엔카 이름 미확인) — 같은 절차(Codex 검토 → 백업·재조회·RAW·되읽기). 판단 갈리는 낱말 7개 결정. 카니발 KA4 등 엔카가 인승으로 가르는 등급의 F03 행 정리.
- next_start_here: `trim-final-plan` 생성기(규칙 파일 결과 + 엔카 증거 우선 + 통합 대표 행 + 판단 낱말 보류)로 나머지 계획 → Codex 검토 → 적용.

### 2026-10-04 공통 시트 RAW → Canonical 로컬 구현

- 목적/정본: 74칸 공통 입력시트의 원문·정리값·기간별 수수료를 기존 SourceIngestionStore/CatalogStore로 연결. `work/freepass-data/sheet-to-canonical-20261004`, HEAD 및 로컬 origin/main `515845dd4a8a113f1c1a908be73b928cd1003338`(#296/#302/#303 포함). Git 쓰기·운영 Firestore/구글/원격 접속 없음.
- 변경: [설계 한 장 및 운영 준비](SHARED-SHEET-CANONICAL-DESIGN.md). 캡처 JSON 어댑터, 순수 정리기, 계획 digest/expectedRevision/EXCLUSIVE writer를 검사하는 dry-run·apply job, 운영자 로컬 조회 job. RAW/최초 관측/lineage/revision 보존. 공급사별 집계·수수료 UNKNOWN·기간 대사, 원천 변경/부분 재실행 시험. 기존 구조 변경 BLOCKED는 HOLD.
- 검증: Academy READY. 신규 30/30, 관련 회귀 포함 64/64 PASS. `npm run check` 실행: 아키텍처·데이터 접근 경계·build 및 Node 시험 139/139 PASS; Vitest 1,379 PASS / 9 FAIL / 14 SKIP(총 1,402, 122파일). 9 FAIL은 기존 4파일의 실행 환경 문제: tsx 자식 프로세스의 `uv_os_get_passwd ENOMEM` 계열 7, jq 실행 권한 거부 1, 로컬 Finder 서버 연결 거부 1. 해당 4파일을 단일 worker로 다시 실행해 동일 9건 재현. 전체 check는 미통과다. `npm run check:standards` 별도 실행 PASS(30 schemas, 시험 15/15); 기존 platform profile PARTIAL·미해결 capability 9개 유지. `git diff --check` PASS.
- 남음: 운영 203대 캡처/대사·저장/조회 실물 확인, 실제 writer 소유권과 ADC/IAM 확인, 다른 원천의 기존 차량 binding 정리. Claude 독립 검토는 네트워크 금지로 UNAVAILABLE. 15분 상시 엔진/워크플로/소비처 발행 미연결. 운영 완료로 판정하지 않는다.
- next_start_here: 정상 실행 환경에서 실패한 기존 9검사와 Claude 읽기 전용 검토 → 설계 문서의 운영 준비 → 비공개 실제 캡처를 `--firestore` dry-run하여 계획·HOLD·기간 대사 검토 → 해당 계획 digest로 apply → 운영자 로컬 조회. 이번 로컬 세션에는 운영 실행 권한을 사용하지 않았다.

### 2026-10-04 F03 차종마스터 대표 최종 규칙 적용 · 세부트림 «끝 단» 대조

- 목적/대상: AI 상황실 오더(대표 최종 10-04 — 엔카와 다른 점은 기아 개발코드·괄호 없음·기본형·제조사 짧게). F03 `F03 차종마스터 시트(ID는 비공개 ai-ops 문서)`, 문서 기준 main `609e82a`.
- 변경(시트): 백업 `ERP-COM-GOOGLE-SHEETS-SSOT 백업 08(ID는 비공개 ai-ops 문서)` 후 597행·1,307칸(제조사 371 → 쉐보레·르노·KGM, 세부모델=모델 338 → 기본형, 볼트(Volt) → 볼트 Volt), 별칭 26줄 수정·69줄 추가. 변경(문서): `ERP-COM-GOOGLE-SHEETS-SSOT.md` 운영 규칙에 «엔카와 다른 점 — 이것뿐», «세부트림 = 엔카 맨 끝 단», 3차 반영 기록·후속 HOLD, 검증 기록에 세부트림 대조.
- 검증: Codex `gpt-6-astra` 계획 검토 NO-GO(셀토스 별칭 키 하나) → 수정 → GO. 쓰기 직전 전체 재조회 = 검토 스냅샷, 되읽기 기대값과 다른 행 0, 불변 ID 그대로, 원자ID 1,678·중복 0. 남은 위반: 기아 `셀토스 2세대` 4행. 세부트림 끝 단 글자 일치 65/87(74.7%, Codex 독립 판정), 불일치 22는 안 고침.
- 남음(HOLD): 세부트림 「기본형」 해석(글자대로면 맞는 트림 29행+후보 13행이 기본형으로 뭉침 — AI 상황실 결정 대기), 세부트림 불일치 22행 정정, ERP4 발행기 이름 기반 ID(돌리지 않음), 공동 시트 차종목록·채운 값 재계획, 별칭 E열 `vmt_` 15줄, ERP4 운영 매뉴얼·projection·makerForMatch 최종본 PR, 셀토스 2세대 개발코드.
- next_start_here: AI 상황실의 「기본형」 결정을 받아 세부트림 반영 계획 → Codex 검토 → 같은 절차(백업·재조회·RAW·되읽기)로 적용.

### 2026-10-04 차종 정제 계층 순서 회귀 수정

- 목적/대상 revision: 제조사→모델→세부모델→세부트림 순서 강제. `ef3630b93cf61de3b1620943d649e40525dfc014`(#296 머지), `work/freepass-data/refine-order-20261004`. 파일 수정·로컬 검사만 수행, Git 쓰기·운영 데이터/Firestore/시트 접속 없음. academy:start READY.
- 변경: 원문 사실 묶음에 maker/model/subModel·필드 근거 보존, 기존 normalized 저장/로더에 선택 subModel 전달. 승격 selector 전에 모든 원문 계층을 ACTIVE anchor 부모·refs·이름과 대조하여 불일치/미정 HOLD. Catalog는 세부모델 없는 트림 저장을 거부하고 LINK 공백 일치 금지. 정제 순서 정본: `LEGACY-NORMALIZATION-RULES.md`.
- 기존 시험 조정: `쏘렌토`/`더 뉴 쏘렌토`를 모델명 차이를 무시하고 합치던 fixture를 모델 `쏘렌토` + 세부모델 `더 뉴 쏘렌토`로 명시했다. builder fixture 3곳에 상위 계층을 추가했다. 신규 저장 경로·별칭 추론 없음.
- 검증: 관련 6개 파일 30 PASS(지정 3개 회귀명 포함, 입력 불변·부모 불일치·세부모델 저장/재읽기·LINK 공백 포함), build PASS. 전체 `npm run check` 실행: 정적/규격/경계/시트/build/Node 시험 PASS, 최종 Vitest 1,334 PASS / 9 FAIL / 14 SKIP(4개 시험 파일의 환경 실패), 전체 exit 1. `check:standards` exit 0, 15 PASS; 기존 capability 미해결 상태 PARTIAL 유지.
- 남음: 전체 검사 CLI/로컬 서버 환경 실패(`tsx` 초기화 `uv_os_get_passwd ENOMEM`, `jq Permission denied`, 로컬 서버 ECONNREFUSED). 최소 `node --import tsx -e`도 같은 ENOMEM 재현. Claude 검토는 FAILED/CLAUDE_PROCESS_FAILED(exit 1), 독립 검토 UNAVAILABLE이며 PASS 아님. 세부모델 없는 기존 파서 출력은 원문 사실로 보존하지만 승격은 HOLD; PHASE 이름을 임의 보충하지 않는다.
- next_start_here: 위 diff와 3개 회귀 시험 검토 후 환경을 정상화하여 전체 check 및 Claude 독립 검토 재실행. 커밋·배포·운영 적용은 이 작업 범위 밖이다.

### 2026-10-04 PR1 — 기간별 경제조건 재계산 job (로컬 구현 / 운영 HOLD)

- 목적/정본: #296 이후 `sales-commission-2026-10-04`로 기존 Offer를 재계산할 dry-run 기본 job과 전용 거래 명령. 대상 `work/freepass-data/recompute-economics-20261004`, 기준 `ef3630b93cf61de3b1620943d649e40525dfc014`. 사용자 범위대로 Git 쓰기·외부 네트워크·운영 Firestore·자격증명 접근 없음.
- 재사용: Academy READY(`COMPOSE_OR_EXTEND`); `updateOfferPrice` 거래 구조와 `precomputeOfferEconomics`, CatalogStore, bootstrap/firebase-target 재사용. 기존 일괄 재계산 진입점이 없어 전용 job/시험을 추가했다. 가격 변경 명령을 재사용해 감사 의미를 바꾸지 않는다.
- 변경: `recomputeOfferEconomics`/전용 field-authority, 정책·전체 입력 digest·expectedRevision 고정 plan, 공급사/기간/상태/변경 원인/UNKNOWN 집계. 변경분만 원자적 revision/history/감사 before-image/outbox/receipt 저장. writer 기록 누락·충돌·입력 drift는 HOLD; 첫 오류에서 중단하고 부분 완료 수 표시. Admin projection/worker 호출 없음.
- 검증: build PASS, 전용 메모리 15/15 PASS, 빌드된 CLI `--memory` dry-run 쓰기0/상품1/기간1/변경1 확인. `npm.cmd run check` 최종 exit1: Vitest 1341 PASS/9 FAIL/14 SKIP(121파일 중113 PASS/4 FAIL/4 SKIP); 앞단 Node 시험131 PASS, 아키텍처·데이터 접근 경계·빌드 PASS. 독립 `check:standards` exit0/15 PASS/스키마30개 컴파일, 기존 profile PARTIAL 유지. 실패는 tsx `uv_os_get_passwd ENOMEM` 계열 실행 시험과 로컬 서버 연결 실패, jq 실행 권한 거부이며 환경 제한으로 전체 통과 선언하지 않는다. `tsx` 대신 빌드된 JS의 메모리 CLI는 정상이다.
- 남음: 원격 main/Issue24/PR 및 Claude 독립 검토는 네트워크 금지로 UNAVAILABLE. 운영 apply·실제 before-image 보존 검증·Admin 재발행/응답 대사는 미실행/HOLD. 배치는 Offer별 거래이며 전량 원자 적용이 아니다. 기존 worker의 outbox 소비 영향도 운영 승인 전 확인한다.
- next_start_here: `docs/READ-RUNTIME.md` 재계산 절 순서대로 실행 revision/프로젝트/정책/범위/planDigest/백업·복구·writer를 고정해 운영 apply 승인을 받고, 별도 Admin READY 생성·활성화 승인 후 응답 집계를 대사한다. 코드 revert/보상 거래/이전 READY 재활성화는 각각 별도 복구 단계다. 먼저 제한 없는 로컬 검사 환경에서 기존 실패9개를 재검증한다.
### 2026-10-04 차량 원문·차종·제원·요금 검증 1차(읽기 전용)

- 목적: 대표 지시 «한 번 들어온 차는 공급사 원문 기준으로 정확하게». 수정 없음.
- 결과·판정 기준: [ERP5-CONTINUOUS-AUDIT.md](ERP5-CONTINUOUS-AUDIT.md#vehicle-verification-20261004). 등록 1,760 규칙 거르기 100%, 발행 중 의심 302대 Codex 독립 판정. 원문 누락 49·손상 1·부분 보존 884, 09-15 이후 원문 덮어쓰기 392대. 발행 중 오류 있는 차 259/534. 결론: 원문→정리값 재계산 불가 구조.
- next_start_here: 만료 중인 freepasserp4 발행 스냅샷 아티팩트 정식 보존(30일, 남은 162개) → 원본 시트 대조·비발행 1,226대 판정 → 고치는 길은 AI 상황실이 정규화 규칙·별칭·F03으로 나눔.

### 2026-10-04 PR #296 4차 — 경제 금액 근거 분리

- 목적/대상 revision: `e9011ba1709825d70281ea098d6f34cbe016e8b2`, `work/freepass-data/commission-f04-align-20261003`. 파일 수정·로컬 검사만 수행; Git 쓰기·운영 접속 없음.
- 변경: 수수료 규칙 근거 `sourceRefs`와 가격 출처 `priceSourceRefs` 분리. UNKNOWN/NOT_APPLICABLE의 근거는 빈 배열, Q12 근거는 실제 계산 시에만 포함. 보증금·Admin 미계산 응답·감사와 두 JSON Schema 조건을 맞춤. Admin 복사/게이트웨이 전달/health 집계 경로 확인.
- 검증: 관련 6파일 164 PASS. `npm.cmd run check`에서 정적검사·빌드 및 Node 검사 109 PASS; Vitest 1324 PASS / 9 FAIL / 14 SKIP. 실패 4파일 단일 워커 재검사도 60 PASS / 9 FAIL. `node --import tsx` 최소 실행에서도 `uv_os_get_passwd ENOMEM` 재현; 로컬 서버 연결 실패 포함. 전체 PASS 아님.
- 남음/next_start_here: 실행 환경의 tsx 사용자 정보 조회 오류를 해소한 뒤 `npm.cmd run check` 재실행. 전체 로그는 `%TEMP%/commission-f04-r4-check.log`, 재검사는 `%TEMP%/commission-f04-r4-env-recheck.log`. 운영 반영·커밋은 수행하지 않음.


### 2026-10-04 F04 수수료표 정렬 — 로컬 수정, 커밋은 Claude

- 목적/정본: 사용자 제공 F04 수수료표 A1:M191(10-04 사본); Data `fd252b2508d4ccda5ecf8de03b587c1f9910cda4`, 가지 `work/freepass-data/commission-f04-align-20261003`. academy:start READY. 원본 자료 복사·Git 쓰기·운영 접속 없음.
- 변경: 정책 `sales-commission-2026-10-04`(10-03 객체 보존), 오토플러스 EV150만/130만, 손오공 픽업 차량가액4%/3%, 빌린카/엘씨 구독60개월2.25%/1.75%, 아이카 EV 범위 제한, 원장 상품 표현 표준화, 카탈로그/Canonical 명시 근거 전달, 비공개 계약 일치 기반 개별 예외, F04 sourceRefs/응답 스키마. 마음카 NOT_APPLICABLE. 미확정 반올림·일반 손오공60 UNKNOWN.
- 판단: 개별 합의(160·163행) 금액은 비공개 기록에만(2026-10-05 공개 노출 정리). 일반60개월은 JSON의 +60만 판정보다 사용자 명시 HOLD 우선(→ 2026-10-05 AI 상황실 결정으로 +60만 확정). 아이카 개별은 지급만 확정; 청구 UNKNOWN. 뮤카는 별도 재원·VAT·ID 계약 필요로 범위 밖/HOLD(→ 2026-10-05 구현). 실명↔ID 및 191행 전수 대응표는 `docs/READ-RUNTIME.md` 수수료 절.
- 검증: 빌드 PASS, 변경 관련5개 테스트파일128 PASS, 대응표 행1~191 누락/중복0, git diff --check PASS. 전체 npm run check의 최종 숫자/환경 한계는 READ-RUNTIME 검증 기록 참조. Claude 검토는 FAILED/CLAUDE_PROCESS_FAILED(exit1), ANSWERED 없음.
- 남음: 전체 검사 환경 오류 및 Claude 독립 검토. Canonical에 없는 입력은 reasonCode 있는 UNKNOWN; 운영 근거 수집·재저장·배포 미실행. 별도 권한/승인을 만들지 않았다.
- next_start_here: Claude가 최종 diff·READ-RUNTIME 두 대응표·검사 결과를 읽고 정상 실행 환경에서 전체 check 및 독립 검토 후 커밋한다. Codex는 커밋하지 않았다.

### 2026-10-04 공급사 관계사 15탭·연월 허용 — 로컬 변경 / 전체 검사 HOLD

- 목적: 대표·AI 상황실의 관계사 탭 통합 및 일 미상 `yy.mm` 결정을 기존 공급사 시트 규격·계획기에 반영.
- 대상 revision: `6fdae3146c521a723e4206880ac8acd0ffe08987`, `work/freepass-data/supplier-sheet-drop-account-20261004` / 사용자 지정 PR #299. Git 쓰기·fetch·구글·운영 데이터 접속 없이 작업 트리만 수정. Academy READY.
- 변경: `sharedInputSheet`는 18개 코드의 `{code, tab, companyName}` 대응이며 물리 탭은 15개. 경진카·엘씨·스카이·마음카 숨김 보관 기록, 물리 탭별 계획·캡처·종합 중복 제거, 회사명 감사, 연월 TEXT 정규화와 서식 보존, 입력 불변 회귀. 운영 기록은 사용자 전달이며 재검증하지 않음.
- 검증: `npm.cmd run check:sheets` 87/87 PASS(공급사 전용 62개). 전체 `npm.cmd run check`의 architecture·standards 검사·data-access boundary·시트·build·runtime smoke 6·shadow 10·dashboard 21 통과. 최종 Vitest 1265 PASS / 9 FAIL / 14 SKIP(119파일 중 111 PASS / 4 FAIL / 4 SKIP). standards 자체 성숙도는 기존 PARTIAL/미해결 9개 유지.
- 남음: 전체 검사 실패는 iancar-source-capture / read-pilot / runtime-policy / vehicle-finder-route 4파일. `tsx` 초기화의 `uv_os_get_passwd ENOMEM`, `jq Permission denied`, 로컬 서버 ECONNREFUSED를 관측. `node:os.userInfo()` 단독으로도 ENOMEM 재현. 14 SKIP은 Firestore emulator 미설정 10개와 Windows workflow 4개. Claude 독립 검토는 `CLAUDE_PROCESS_FAILED`로 FAILED이며 PASS 아님.
- next_start_here: 로컬 diff와 공급사 런북의 최신 규칙·운영 기록을 검토하고 실행 환경 복구 후 전체 check 및 Claude 검토를 재실행한다. 이번 작업은 commit/배포/운영 적용을 포함하지 않는다.


### 2026-10-04 공동 입력시트 계좌번호 제외 — 로컬 수정 / 운영 미적용

- 목적/정본: 대표 결정으로 공동 시트 계좌번호만 제외. PR #295 기준 `d6262f11c90befacfdb63bfd015b95b53e83716c`, 가지 `work/freepass-data/supplier-sheet-drop-account-20261004`. academy:start READY. Git 쓰기·구글/운영 데이터 접속 없음.
- 변경: `2026-10-04-no-account` 74칸(A:BV), 이전 sales 75칸과 전환 규칙은 legacy 보존. `planLayoutChange`의 사진 링크 이동은 선택 사항이며 공급사 값 재쓰기 없이 제거 열을 오른쪽부터 삭제하고 종합 머리글·수식과 남는 열을 정리한다. 값 서식·폭·드롭다운 자유 입력 판정에서 계좌번호 제외.
- 검증: `npm.cmd run check:sheets` 82 PASS(공급사 57, 신규 3). `npm.cmd run check`의 정적 검사·빌드와 Node 검사 134 PASS; Vitest 1265 PASS / 9 FAIL / 14 SKIP → 전체 check 미통과. 실패는 tsx 진입 시 `uv_os_get_passwd ENOMEM`(최소 `node --import tsx -e`로 재현; CLI 7건 및 같은 tsx 서버의 로컬 연결 거부 1건), jq 실행 Permission denied 1건. 독립 Claude 검토는 `FAILED / CLAUDE_PROCESS_FAILED`, 답변 없음(UNAVAILABLE, PASS 아님).
- 남음/HOLD: 대표 전달상 기존 9곳 중 8곳 ERP 전용계좌 일치, 퍼시픽은 F01에 없어 대조 HOLD. 제거 전 값은 백업 사본 보존이라고 전달받았으며 이번에는 원문을 재조회하지 않았다. 입금계좌 정본은 ERP 파트너 회사정보(은행·계좌번호·예금주); 판매시트 전용계좌는 그 정본에서 채운다. 운영 적용·재조회 미실행.
- next_start_here: Claude가 diff와 검사 결과를 검토하고 커밋한다. tsx 사용자정보 조회/jq 권한이 정상인 환경에서 전체 check와 독립 검토를 마친다. 운영 적용 시 런북 현재 기준과 별도 승인 범위를 따른다.


### 2026-10-03 공급사 중계 job-name 호환 수정 — 로컬 검증 일부 HOLD

- 목적/대상 revision: `work/freepass-data/supplier-relay-jobname-fix-b-20261003`, `10a729f22799eda8b8f90f01ba993b10c6f09d27`. Academy READY. 네트워크·배포·push·커밋 없이 기존 구현 확장.
- 변경: `/verify`·`/schedule`이 허용 목록의 전체 경로 또는 설정 prefix와 일치하는 짧은 ID를 받는다. 다른 경로는 거부하고 영수증은 전체 경로로 유지한다. scheduleTime 소수 1~9자리 허용 후 파싱 전 밀리초 절삭. 거부 로그는 event/path/code/reason만 포함한다.
- 검증: 회귀 4건 추가, supplier-native 35/35 PASS, `npm run build` PASS. `npm run check`의 Vitest 결과 1241 PASS / 9 FAIL / 14 SKIP. 실패 4파일(iancar-source-capture, read-pilot, runtime-policy, vehicle-finder-route)은 단일 워커 재실행에서도 9건 실패. 자식 프로세스 `uv_os_get_passwd ENOMEM`, 로컬 서버 `ECONNREFUSED` 등으로 전체 check 통과는 HOLD.
- 남음/next_start_here: 경영지원실이 diff 검토 후 커밋. 실행 환경에서 위 4파일 및 전체 check 재검증 필요. 원격 Issue/PR 조회와 Claude 검토는 네트워크 금지로 미실행. 운영 반영·실호출 검증은 수행하지 않음.

### 2026-10-03 오더4 — PR #288 공급사 중계 일반화 / 운영 HOLD

- 목적: 이안카 전용 중계를 전 공급사 허용 목록·그룹 pending·경합 관측·무쓰기 검증으로 확장.
- 대상 revision: `work/freepass-data/supplier-native-fixes-20261003` / `f7f45a8849747741e61b375463d89dc0b0b3a41d`. Academy READY. 기존 relay/transport/server/tests를 COMPOSE_OR_EXTEND(별도 서비스 구현 추가 없음). 이 checkout만 변경, commit/push 없음.
- 변경: `src/api/supplier-relay.ts`, `src/api/supplier-relay-transport.ts`, `src/jobs/serve-supplier-relay.ts`, `docs/deploy/supplier-collect-relay-배포절차.md`로 이동. package script·기존 테스트2개·NATIVE 문서 갱신. 일반 서비스/SA/env/prefix, 코드 allowlist2항목, 그룹 pending CAS, 항목별 status CAS, dispatch 직후 겹침/취소 관측, POST /verify 읽기 전용. 옛 파일 없음.
- 경합 근거: ERP4 로컬 origin/main `094155bd8e03a4269654a45b2eac6237a7796ad1`, refresh L73–80 cadence 양보 / L84–88 job concurrency / L98–107 수동 전체 회차의 이안카 sync 제한. watchdog L20–22 별도 잠금, L61–70 repository_dispatch. 원격 contents API는 네트워크 차단으로 최신 검증 실패. hourly-all은 동등 dispatch 조합 부재로 HOLD.
- 검증: 관련 테스트51 PASS, build PASS. `npm run check`의 architecture/standards/boundary/sheets57/build/runtime-smoke6/shadow10/dashboard 통과, 최종 Vitest **1210 PASS / 9 FAIL / 14 SKIP** (Codex 샌드박스 환경 오류; Claude 정상 환경 재실행 exit0, Vitest 1219 PASS / 14 SKIP). 실패 파일: iancar-source-capture2·read-pilot4·runtime-policy2·vehicle-finder-route1. 관측 오류 `uv_os_get_passwd ENOMEM`, `jq Permission denied`, CLI 출력/exit 불일치, `ECONNREFUSED`. 기대값·환경 판정 완화 없음. 결과 JSON 재실행도 같은 수치. diff whitespace 검사 PASS.
- 독립 검토: Claude status RESET_REACHED였으나 호출 `FAILED / CLAUDE_PROCESS_FAILED`(본문·exit0 없음), 미검증. 합의/PASS 없음.
- 남음: 상태 파일은 경영지원실 결정으로 회차별 create-only 새 파일(status/<id>/<시각>-<key>.json)로 바꿔 덮어쓰기 권한 문제를 없앰(권한 추가 없음, 30일 수명 규칙은 배포 절차). hourly-all 동등 dispatch 조합 부재로 HOLD. 운영 활성 없음.
- next_start_here: 경영지원실 Codex 재검토 → #288 머지 → 승인된 운영 담당자만 배포 절차(/verify 무쓰기 검증 통과 후 Scheduler resume). Scheduler 검증 후 ERP4 cron 제거는 별도 승인.

### 2026-10-03 오더3 — 중계 concrete ports와 아이카/아이언 transport (운영 미실행)

- 목적/대상: PR #288 작업선 `work/freepass-data/supplier-native-fixes-20261003`, 시작 revision `b20cd2d6662a9587d87c66bd5af9b262de7d6c40`, 이 checkout만 수정. 로컬에서 `21f1511` ancestor 확인. 실 네트워크 금지에 따라 원격 main/Issue24/PR 재조회는 생략했다.
- 사전점검: Academy READY. reuse 검색 뒤 기존 relay 계약·GCS audit REST 패턴·rich-grid reader·SourceIntakeBatch/ingestion runtime 재사용 판정. CREATE_NEW_JUSTIFIED: 기존 append-only audit store에는 pending CAS가 없고 concrete 포트/명령이 없어서 composition 모듈만 추가했다.
- 변경: `supplier-relay-transport.ts` OIDC exact binding·기존 단일 Secret의 Actions PAT·GCS create-only/CAS pending·고정 GitHub fetch/UNKNOWN/무재시도, `serve-supplier-relay.ts` fail-closed 명령. 기존 `installationToken`은 `actionsToken`으로 변경. `collect-aica.ts` 기본 읽기 전용 counts/digest/issues 출력과 이중 승인/RAW_READY 경계, `iron-detail-reader.ts` 기본 비활성·robots 보수 검증·동시2·차량당1회. 새 Firebase app/persistence 경로 없음.
- 검증: build PASS. 전용 `supplier-transports`17 + `supplier-native`28 + `source-intake`17 = **62 PASS**. 두 진입점 import 시 network/listen 없는 smoke PASS. 전체 `npm.cmd run check`는 **exit1, Vitest 1202 PASS / 9 FAIL / 14 SKIP**(마지막 mock 2개 추가 전) (Codex 샌드박스 환경 오류; Claude 정상 환경 재실행 exit0, Vitest 1213 PASS / 14 SKIP). arch/standards/data-access boundary/시트57/build/read-runtime6/shadow10/dashboard21 통과. 기존 실패4파일은 iancar-source-capture2/read-pilot4/runtime-policy2/vehicle-finder-route1이며 `uv_os_get_passwd ENOMEM`, jq Permission denied, localhost ECONNREFUSED다. 실패/skip을 완화하지 않았다.
- 남음/HOLD: 정상 환경 전체 검사, 독립 검토(실 네트워크 금지로 외부 Claude 호출 미실행; 로컬 status만 확인), 실제 OIDC/GCS CAS·Secret/GitHub 응답 계약·권한 범위·image/startup·동시 writer admission, 아이카 FULL/fresh 증거 및 아이언 공개 규칙/실물 귀속. 실 공급사/GitHub 호출·운영 쓰기·IAM/Scheduler/Cloud Run/secret/var 변경·dispatch·ERP4 수정·commit/push 없음.
- next_start_here: `docs/NATIVE-SOURCE-COLLECTOR.md`의 「운영 반영 전 남은 단계」와 `tests/supplier-transports.test.ts` → 정상 환경 check/독립 검토 → 별도 승인된 운영 검증. 이번 결과는 CODED/로컬 TESTED이며 PERSISTENCE/DEPLOYMENT/CUTOVER VERIFIED가 아니다.

### 2026-10-03 오더2 — 직접 연동 공급사 Data native 수리 (운영 미적용)

- 목적/결정: ERP4 고정 엔진 최소 diff **미채택(Data native로 이관)**. 기존 `SourceIntakeBatch`/RAW 재사용, 두 번째 source store/writer 없음.
- 대상 revision: 이 checkout의 `work/freepass-data/supplier-native-fixes-20261003`, 기반 `5b1d430d7f6e465a7a6379de1a59754286025264`. GitHub connector로 Issue24 및 PR287 merged/main `21f1511878efc9fe8a9fc664142c3d2f552a1031` 확인. main의 추가 공동시트 dropdown 변경4파일은 이번 diff와 비중복. 다른 checkout 수정·commit/push 없음.
- 변경: `src/adapters/supplier-source-capture.ts` RP004 rich-cell RAW/사진 UNKNOWN/귀속 issue·PARTIAL, RP006 HTML RAW/비표준 기간 tuple/원·만원/보증금 UNKNOWN/gallery/지정 상세 1회 포트. `src/domain/source-intake.ts` 등록·grid 타입·공통 HOLD. `src/infra/aica-sheet-reader.ts` 최소 Sheets GET + 기존 Data ADC의 읽기 scope(기존 google-auth-library10.9.1 직접 의존성 선언). `src/api/supplier-relay.ts` Cloud Run용 factory·고정 입력·create-only receipt/원자 pending admission·UNKNOWN 무재전송. concrete 운영 포트/entrypoint 미연결.
- 문서: [native collector 오더2](NATIVE-SOURCE-COLLECTOR.md#supplier-direct-status)에 손오공 동일 기존 계정의 Secret Manager 단일 accessor/8시간 메모리 토큰 설계, 아이언·오토플러스 제공방식 문의 목록, 승인 후 Scheduler1 + private Cloud Run1 + 최소 IAM 절차를 기록했다. 문의 발송/생성/배포 없음.
- 검증: native28+공통17 = **45 PASS**, build/diff-check PASS. 전체 `npm.cmd run check` exit1, **Vitest 1,187 PASS / 9 FAIL / 14 SKIP** (Codex 샌드박스 환경 오류; Claude 정상 환경 재실행 exit0, Vitest 1196 PASS / 14 SKIP). 기존 4파일의 환경 오류(`uv_os_get_passwd ENOMEM`, jq Permission denied, local server ECONNREFUSED); 기대값 변경 없음. 아키텍처/standards/data boundary/시트52/build/smoke6/shadow10/dashboard21 통과. `claude:review` 실행 실패 → 독립 검토 UNAVAILABLE. 수정 전 Academy READY, reuse CREATE_NEW_JUSTIFIED PASS; 신규 인자 재조회는 본 작업 dirty 경고 HOLD(세부 native 문서).
- 남음/HOLD: 정상 환경 전체 검사·Claude 독립 검토; 실제 아이카 귀속/아이언 HTML과 원천 대사; native RAW persistence/Canonical/소비처 연결; 중계 durable receipt/OIDC/App transport wiring·경합/복구 검증; 운영 생성/배포 승인. 운영 Firestore/시트 쓰기·실제 공급사 요청·IAM/secret/var·dispatch·ERP4 수정 **0**.
- next_start_here: `docs/NATIVE-SOURCE-COLLECTOR.md` 오더2 검증 기록 → `tests/supplier-native.test.ts` → 정상 환경 check/독립 검토. 별도 승인 전 운영 포트를 연결하거나 Scheduler를 생성하지 않는다.

## 2026-10-03 직접 연동 공급사 5곳 점검

- 목적: 공동 시트 밖 RP031/RP012/RP006/RP023/RP004의 원천 누락·수집 누락을 구분하고 기간별 계산 입력과 15분 트리거 설계를 정리한다.
- 대상 revision: `work/freepass-data/supplier-direct-integration-20261003` / `e4dcee5446e70f7342f1bcdc25b170d8aca077d0`(GitHub main 재확인). ERP4는 `fe3eccc` Git 객체만 읽었다. 변경은 이 파일과 [NATIVE-SOURCE-COLLECTOR.md](NATIVE-SOURCE-COLLECTOR.md)의 `직접 연동 공급사 현황 — 2026-10-03` 절뿐이다.
- 확인: 운영 run37110200131의 단계 성공/시각과 이안카 syncedAt을 재조회. 아이언은 parser 사진 배열→mirror/Row 전달 단절 및 72/84/비표준 기간 손실 경로가 있다. 지정5대 원문 페이지는 robots 접근 실패/브라우저 차단으로 미확인, 원천 미제공으로 확정하지 않는다.
- 아이카 새 readback: 원본3개 재고 탭의 차량번호 셀 rich link와 F86 `아이카 82대` 차량번호를 대조. F86 링크40/82, 누락42 중 원본 링크 있음6/원본 같은 행에 링크 없음3/원본3탭 미매칭33. 6대의 전달 누락은 확인했으나 사진 귀속·33대의 원천 범위·동일 시점 원자 대사는 HOLD다. source/API 원문·차량별 링크는 Git에 복제하지 않았다.
- 설계: Scheduler→OIDC private Cloud Run 중계→기존 ERP4 workflow_dispatch 입력 재사용이 최소안. 기존 cadence 양보/동일 writer concurrency 유지, App Actions write와 secret 단위 accessor만 설계. at-least-once 중복/불명확 응답과 admission 경합 검증 필요. native Cloud Run writer는 legacy fencing 이전 활성화 금지. owner 변수만 전환하면 구 Data engine pin과 충돌한다.
- 검증: Academy READY. Codex 샌드박스 check는 환경 오류(uv_os_get_passwd·jq 권한·로컬 서버 연결)로 9 FAIL이었고, Claude가 정상 환경에서 같은 트리로 `npm run check` 재실행 → exit0, Vitest 1168 PASS / 14 SKIP, build PASS. `git diff --check` 통과. Claude(B3Q 공급사 연동 세션)가 문서 diff를 읽고 검토함 — 문서 전용 변경, 코드·운영값 변경0.
- 남음: 아이언 실제 요금/사진 증거, 아이카 누락·미매칭 대사, 5곳 term별 청구/지급 수수료·정책 효력 연결, native transport, Scheduler 실검증, 운영 Firestore/Sheets·IAM·Scheduler·var/secret·dispatch 변경0, ERP4 수정0, commit/push0.
- next_start_here: 위 native collector 절의 근거·최소 diff 제안·공급사별 필요한 것부터 검토한다. 원본 rich link를 보존하는 Data reader와 원천 기간 tuple 보존을 기존 RAW 계약으로 연결할 범위를 결정하고, 이 PR은 진단·설계 문서만 머지한다. 이번 결과를 운영 수리/15분 갱신 완료로 표시하지 않는다.

### 2026-10-03 수수료 확정 규칙·VAT 공급가액 — 미커밋 인계

- 목적: 대표 결정 및 같은 날 `commission-research.md` ①③④에 따라 기간별 계산에 확정 규칙 적용. 정본은 `sales-commission-2026-10-03`, 09-28 근거는 이력 보존.
- 대상 revision: `8cc49bb0921d036fa87185808a96661ae2967972`, `work/freepass-data/term-economics-precompute-20261003`. 사용자가 Git 쓰기를 금지했으므로 커밋·fetch·병합하지 않음. 운영 데이터 쓰기 및 비밀키 탐색 없음.
- 변경: 스타/스카이 재렌트 실계산, 퍼시픽 차량가액·계약 보증금 등급, 손오공 Q12 출처·형태·기간 가산, 원 반올림·VAT 분리, 아이언 선출고, 마음카 제외. 기간별 저장과 Canonical/Admin/Kakao 스키마 연동. 상세 입력과 ERP 차이는 `READ-RUNTIME.md` 수수료 연동 기준.
- 검증: 관련 5파일 88테스트 PASS. 최종 `npm.cmd run check`: 구조·규격·데이터 경계·build PASS, Node 테스트 104 PASS, Vitest 1186 PASS / 9 FAIL / 14 SKIP. 9개 실패는 tsx 실행 시 `uv_os_get_passwd ENOMEM` 계열 7개, jq 실행 권한 1개, 로컬 서버 `ECONNREFUSED` 1개. 별도 `node --import tsx -e`만으로 ENOMEM 재현. 전체 검사 PASS로 간주하지 않음. 로그: `%TEMP%/freepass-commission-check-final.log`.
- 남음: Claude 독립 검토 `FAILED / CLAUDE_PROCESS_FAILED`로 UNAVAILABLE. GitHub Issue #24/현재 PR 조회는 네트워크 차단. 배포·운영 재계산 없음. 계약 등급·Q12 근거 수집은 기존 자동 저장 호출에 없으므로 해당 상품 UNKNOWN 유지.
- next_start_here: Claude가 미커밋 diff와 조사표를 독립 검토하고 실행환경 제약 없는 곳에서 전체 check 재실행 후 커밋. ERP `settlement-fee-table.ts`는 이번 변경 대상이 아님.

### 2026-10-03 기간별 수수료 Canonical 선계산 / Admin 내부 읽기

- 목적/대상 revision: `work/freepass-data/term-economics-precompute-20261003`, 기준 `e4dcee5446e70f7342f1bcdc25b170d8aca077d0`. 지정 worktree만 수정, 운영 Firestore/시트 쓰기·push 없음.
- 재사용 판정: `reuse:check` 후보와 09-30 시안 확인. 기존 `resolve-offer-commercial-terms.ts`를 확장하고 Kakao의 고정 수수료 resolver·규칙을 호출한다(EXTEND_EXISTING). 시안의 UNKNOWN 변환 원리를 재사용하며 compatibility `internalPeriodFees` writer는 가져오지 않는다. 신규 저장소·파일 없음.
- 변경 A: 순수 `precomputeOfferEconomics`, 신규/원천 변경/가격 변경 세 CatalogStore 거래에서 계산값·revision snapshot·audit 동시 보존. 24개월 월50만원 → 청구57만원/지급48만원. 규칙 없음 UNKNOWN, 협의 COORDINATION_REQUIRED, 0원 ZERO, 입력 불변.
- 변경 B: Admin 기간 행에 양쪽 TermEconomicAmount와 provenance, 상태별 기간 수/economicsCoverage. 공개 projection 변경 없음. 저장 누락·중복·무효·계산 기준 불일치는 UNKNOWN, health도 불일치 차단. 자세한 계약은 [READ-RUNTIME](READ-RUNTIME.md#admin-내부-기간별-경제조건--2026-10-03).
- 검증: A 관련56 PASS, B 관련48 PASS. 전체 check의 architecture/standards/data-access/sheets/build/runtime-smoke/shadow/dashboard 통과(Node tests 합104 PASS). Vitest1174 PASS/9 FAIL/14 SKIP. 실패9는 OS userInfo ENOMEM, jq 권한 거부, 로컬 dev 서버 연결 실패이며 단일 worker 재검사도 동일(60 PASS/9 FAIL). 최소 node:os.userInfo 호출도 ENOMEM 재현. 외부환경 SKIP14는 검증 완료가 아니다.
- 남음/HOLD: Claude 독립 검토 `FAILED/CLAUDE_PROCESS_FAILED`(본문 없음, 미검토). GitHub main/Issue24/PR 읽기는 네트워크 제한으로 실패. 로컬 A 커밋 시도는 공용 Git 관리폴더의 index.lock 권한 거부로 실패해 A/B SHA 없음; 작업파일과 임시 A/B 패치로 보존. 운영 기존 Offer backfill·Admin release 재발행·배포 없음.
- next_start_here: 권한이 허용된 같은 worktree에서 diff와 A/B 패치를 확인하고 요청된 두 커밋 메시지로 로컬 커밋한다(push 금지). 제한 없는 검사 환경에서 위9건 및 Claude 독립 검토를 완료한다. 미등록 공급사·신차 기준액·협의는 새 사업 규칙 없이 UNKNOWN 유지.

### 2026-10-03 정본 전체 열 계획 / 전체 높이 읽기 / 마음카 제외 — 미커밋 로컬 변경

- 목적/대상: `work/freepass-data/supplier-sheet-canon-v1-20261003`의 `00a159ec9c4681ac7f4a1abf73d012e73aa6ae95` 위에서 요청된 3항목을 구현한다. Academy READY. 기존 규격·실행기·테스트·문서만 확장했다. Git 쓰기, Google/운영 데이터 접속·쓰기, 원본 스냅샷의 저장소 복사 없음.
- 변경: `planTabConsistencyFix`는 전체 열(2행~metadata rowCount) 요청을 만들며 같은 인접 열 요청을 묶는다. 값 쓰기 없음, 전체 높이 audit coverage HOLD 유지. 헤더/폭/고정/조건부 규칙 통일, 종합 validation 예외. `canonCaptureRequest`/`canonValueCaptureRequest`와 CLI는 운영자가 사용할 읽기 params만 생성한다. 실제 요청 실행 없음.
- 공급사 정본: 현재 18곳. 마음카 RP034는 `excludedFromSharedSheet`에 대표 결정(공동 시트 제외·숨김 보관·수수료 규칙 없음)을 고정했다. 기존 검증 관문을 재사용하는 `planExcludeSupplierTab`/`--exclude-supplier`는 종합 A2 수식 1개와 마음카 hidden 1개만 계획한다. 실제 숨김/종합 반영은 미실행이다.
- 검사: check:sheets 77 PASS(공급사 전용 52), 요청 높이 독립·부분 캡처·최소 fields·마음카 전환/대조 제외·원문/링크 보존·RGB 응답 정밀도 회귀 포함. 전체 check는 architecture/standards/data-access/sheets/build 및 Node 검사 통과 후 Vitest 1,159 PASS / 9 FAIL / 14 SKIP. 실패 4파일은 tsx의 `uv_os_get_passwd ENOMEM`(최소 import로 재현), jq 실행 권한 거부 및 tsx 서버 미기동에 따른 localhost 연결 실패다. 제품 코드 실패로 섞거나 전체 PASS로 부르지 않는다. Claude review는 `FAILED/CLAUDE_PROCESS_FAILED`로 독립 검토 UNAVAILABLE. GitHub read-only 조회도 네트워크 권한 차단으로 최신 Issue/PR 확인 불가.
- 요청 수: **가짜 회귀 입력**(공급사 rowCount 1,000, 종합 20,000, 조건부 규칙 없음)은 공급사 각 131 / 종합 75 / 총 2,433, 마음카 제외 계획은 별도 2. 실제 스냅샷 경로가 제공되지 않아 실제 파일의 `--fix-tabs` 탭별 요청 수는 미확인이다. 이전 인계의 부분 스냅샷 수치를 현재 계획 실측으로 대신하지 않는다.
- 남음: 실제 스냅샷 경로 확인 후 원위치에서 읽기만 하여 요청 수 집계, 독립 검토, 별도 운영자의 전체 높이 재조회/적용/readback. 20,000행 축소는 사용행+증가 여유와 spill 용량 확인 후 검토할 운영 제안이며 rowCount 변경 요청은 만들지 않는다.
- next_start_here: [공동 시트 런북 현재 기준](SUPPLIER-INPUT-SHEET-RUNBOOK.md#현재-기준--2026-10-03-양식-고정-이-절이-아래-2026-10-02-기록보다-우선) → diff 검토 → 승인된 로컬 snapshot의 `--fix-tabs` 요청 수(원문 출력 없이) → 향후 운영자가 전체 capture와 값 capture를 좌표로 합쳐 `--check-canon` 검증. Git 반영은 사용자 지정 담당자가 한다.

### 2026-10-03 공통 시트 정본 v1 — 로컬 구현/검사만

- 목적: 공급사 19탭+종합 75칸 값 규격과 반복 가능한 정본 검사. 대상 `work/freepass-data/supplier-sheet-canon-v1-20261003`, baseline `e6ec8368517180d4691442d2f9318df58db2c7db`, academy READY. 기존 실행기 확장, 신규 자산 없음.
- 변경: spec `valueFormats`/`canonVersion`/미정 2칸; 감사/정리/탭 차이/서식 전용 요청 함수 4개, CLI와 `check:supplier-sheet-canon`, 가짜 스냅샷 회귀 검사. 규격·사용법·칸별 관측 숫자는 `SUPPLIER-INPUT-SHEET-RUNBOOK.md` 현재 기준의 공통 시트 정본 v1 절.
- 실측(지정 로컬 snapshot 읽기만): 공급사 관측 셀 불일치 1,778 / 정리 가능 1,588 / 값 HOLD 190. 서식 차이 31,646. 모든 탭 부분 행 캡처, 종합 계산 결과 없음 → 전체 검증 HOLD. 원본 복사·Google/운영 접속·Git 쓰기 없음.
- 검증: 공급사 전용41 / check:sheets66 PASS, diff 검사 PASS. 전체 check는 build까지 통과, Vitest 9 실패/1,159 통과/14 skip(권한/로컬 런타임 환경 오류 상세는 runbook). Claude 검토 실행 FAILED/CLAUDE_PROCESS_FAILED — 독립 검토 미확보, PASS 아님.
- 남음: 미정 탁송비/정비, 원문 확인 필요한 190셀, 전체 범위·계산 결과 재조회 및 독립 검토, 별도 승인된 적용/readback. 커밋은 Claude 담당.
- next_start_here: runbook 공통 시트 정본 v1 → 코드 diff 독립 검토 → 전체 private capture로 `npm.cmd run check:supplier-sheet-canon -- <snapshot>`.


### 2026-10-03 이안카 전체15분 동기화 재개

- 목적/사용자 결정: 모든 ONE API 차량·상태·기간/거리별 요금·사진을15분마다 Data로 상품화하고 ERP/이안카 화이트라벨 및 기존 F01/F86 단일 발행기가 따라간다. 정책은2차이며 삭제·계약 변경은 하지 않는다.
- 대상: Data main `b9ebf26ec43bea5def82523d2a1ab9863fd5103b`, ERP main `f24ab8133073fad0eb3867613495167f120b147d`. 작업은 기존 photo-proxy 작업 트리에서 계속하며 `period-economics-main`/ERP `e-01-engine`의 미커밋15분 초안은 읽고 재사용했으나 원본은 변경하지 않았다. Academy 두 대상 READY, 기존 collector/transaction/sole workflow COMPOSE_OR_EXTEND.
- 변경: 기존 ONE collector `--sync [--apply-sync]`. 전체 목록+rates+모든 상세 사진 조회(목록사진0도 포함), 마지막 목록 ID/차번 재조정, source/photo 관측15분 검사. 기존 phase-one 거래에 사진 배열/관측 ID와 미관측 비공개 HOLD를 함께 반영한다. hidden 재고 사진 메타데이터도 보존하지만 공개 사진 read gate는 유지한다. fresh source 실패는 쓰기0·마지막 정상 상태 유지. 새 writer나 local scheduler는 없다.
- 안전/복구: 기존 typed backup/restore/CAS 재사용. production 실행은 고정 비공개 bucket의 `iancar-one/{runId}/backup.json`을 generation0 생성·byte readback한 뒤에만 transaction한다. 원문 source도 private backup에 포함. 계약락/삭제락·ID/차번 충돌은 HOLD. 미관측 역사 원문/기존 withdrawal은 보존하며 이미 HOLD한 문서는 반복 덮지 않는다.
- 검증: 최종 전체 check1,168 PASS/14 외부환경 SKIP, 전용89 PASS/build PASS. ERP 지도/YAML 구조 검증 PASS(게시 전 placeholder 차단 회귀 추가). 광역 Claude REVIEW_TIMEOUT은 제외하며 좁은 writer 재검토는 B1/B2/B3 해결 ANSWERED/exit0. Collector는 abort/allSettled/429 우선 처리와2worker 제한을 보완했고 독립 최종 ANSWERED/exit0, bounded eventual 모델에 동의했다. Photo freshness는 product builder와 transaction 직전에서 강제한다. 전체 운영 반영/native15분 증거와 분리한다.
- 현재 원천 HOLD: `2026-10-03T02:07:38Z` 실제 공식API HTTP200/private,no-store;115대·syncedAt `2026-10-03T01:43:25.268Z`·stale=true. no-cache GET도 동일하다. 오래된 원천을 현재로 위장하거나 freshness gate를 해제하지 않는다. 이 회차 business write0.
- 후속 원천 회복: source syncedAt `2026-10-03T02:29:46.020Z`, capture completed `02:38:14.957Z` 전수115/2페이지/issues0, AVAILABLE108/UNAVAILABLE5/PREPARING2, observed rates2760, 사진62대/2824장. Private capture `8e7c57c6-e1be-43be-bb5e-1ef918f09094.json`, digest `d37c88a500ecc43ce7850ec8e83804f26ac7dfc91d53798319e50333b2b3bfb8`. DRY_RUN matched109/created6/absenceHeld11/open108/delete0/contractChanges0. 실제 적용이 아니다. 기존 canonical run37090314687이 ingest 진행 중이므로 겹쳐 쓰지 않았다. 다음 apply에는 신선도/동시성을 새로 확인한다.
- ERP workflow 검토 반영: hourly Data 실패가 다른 공급사 게시를 막지 않도록 warning+redacted HOLD receipt; extra 회차 실패는 자기 게시만 차단; shared writer job에 들어가기 전 busy admission으로 시간당 pending 보호; manual 전용 적용 인자/target 분리. API 복구 dispatch도 같은 Data 원천을 재조회한다. 공개 Data 저장소이므로 cross-repo credential 추가 없음. 보완 시트는 기존처럼 관측 참조이며 중앙 원자의 authority가 아니다. 검토의 extra 시트 게시 금지 제안은 사용자15분 소비처 반영 목적/발행시각 규격과 달라 채택하지 않는다.
- 운영 HOLD: 기존 writer `github-inventory-writer`에는 이안카 Secret 단일 읽기/비공개 backup prefix create+read가 없다. 해당 최소 IAM 변경만 사용자에게 async 요청했다. IAM·flag·dispatch·운영 시트 쓰기 미실행. ERP draft Data SHA placeholder는 정확한 검증 commit으로 교체 전 게시하지 않는다.
- next_start_here: 좁은 Claude 검토 및 최종 전체 check → 정확한 Data main SHA/ERP pin+지도 검증 → 최소 IAM 승인 후 허용 범위만 설정·재조회 → fresh source manual cycle 및 ERP/화이트라벨/F01/F86 readback →15분 flag 활성/native 회차 성공·freshness 증거. supplier stale가 지속되면 공급사 API 갱신 상태부터 복구한다.

## 2026-10-02 공급사 수집 공통 규격 / 개별 RAW 어댑터

- 목적: 손오공·이안카·웰릭스의 공통 수집 결과 규격과 공급사별 원천 해석 경계를 코드로 고정하고 기존 PR270에 통합한다.
- 대상: main `71e9f7a`와 PR270 기존 Work를 이어받았다. primary checkout의 dirty 문서 두 개는 보존했다. 최신 사진/ONE 변경과 기존 공급사 관리 기록을 모두 보존하여 main을 병합했다.
- 변경: 기존 `SourceIntakeBatch`/원천 저장소를 재사용. 공급사 등록·transport kind/scope·source binding·freshness·fingerprint/coverage 공통 검사와 안전한 요약. 이안카 두 collector에 공통 관측 보고 연결. 새 손오공 bucket/list/detail와 웰릭스 tab/header/cells RAW 어댑터는 재사용 검색 및 CREATE_NEW_JUSTIFIED/Academy READY 뒤 추가했다.
- 검증: build/architecture 및 전체 check 1,159 PASS/14 외부환경 SKIP, Sheets25 PASS, delivery-owner13 PASS 뒤 혼합 empty-bucket 회귀를 추가했다. 공급사 원문 의미·중복 UID/차번·원천 실패·누락 상세·부분 범위·모든 버킷 시각 회귀를 포함한다. Claude 중복 identity 우려는 adapter.read 반환 전 검사까지 보강했고, 미래 버킷 반례는 각 upstream 시각 검사로 수정했다. 전체 empty는 HOLD. 교차 버킷 제품관측은 보존하되 차량 수로 세지 않는다. 최초 실행기 FAILED 및 광역 REVIEW_TIMEOUT은 PASS가 아니다. Claude 최종 ANSWERED/GO; exact publication revision과 최종 CI는 이 Work PR270에서 확인한다.
- 남음: 새 손오공/웰릭스 native transport·CLI·스케줄은 미연결. injected reader로 실제 공급사 metadata/schema와 full coverage를 검증한 뒤 연결해야 한다. 이안카 enriched terms UNKNOWN coverage는 그대로 HOLD. 운영 pin/인증/원천·DB·시트 쓰기/배포 변경 없음; RAW_READY는 정본·게시·삭제 승인이 아니다.
- next_start_here: `docs/NATIVE-SOURCE-COLLECTOR.md` 공통 계약 → `src/adapters/supplier-source-capture.ts` 읽기 포트 → 승인된 공급사 transport 연결·원천 실조회 검증. 기존 단일 writer를 보존하고 operational cutover는 별도 검증한다.

## 2026-09-30 손오공 차량사진 전달

- 목적: 기존 reference 응답에서도 차량 사진을 직접 열어볼 수 있도록 사진 목록과 상태를 전달한다.
- 대상: `main@f77e581b01c61544bb877fec21e4b0a2ae1607e5` 기반 `work/freepass-data/sonogong-photos-20260930`; 원래 checkout의 dirty 감사 문서 두 개는 보존했다.
- 변경: 기존 reference builder/schema에 optional `vehiclePhotos` 추가. HTTPS 사진 순서·쿼리 의미를 보존하고 URL 인코딩 후 같은 URL만 중복 제거한다. 대표 URL, 보완 링크 개수, URL 존재/링크만/미제공/해석실패 상태와 거부 개수를 구분하며 네트워크 검증 상태는 `NOT_CHECKED`다. 서류 사진과 불투명 폴더 주소는 제외한다. internal-ai는 기존 공유 builder/schema를 통해 같은 필드를 받는다.
- 검증: build와 관련 41 tests PASS. architecture/standards/data-access/sheets/runtime-smoke/shadow/dashboard PASS. 기본 병렬 전체 검사에서 기존 runtime-policy 5초 timeout 1건; 제한을 변경하지 않고 `vitest --maxWorkers=2` 재실행 1,045 PASS / 14 SKIP. 운영 snapshot의 손오공 판매 가능 41대 중 대표사진 36대 HTTP 200/image, 링크만 2대, 미제공 3대. 원본 805장 전부의 접근·차량 동일성 검증은 수행하지 않았다. ERP.com 표본에서 20장 갤러리·확대·다른 사진 전환을 실제 확인했다.
- Claude: 읽기 전용 답변과 exit 0을 확인했다. ANSWERED receipt는 실행기가 출력하지 않아 형식상 검토 PASS로 세지 않는다. 한글 파일명 URL로 전체 route 503을 재현한 뒤 인코딩 수정과 route 회귀검사로 해결했다. 해석실패 count·불투명 폴더 비노출 제안을 반영했다. 필드형태/투영누락 우려는 같은 운영 snapshot dry-run의 손오공 41대·사진 805장·거부 0·전체 schema PASS로 확인했다. canonical media HOLD는 유지한다.
- 남음: 운영 배포·카톡 consumer adoption, 링크만/미제공 차량의 원본 보완, 독립 검토 형식 receipt. 기존 ERP 화면은 직접 이미지가 표시되므로 프록시 allowlist 변경은 이번 범위에서 하지 않았다.
- next_start_here: 해당 PR의 최신 검토와 CI를 확인하고, 운영 반영 승인 후 reference 배포와 Kakao 소비자 schema/readback을 진행한다. 사진 URL 제공을 전체 사진 검증 완료로 표시하지 않는다.

### 2026-10-01 이안카 전량 ONE API 수집 성공 — 표시 범위 선택 전

- 목적/대상: 사용자의 ERP·F01·F86 실제 최신화 요청, Data main `56c3e848338814d708ad24f49ef484b9ee5af361`에서 기존 ONE adapter 확장(COMPOSE_OR_EXTEND). Academy READY 확인. 운영 쓰기·삭제·workflow 변경은 하지 않았다.
- 원천 검증: source `2026-10-01T04:24:36.800Z`(서울13:24), 111대/2페이지, 상세·availability·차량별 rates 전량 및 종료 목록 대사 성공, issues0/stale=false. 2,664개 관측 요금(24조합×111대). source digest `c5f82558cd85be824df6329c0a4a0ac9eefd66d57668ee2cfd8377ea85e5a675`. private evidence `.codex/private/freepass-data-iancar-one-captures/e62ca53c-1237-4ed0-811e-3f4838df502d.json` 보존/readback. 이 관측이 모든 미제공 요금의 부재를 확정하지는 않는다.
- 식별 대사: 현재 RP031301문서와 exact plate match89/신규22/원천 미관측212; 다른 공급사 차번호 충돌0. 현재301문서 모두 비노출. 원천 상태 AVAILABLE103/RESERVED1/PREPARING2/UNAVAILABLE5. 사진 참조 보유57대이며 사진 전체 가져오기/게시 완료가 아니다.
- 실제 표시 차이: 1·3·5개월은 월2,000/3,000/4,000km; 12·24·36·48·60개월은 연20,000/30,000/40,000km. 111대 전부 장기 기간별 보증금이 달라 단일 장기보증으로 축약하면 안 된다. 사용처 전체 형식 확장(추천)과 기존 형식에 안전히 담기는 장기 조건만 우선 적용 사이를 사용자에게 질문했다. 선택 전 6개월 요금을 만들거나 월 약정거리를 연으로 둔갑시키지 않는다.
- 수집 개선: 순차3worker는 최신화 경계에 걸렸다. 독립3GET 병렬×3worker(최대9) 읽기 시도에서 전량 성공. 독립 Claude ANSWERED/exit0는 병렬 검증 유지에 동의했으나 burst 위험을 지적했다. 최종 코드는2worker(최대6), endpoint/worker allSettled 및 실패 후 새 차량 배정 중단으로 보수화했다. 성공한 live 회차는 최대9 버전이며 최종6 버전의 live 전량 성공으로 확대하지 않는다.
- 검증/남음: 전용31 PASS/build PASS/diff 검사 통과. 전체 테스트1104PASS/14SKIP은 마지막429회귀 추가 전 결과다. 최종 코드 독립 재검토 ANSWERED/exit0는 drain에 동의하고 worker 간429가503에 가려지는 오류를 지적했다. 외부 worker에도429 우선 판정과 Retry-After7초 보존 회귀를 추가했다(수정 후 독립 재검토 미실행). 형식 선택 후 기존 mapper/publisher를 확장하고 dry-run 변경 건수·원본 백업·사용자 직전 실행 승인·ERP/F01/F86 readback까지 수행해야 한다. source 수집 성공은 소비처 반영 완료가 아니다.
- 소비처 현재 원문: 커넥터 metadata/cells 새 조회로 F01 sheetId668539469/F86 sheetId2029374993, 양쪽 `10.01 11:17 상품리스트 211대`의 A1:BQ1 69열 동일 확인. 기존 열은1/6/12/24/36/48/60개월 및 단일 단기/장기보증이며 새3/5개월·월/연 거리별 보증금을 모두 표현할 수 없다. 이번 셀 수정0이며 기존 서식/구조 보존.
- next_start_here: 위 private evidence로 관측 요금/기간별 조건을 분석하되 실제 적용 전 새 fresh window에서 다시 수집한다. 예약→계약중/선점, 원문 RESERVED와 실제 계약 생성 없음 유지. 기존 RP031 old-Sheet ingest exclusion은 계속 유지하며 snapshot withdrawal guard는 검증된 새 API publication 증거로만 교체한다.

## 2026-10-01 이안카 온라인·로컬 구현 동기화

- 최신 사용자 결정/연결: 제공한 기존 키 그대로 사용 승인. `freepasserp5/freepass-data-iancar-one-api` version 1 enabled 등록 및 공식 API 실제 클라이언트 조회 exit 0 확인. 전체 108 / AVAILABLE 101 / UNAVAILABLE 4 / PREPARING 2 / RESERVED 1, 상세/재고/요금/사진 샘플 성공. 상세 증거와 다음 미완료 경계는 [ONE API 실제 연결 확인](IANCAR-ONE-API.md)에서 확인한다. 아래 키 미주입·재발급 경계는 이 결정 이전 이력이며 현재 blocker는 Canonical mapping/writer/consumer 검증이다.

- 목적: 온라인 main의 공식 ONE API 구현(PR #269)을 기존 로컬 Work에 통합한다. 다음 원천 수집 시작점은 `docs/IANCAR-ONE-API.md`와 `npm run source:iancar:one`이며 아래 로그인 transport 기록은 과거 준비 이력이다. `/api/inventory` 로그인 수집은 ONE API와 상시 병행하지 않는다. ONE API가 막힐 때만 대체 경로로 쓴다(2026-10-04 사용자 결정, [대체 순서](IANCAR-SOURCE-CAPTURE.md), 연결은 별도 승인).
- 키 위치 확인: 사용자가 온라인 채팅 `기타 접속 여부 확인`에 제공한 키를 확인했다. 키 값은 파일/Git/로그에 복제하지 않았다. 현재 Data GitHub secret, ERP bridge secret 이름, `freepasserp5` Secret Manager metadata, 로컬 process/user/machine 환경변수에는 공식 ONE 키 binding이 확인되지 않았다. 채팅 노출 키는 재발급 후 서버 비밀 저장소 주입이 필요하다.
- 남음: 새 키의 안전한 runtime binding, 실제 목록/상세/재고/요금/사진 read-only 검증, reviewed Canonical mapping, ERP/운영시트 readback. 코드 동기화는 운영 전환이 아니다.
- 검증: `origin/main@e6db81c67368cb4353c07f64aa0560d6ac0b857a`의 ONE adapter/job은 로컬과 diff 0. ONE API 10 + direct source 10 + capture/availability 35 = 관련 테스트 55 PASS, build/architecture/data-access-boundary/diff-check PASS. 실제 collector는 키 미주입 `EANCAR_ONE_API_KEY_REQUIRED`로 중단됨을 확인했으며 외부 API/운영 데이터를 조회하거나 수정하지 않았다. 기존 노출 키 재사용 여부 또는 재발급 키 binding이 다음 승인/입력 경계다.

## 2026-09-30 운영 시트 반영 승인 — ERP 로그인 접근 HOLD

- 사용자 직접 승인: `운영시트도 바꿔 얼른`. 이안카 범위 반영 승인은 받았으며 같은 수정 승인을 다시 요청하지 않는다. Academy operations READY, 대상 `430b43c`.
- (당시 기록 — 2026-10-04부터 이 시트는 이안카 출처 아님) 원본 재조회: `이안카_프리패스`의 `이안카` 60행 / `이안카 재렌트` 59행, 두 탭 metadata/CellData 전체 기존 범위 확인. 수식/chip/dataValidation 0. 실제 status는 배차가능 118 / 상품화 진행중 1. F01 상품리스트 433, F86 이안카 223은 현재 출력이며 원천 정합성 PASS가 아님.
- 실제 blocker: supplier `/api/inventory` HTTP 403. 기존 연결의 credential은 ERP bridge GitHub secret에만 있으며 이 PC의 process/user/machine env 및 연결 worktree의 정해진 계정 파일에서 찾지 못함. Chrome 신규 supplier 페이지는 로그인 세션 없음. 비밀번호 추출/공개 로그/공개 artifact 우회 금지.
- 아직 수행하지 않음: 운영 Sheet/Firestore 쓰기, 원본 백업 생성, publisher 재발행. 원본 ERP를 못 읽은 상태에서 새 값이나 출고불가를 추정하지 않았다. 기존 collector의 partial-inventory absence→출고불가 및 clear/rewrite 경로를 그대로 실행하지 않는다.
- next_start_here: 사용자에게 Chrome supplier 로그인 화면 인계. 로그인 후 인증된 현재 원본을 확보하고 필드·기간·약정거리·관측 범위를 고정 → source/Sheet/중앙 신규·변경 대사 → private backup → 해당 수정 범위만 patch → 중앙/시트/ERP 실제 readback. 쓰기 전에 각 대상 원본을 새로 읽는다. source hostname 이동은 관측 사실이며 credential을 새 host로 전송하기 전 actual endpoint/권한을 검증한다.

## 2026-09-30 이안카 공급사 ERP 직접 수집 — 운영 전환 미완료

- 목적: 사용자의 ERP 원천 변경 지시를 실행 경로에 반영. Sheet를 재고 원천으로 읽거나 신규 차량을 기존 등록 목록으로 제외하지 않는다.
- 대상 revision: `origin/main@f77e581b01c61544bb877fec21e4b0a2ae1607e5`; 기존 isolated worktree 재사용, Work `work/freepass-data/iancar-erp-source-20260930`. 기존 ERP authority Work/PR #233은 main 병합됨과 unique-ahead 0 확인; 현재 transport 목적의 open PR 없음. 원래 checkout의 사용자 변경 보존. Academy READY, COMPOSE_OR_EXTEND.
- 변경: 기존 Iancar capture adapter에 인증 ERP transport/엄격 parser/RAW batch 추가. 기존 source job에 `--iancar-erp --dry-run`과 승인된 RAW intake 경로 연결. 기존 DataAccessGateway/SourceIngestionStore 유지. 모든 관측 차량과 원본 응답 보존, 기존 차량 필터 없음.
- 안전 경계: inventory 응답은 available/reserved 부분집합이며 fleet 전체가 아님. PARTIAL coverage로 absence/retire 금지. 누락 요금 UNKNOWN/HOLD, Sheet fallback 없음. stale/미래/1시간 초과는 INCOMPLETE. credential/응답 body 노출 및 redirect 금지.
- 검증: build/architecture/data-access-boundary/sheets/read-runtime-smoke/shadow/dashboard PASS. 최종 전체 Vitest 1,055 PASS/14 SKIP, Iancar 20 PASS(기존 store intake/replay, 실제 job gate, 지연 재생 포함). standards 실행은 PASS이나 역량 상태는 기존 PARTIAL. Claude 첫 검토 REVIEW_TIMEOUT(PASS 아님); 좁힌 검토 ANSWERED에서 credential 격리/부분 범위/요금 UNKNOWN에 동의, wall-clock completeness 재판정 반례 1건 발견. capturedAt 고정·판정 일치 검사·지연 재생 회귀검사로 수정하고 재검토 요청. 실제 ERP 인증·수집·운영 저장 검증으로 확대하지 않는다.
- 남음/HOLD: 운영 bridge의 Sheet 원천/pin은 아직 변경되지 않음. supplier credential은 ERP bridge GitHub secret에만 확인됨; 로컬/중앙 Secret Manager에는 없음. LIVE_READ/PERSISTENCE/CANONICAL_MAPPING/DEPLOYMENT/CUTOVER 미검증. 코드 준비를 운영 변경 완료로 보고하지 않는다.
- next_start_here: [Iancar capture의 Direct ERP intake](IANCAR-SOURCE-CAPTURE.md) → 안전한 credential binding 및 실제 ERP dry-run → 원문/현재 중앙 등록과 신규·변경 후보 대사 → exact reviewed writer/publication 범위 승인 → 소비처별 readback. ERP API만으로 기존 fleet 차를 출고불가/삭제하지 않는다.
- Claude 최종 좁은 재검토: 본문·exit 0·ANSWERED, 기존 completeness blocker 해결 및 잔여 blocker 없음. capturedAt/판정을 함께 위조하는 악의적 caller까지 helper가 인증하지 않는다는 비차단 의견은 기록한다. helper를 공개 untrusted 입력 API로 사용하지 않으며 기존 인증 job/append-only RAW 경계를 유지한다. wall clock을 재도입하는 제안은 불변 재생을 깨므로 반영하지 않는다. 운영 승인·계정 인증·원천 최신성의 증거로 확대하지 않는다.
## 2026-09-30 이안카 원본 ERP 직접 수집 우선 도입

- 사용자 지시: ERP4 수집기를 FreePass Data의 장기 수집 정본으로 재사용하지 않는다. Data가 공급사 원본을 직접 읽는 단일 소유 구조로 바꾼다. 영업자 원천↔ERP5↔F01/F86↔화면 불일치를 정상 PASS로 보고하지 않는다.
- 변경: 기존 Data SourceIntakeBatch/RAW/SourceHead만 재사용하는 이안카 원본 ERP 직접 API 수집 adapter, 신선도·범위·차번·예약 검사, ERP5와 차량번호 양방향/상태 대사 선택 명령 및 합성 회귀검사를 한 작업선에 추가. 요금 API 미확인으로 가격·Canonical·발행은 HOLD.
- 상태: PREPARED 코드이며 실제 공급사 자격증명/운영 실행·배포·컷오버는 아직 검증되지 않았다. 기존 ERP4 고정 엔진은 여전히 과도기 의존성으로 남아 있어 운영 단일화 완료가 아니다. 신규 중복 운영 writer를 켜지 않는다.
- next_start_here: [원본 직접 수집 및 영업자 정합 종료 기준](NATIVE-SOURCE-COLLECTOR.md) → 이안카 원천 실제 읽기/ERP5 비교 → 다른 활성 공급사 직접 adapter → 단일 실행기 전환·권한 분리·전 소비처 readback.

## 2026-09-30 Data 수집·배달 실행 소유권 구현

- 목적: 연결 지도의 실제 실행을 Data가 맡게 하는 검증 가능한 이관 경로. 운영/IAM/시트 고위험이며 이번 packet은 준비 코드다.
- 대상: `work/freepass-data/delivery-owner-20260930`, base `f77e581`. 기존 checkout의 문서 두 건은 보존한 별도 worktree. Academy READY / COMPOSE_OR_EXTEND.
- 변경: frozen engine adapter, 기본 shadow workflow, 매 단계 owner/old IAM/키/drain 확인, private before backup readback, 단일 snapshot SHA 고정, 실패 시 downstream 중단과 redacted attempt receipt. 신규차 import/자동 retire/CANONICAL ACTIVE는 범위 밖 HOLD.
- 검증: 신규 Node 회귀검사와 전체 architecture/standards/data-access/sheets/build/runtime/shadow/dashboard 검사. 기본 전체 Vitest의 기존 runtime-policy 5초 timeout은 `--maxWorkers=2` 전체 재실행으로 1,043 PASS / 14 SKIP. 상세 CI/commit은 PR 참조.
- Claude: 광역 호출 REVIEW_TIMEOUT 후 좁힌 설계 자문/준비 검토와 두 실제 파일 독립 검토 ANSWERED/exit 0. destructive retire·백업·credential drain·rollback 지적 반영. cross-repository Actions token을 별도 최소 권한 secret으로 분리하고 failureCode/exitCode와 durable pre-effect checkpoint/readback을 보강했다. pinned parity script의 shadow `--write-receipt`는 실제 Firestore write임을 확인해 제거했다. Main-only shadow와 ADC는 의도된 보안/실행 경계로 유지한다. 운영 검증 완료를 뜻하지 않는다.
- 남음: 전용 WIF/SA/환경/시크릿, private bucket, token-mint 음성테스트, shadow·supplier field coverage, 전체 workbook backup, rollback drill, consumer별 실제 readback, 운영 recovery watchdog 이관. owner 변수는 미설정이며 기존 ERP4 writer는 그대로 유지했다.
- next_start_here: [이관 실행 절차](DATA-DELIVERY-OWNER-ROLLOUT.md)의 admission/activation과 recovery 게이트. 코드 준비를 운영 최신화 이관 완료로 표현하지 않는다.
- 2026-09-30 사용자 main 병합 지시 / 독립 GPT: exact `8f541064`의 runner·workflow·tests·rollout·governance diff와 회귀 11/11을 검토해 owner 미설정 PREPARED 병합을 막는 재현 가능한 치명 오류 없음으로 판단했다. SA 직접 IAM 조회는 project-level/custom token 권한·다른 credential의 완전 fence 증거가 아니므로 운영 전 음성테스트와 권한 전수 확인은 HOLD다. Shadow는 DB→projection 자기대사이며 공급사 전체/신규 재고/정책 본문/소비처 사용 증거로 확대하지 않는다. PR #261 CI exact-head 통과 후 main 병합하고, 운영 변수·IAM·ERP4 기존 실행은 변경하지 않는다. 사진 PR #260은 별도 필수 검토 HOLD를 유지한다.

## 2026-09-30 내부 AI API와 무보증 오인 전수감사

- 목적: 내부 AI 전용 read API 분리, 손오공/픽업 무보증 금지, 애매한 보증금 `미입력`/`확인중` 표시. 데이터·권한 고위험: 운영 쓰기/배포 없이 read-only + 준비 변경.
- 대상 revision: `origin/main@db788eb654c30f2f0970263f4904fa9a837dc504`, branch `work/freepass-data/internal-ai-deposit-audit-20260930`. 원래 checkout의 사용자 문서 변경은 보존했다.
- 재사용: 기존 consumer gateway, Kakao typed projector/commission schema, 고정 Firebase reader, private capture/inspect job을 확장(COMPOSE_OR_EXTEND). 신규 evidence helper/analysis/schema는 기존 자산에 없던 waiver 판정·비공개 전수진단·별도 내부 identity 계약을 보완하며 원천 reader/writer나 두 번째 정본을 만들지 않는다. Academy READY 확인.
- 원본: 2026-09-30T01:54:45.805120Z read-only transaction 캡처 products 1,717 / policy 82 / partner 64, independent COUNT FULL. digest `390b58b5a10de3a9ffb2d62d38d8b4b3abf2f0b82cf0fdb213066b1037fd6354`. F01/F86 현행 visible 탭 23개를 정확한 metadata/range로 읽음(운영 수정 없음).
- 관측: Son 47/Pickup 162 현행 Sheet에는 `무보증` 문자열 없음. RP012 ogong 38 + pickup 162는 유료기간 원천 deposit=0 + 보증금 규칙. 별도로 오플 35도 규칙 + 0. 전 유료기간 raw=0인데 waiver evidence가 없는 후보 842(노출 239); 후보에는 금액 미해석/조건 미확정이 포함되므로 모두 확정 오류로 쓰지 않는다. RP012 usedrent 원문 양수는 보존.
- 변경: 내부 `internal-ai-<project>` + 명시 capability `internal-ai-reference`만 허용. 토큰 공유/외부 권한/다른 capability는 거부. 별도 route/schema/reader와 감사. Canonical mapper v4는 숫자 0을 waiver 증거로 승격하지 않음. Reference API는 typed depositState + depositStatusLabel 제공. 기존 inspect job에 private deposit-audit/readback 추가.
- 검증: 초기 Claude 광역 검토 REVIEW_TIMEOUT(PASS 아님); 좁힌 독립 검토 ANSWERED. gateway 권한 격리에 합의, 양수+규칙 덮어쓰기·잘못된 waiver 값·identity 누락·sibling 검증 불일치는 수정/회귀검사 반영. 표시 라벨과 supplier-wide ban은 검토 중 이미 반영된 최신 변경으로 재검증한다. 최종 테스트/검토 영수증은 이어지는 기록과 PR에서 확인.
- 남음/HOLD: 신규 내부 키 발급·운영 grant/배포 없음. ERP `lib/domain/product.ts:noDeposit`의 all-zero heuristic 및 상세/기간 facet/공유/시트 publisher는 아직 이 계약으로 전환되지 않음. F01/F86 직접 쓰기·예약 pin 변경 없음. 원문 금액 누락/모순의 확정은 공급사 근거 필요. private audit의 price 누락/관련 decode failure는 별도 확인.
- next_start_here: [READ-RUNTIME](READ-RUNTIME.md)의 내부 AI/보증금 절 → [캡처 실행](ERP5-SOURCE-CAPTURE.md)의 보증금 전수감사 → 같은 digest private audit. consumer별 단위·비해당 기간을 확인해 표시 adapter 연결 후 정확한 승인 범위로 배포/발행하고 각 consumer readback을 기록한다. Sheet 빈칸 전체 치환 금지(비해당 기간도 있음).
- 최종 로컬 검증: architecture/standards/data-access/sheets/build/runtime-smoke/shadow/dashboard PASS; Vitest `--maxWorkers=2` 1,043 PASS / 14 SKIP(외부/emulator). 관련 검사 217 PASS. Claude ANSWERED 최종 좁은 검토에서 앞선 blocking 5건 해소 확인; 잔여 반례인 부정 waiver flag/대여료 없는 sibling/마스킹 assertion도 추가 가드·회귀검사로 보강. 운영 승인으로 확대하지 않음.
- 같은 캡처 reference dry-run: 682개 상품 / 기간별 보증금 있음 3,792 · 무보증 27 · 미입력 58 · 확인중 53. 손오공/픽업 ZERO 0. 원문 유료기간 10,557의 감사는 KNOWN 2,264 / ZERO 174 / UNKNOWN 8,119; 선택된 reference는 확인된 계산식을 해석하므로 이 두 모수를 혼동하지 않음. 보증금 관련 필드 decode 실패 0 / price 자체 누락 57. 원문 감사 결과는 동일 run의 UUID별 `deposit-audit-*.json`에 배타 보존·재읽기됨.

## 2026-09-30 프리패스 수수료와 연동 상대별 선택 규칙

- 목적: 사용자 직접 결정 `프리패스 수수료 = 지급수수료`를 실행 규칙과 계약에 고정한다.
- 대상 revision: `origin/main@a49dab2606f1273f5d8ad54c6c012fc8f9ca8549`에서 이어받은 `work/freepass-data/commission-audience-20260930`.
- 변경: 기존 `OfferTermEconomics`를 재사용(`COMPOSE_OR_EXTEND`)해 영업채널 기본 `channelPayoutFee`, 공급사용 `supplierBillingFee`를 선택하는 helper를 추가했다. 반환값에 상대편 수수료·마진·원천 참조가 없다. 기존 내부 Kakao API 계약은 유지한다.
- 검증: architecture/standards/data-access/sheets/build/runtime-smoke/shadow/dashboard PASS. 기본 병렬 Vitest는 기존 runtime-policy 5초 timeout 1건; 제한 변경 없이 `npx vitest run --maxWorkers=2` 전체 1,014 PASS/14 SKIP(외부·emulator 검사). 수수료 회귀검사 3건 PASS. 최종 commit·CI·Claude 검토는 PR 영수증에서 확인한다.
- Claude: 본문·exit 0·ANSWERED 확인, PREPARED 범위 병합 차단 없음. 기본 audience 중복정의와 문서 제목 계층 지적은 반영했다. 기존 field 이름은 이미 Canonical 계약이므로 유지하며, helper는 I/O 없는 도메인 선택 규칙으로 유지한다. 운영 API의 서버 grant·상대 ID scope 연결 전 외부 공개 금지에 합의했다.
- 남음: helper는 PREPARED이며 운영 API/전용키 scope 연결은 미구현이다. 신규 공급사·채널 등록이나 배포를 수행하지 않는다.
- next_start_here: `docs/READ-RUNTIME.md`의 수수료 연동 기준 → `src/domain/catalog.ts`의 `projectCounterpartyCommission`. 신규 외부 API는 서버 등록 audience와 상대 ID scope를 함께 강제한 뒤 연결한다.

## 2026-09-30 정책 의미 사전·읽기 진단 / main 통합

- 목적: 상품·정책의 값/단위/기준액/주기/자격/예외를 이해하고, 읽기 실패와 의미 손실을 드러내며 사용자 지시에 따라 main에 합친다.
- 대상 revision: 공개 main `7fdfc4e` 기반. 이전 로컬 감사 작업은 비공개 증거와 로컬 보존 ref에 유지한다. 공개 이력에는 원천 위치·공급사별 세부 조건·상품 식별자를 포함하지 않는다.
- 변경: 기존 commercial 문서에 72개 항목 의미 사전과 전달/갱신 경계 기록. 기존 capture reader에는 count-only 정책 진단과 합성 회귀검사 추가. 반환 사실·decoder·운영값·writer·schedule은 변경하지 않는다.
- 관측: 나이별 조건이 공개 API에서 빠지는 경우, 기본값 보충, 원천 문자열 연령의 numeric reader 미해석, 변동 수집의 신규차 제외, DB 내부 정책 참조 정리와 원천 본문 동기화의 차이를 확인했다. 자세한 증거는 제한된 로컬 감사 자료에서만 재조회한다.
- 검증: 같은 ERP capture에 대해 진단 추가 외 기존 결과 동일. 기본 병렬 전체 검사에서 기존 runtime-policy 테스트가 5초 timeout 2회였고, 제한을 변경하지 않고 `npx vitest run --maxWorkers=2`로 전체 1,011 PASS/14 SKIP. 해당 runtime 검사도 약1.9초에 통과. architecture/standards/data-access/sheets/build/runtime-smoke/shadow/dashboard 단계 PASS. 표준 역량 PARTIAL 및 skip된 외부/emulator 검사는 계속 미완료다.
- 남음: 원천 충돌과 정책 효력·단위 해석, 나이별 공개 계약, 신규 재고/정책 본문 갱신, 전 소비처·실제 계약 readback. main 병합은 운영 정책값 수정이나 배포 완료가 아니다.
- next_start_here: 아래 문서의 추가 감사 경계에서 소비처 연령별 조건과 source freshness를 각각 좁혀 검증한다. 기존 dirty checkout을 보존하고 실제 운영 변경은 해당 승인·원천 증거 경계를 따른다.

## 2026-09-30 Estimate writer permanent synthetic canary

- 목적: 전용 Estimate writer를 ON으로 전환할 때 Quote v2와 Share Envelope의 실제 저장·멱등 재시도·재조회를 한 배포 영수증에서 증명한다.
- 대상 revision: `origin/main@5e1be5f3244be6472ce3693fef100c960c227be6`, branch `work/freepass-data/estimate-writer-canary`.
- 변경: ON 배포에 실행별 고유 synthetic canary를 추가했다. 두 불변 자산 모두 `CREATED → EXISTING`, 동일 `persistedAt`, 동일 snapshot hash readback을 만족해야 배포가 통과한다. 토큰과 전체 payload는 출력하지 않는다.
- 재사용 판정: 기존 Estimate cutover probe는 ACTIVE master에 의존해 writer 저장 경계를 독립 검증할 수 없다. Canonical artifact 계약·digest는 재사용하고 writer-only probe만 `CREATE_NEW_JUSTIFIED`로 추가했다.
- 검증: 전용 테스트, 전체 check, Claude 독립 검토, PR CI 후 main 병합 및 운영 `write_mode=on` 실행 영수증을 확인한다.
- 남음: ACTIVE Estimate master release 부재와 실제 agent/admin Firebase 인증은 별도 HOLD이며, synthetic persistence PASS로 소비자 전체 cutover를 선언하지 않는다.
- next_start_here: main exact revision의 ON workflow에서 영구 synthetic 증거를 생성하고 Quote/Envelope ID·hash·persistedAt을 재확인한다.

### 2026-09-30 first ON run readback

- 운영 run `36591019208`은 첫 Quote transaction에서 `503 QUOTE_REPOSITORY_WRITE_FAILED`로 실패했고 자동 OFF 복귀가 PASS했다. 현재 Ready revision은 `freepass-data-estimate-writer-00005-hfd`, write mode `off`, traffic 100%다.
- 원인: custom role에 entity get/list/create/update만 있고 Firestore `beginTransaction` 필수 권한 `datastore.databases.get`이 없었다.
- 보정: 삭제·metadata·범용 Datastore User 권한 없이 `datastore.databases.get` 한 개만 추가하고 exact permission 검사를 5개로 고정한다.
- next_start_here: 보정 PR을 main에 병합하고 custom role readback이 정확히 5개인지 확인한 뒤 ON workflow를 재실행한다.

### 2026-09-30 ON activation complete

- 목적: 전용 writer의 실제 transaction 저장·멱등 재시도·불변 readback을 main exact revision에서 증명한다.
- 대상 revision: `main@fb75539356144dabe377d1170faedd22f8fd0346`, workflow run `36592266901`.
- 변경: custom role은 `datastore.databases.get`과 entity create/get/list/update 정확히 5개이며 보유자는 전용 runtime SA 1개다. 삭제 권한은 없다.
- 검증: run PASS. Quote `q_128d815c9c6657710776eaf7` / hash `128d815c9c6657710776eaf713b3665c50687fe841776beaa603158bd4f220f6` / persistedAt `2026-09-29T15:44:10.442Z`; Envelope `se_c0652432f3fc963ace9489d6` / hash `c0652432f3fc963ace9489d6710a2bdfbf70894646a9a8799254ad36b06043d2` / persistedAt `2026-09-29T15:44:11.644Z`. 두 자산 모두 CREATED→EXISTING 동일 persistedAt과 exact hash readback을 통과했다.
- 운영 readback: `freepass-data-estimate-writer-00006-76q`, image digest `sha256:6986cbd096540fd24229397843cbb234288a16fa8ecd0a18e6c2b87cbfff1b50`, write mode `on`, traffic 100%, secret version 3.
- 남음: ACTIVE Estimate master release 부재와 실제 agent/admin Firebase 인증은 계속 HOLD다. 이 writer persistence PASS를 전체 Estimate 소비자 cutover 완료로 확대하지 않는다.
- next_start_here: Estimate 쪽 실제 인증 사용자가 생기면 role/UID allowlist를 보존한 채 사용자 흐름 write readback을 별도 수행한다. master는 ACTIVE projection을 만들기 전까지 503 HOLD를 유지한다.

## 2026-09-29 Estimate dedicated writer runtime activation

- 목적: read runtime 권한을 넓히지 않고 Estimate Quote/Share Envelope 불변 저장을 전용 private Cloud Run 경계로 운영한다.
- 대상 revision: FreePass Data `303cfec88f8de29f9a4c18896f7f0f71e377585b`; FreePass Estimate `cbbfb8218b9d8e2b4ceb78cce7f0be8eba5561a5`.
- 변경: 전용 writer 수동 배포 workflow와 runbook을 추가했다. runtime SA·consumer secret·Vercel caller를 read runtime과 분리하며 secret은 숫자 version으로 고정한다. 최초 배포는 write OFF, 활성화는 authenticated canary 직전에만 ON이다.
- 검증: workflow 정적 검사, 전체 test/build, Claude 독립 검토, PR CI를 완료한 뒤 운영 bootstrap을 실행한다.
- 남음: GCP 최소권한 IAM/secret/WIF bootstrap, Estimate Vercel env/deploy, 영구 synthetic canary의 CREATED→EXISTING/readback 증거.
- next_start_here: 두 저장소 PR을 main에 병합하고 전용 서비스를 write OFF로 배포한 뒤, 인증 readback과 Estimate write allowlist를 확인하고 ON canary를 실행한다.

## 2026-09-29 Estimate immutable artifact persistence proof

- 목적: FreePass Estimate가 발행한 Quote v2와 Share Envelope를 FreePass Data가 계산·업무 의미를 가지지 않고 불변 저장하는 경계를 Issue #55 완료 조건에 맞게 감사한다.
- 대상: `origin/main@7bc4810c63988920f31467997319bb55975c76ed`, branch `work/freepass-data/estimate-artifact-proof`; 소비자 대조는 FreePass Estimate `main@df6b970564042715cdc84864ed828069884e49ec`.
- 변경: write receipt에 최초 서버 저장 시각 `persistedAt`을 추가하고 재시도에도 같은 시각을 반환한다. Quote 식별성은 생성 시각이 아닌 contract/id/version/snapshot/revision 증거로 판정해 같은 내용의 재발행을 멱등 처리한다. Estimate와 동일한 locale-independent code-point canonical JSON digest를 사용한다.
- 불변성: Share Envelope v1은 content-derived `se_<snapshotHash 24자>` ID와 version 1만 허용하고, 최대 100개 Quote 참조로 제한한다. 수정 계보 계약 없이 기존 공유 링크의 내용을 바꾸는 version 2 저장은 fail-closed다.
- 신규 계약: 기존 Estimate master/read 스키마와 Admin/Sheet receipt는 Quote·Envelope 영수증의 식별성·저장 시각·FOUND/NOT_FOUND 합성을 표현하지 못해 write/read receipt JSON Schema 4개를 `CREATE_NEW_JUSTIFIED`로 추가했다. Gateway는 반환값을 Ajv로 검증하고 부정확한 영수증을 503으로 차단한다.
- 검증: 전용 gateway 10 PASS, JSON Schema 29개 strict compile 및 표준 검사 15 PASS, TypeScript build PASS. 실제 Firestore Emulator에서 생성 시각이 다른 동시 멱등 재시도는 `CREATED + EXISTING`과 동일 `persistedAt`으로 수렴했고, 서로 다른 두 next revision은 단 하나만 저장됨을 2 PASS로 재현했다.
- Claude: 1차 독립 검토는 저장 시각, emulator/concurrency, `createdAt` 재발행 충돌, Envelope 가변 계보, locale digest, 참조 상한, 스키마 누락을 찾아 `HOLD`로 판정했고 변경에 반영했다. 2차에서 찾은 `Date.parse`/RFC3339 비대칭과 identity 화이트리스트 위험도 추가 보정했고, 최종 재검토는 치명·중대 잔여 0건 `PASS`다.
- 남음: 현재 운영 read runtime IAM은 영업 데이터 update를 허용하지 않으므로 `FREEPASS_DATA_ESTIMATE_ARTIFACT_WRITE=on`, writer IAM, 배포, 실제 소비자 round-trip은 별도 직전 승인 전까지 HOLD다. GitHub Actions의 emulator 자동 기동도 별도 automation 승인 없이 추가하지 않았다.
- next_start_here: 전체 `npm run check`와 Claude 최종 diff 재검토를 통과시킨 뒤 PR/CI/main 병합. 그다음은 Estimate 운영 writer runtime·IAM·round-trip 활성화 패킷을 별도 승인 경계에서 진행한다.

## 2026-09-29 Admin workflow execution / semantic ownership boundary

- 목적: FreePass Data가 Admin의 Firebase 접근·감사·트랜잭션 실행 경계라는 사실과 각 업무 사실의 semantic owner를 분리한다.
- 대상: `origin/main@e6cb0309c02863ebba5483be3e03f213b24ccddd`, branch `work/freepass-data/admin-workflow-ownership-boundary`.
- 정본 교정: `FREEPASS_DATA_SETTLEMENT`은 2026-09-28 결정과 운영 readback이 있는 최신 정산 사실 권위이므로 유지한다. Application/Contract/e-sign 업무 의미는 계속 FreePass Admin이 소유한다.
- 변경: 모든 Admin workflow resource에 semantic owner와 write-through 정책을 전수 등록했다. Catalog 원천(`products`, `policies`, `vehicleMaster`, `partners`)은 compatibility read만 허용하고 이 범용 gateway의 쓰기는 거부한다. 신규 commit은 v2 영수증에서 `FREEPASS_DATA_ACCESS_GATEWAY / EXECUTION_GATEWAY`와 관여한 semantic owner들을 분리해 기록하며 기존 v1 영수증 재시도 호환은 보존한다.
- 신규 계약: 기존 Admin Catalog read schema와 Sheet delivery receipt는 명령 실행·업무 소유권 영수증을 표현하지 못해 `contracts/admin-workflow-receipt-v2.schema.json`을 `CREATE_NEW_JUSTIFIED`로 추가했다.
- 검증: 전체 `npm run check` PASS(Vitest 993 PASS / 12 SKIP), 표준 schema 25개 compile, Admin workflow/data-domain 전용 12 PASS. Claude 설계 검토의 원자성·v1 digest·정본 충돌 지적을 반영했고 최종 및 감사 보강 재검토 PASS다. FreePass Admin `origin/main@dcfb1dd` 소비자는 commit 응답을 opaque record로 받아 v1 schema/authority 문자열을 고정 검증하지 않는다.
- 남음: 서로 다른 owner가 참여하는 원자적 Admin command는 부분상태를 만들지 않도록 허용한다. command별 허용 owner 조합은 실제 업무 command inventory를 먼저 고정한 뒤 좁힌다. 운영 write 활성화·배포는 별도 승인 사항이다.
- next_start_here: 전체 검사와 Claude 최종 diff 검토 후 PR/CI/main 병합. 이후 Estimate immutable artifact 저장 경계를 같은 방식으로 감사한다.

## 2026-09-29 Catalog Health 계약 게이트 정합

- 목적: Catalog Data Health 생산자·JSON Schema의 `1.1.0`과 cutover/read-runtime 검사기의 오래된 `1.0.0` 기대값 불일치를 제거한다.
- 대상: `origin/main@624c9bbe486c553e3170419bd78be6bad0bcc193`, branch `work/freepass-data/health-contract-boundary`.
- 변경: 두 운영 검사기가 `contracts/catalog-data-health-v1.schema.json`의 고정 contract/schema version을 직접 읽고, 고정 문자열이 없으면 fail-closed한다. read-runtime과 cutover 모두 폐기된 `1.0.0`을 거부하는 회귀검사를 추가했다. `check:standards`를 Core CI에 포함하고 DATA-HEALTH 문서를 `1.1.0`으로 맞췄다.
- 검증: 전체 `npm run check` PASS(Vitest 990 PASS / 12 SKIP), read-runtime 6 PASS, shadow/cutover 10 PASS, standards 15 PASS. Claude 1차 검토 HOLD 2건을 반영했고 재검토 PASS로 합의했다.
- 남음: 운영 배포와 cutover는 수행하지 않았다. 오래된 local branch/worktree는 미병합·dirty 여부를 개별 확인하기 전 삭제하지 않는다.
- next_start_here: `admin-workflow` 범용 쓰기와 `FREEPASS_DATA_SETTLEMENT` authority를 제품 소유권 경계에 맞게 분리한다.

## 2026-09-29 ISO 4217 KRW-only schema enforcement

- 목적: 합의한 표준 구현 순서의 두 번째 단계로 Catalog V1 통화 계약을 실제 검사기에 연결한다.
- 대상: `origin/main@ab76fe2b71b5cd8d379be4ca65b76b43474e71d7`, branch `work/freepass-data/iso4217-contract-check`.
- 변경: 모든 JSON Schema의 `currency` property를 전수 순회하고 local `$ref`를 해석해 현재 Catalog V1 허용 통화인 ISO 4217 `KRW` const만 허용한다. 프로필의 ISO 4217을 `HOLD → AUTOMATED`로 승격했다.
- 검증: 통화 제약 제거를 잡는 음성 fixture 포함 표준검사 15 PASS. 전체 `npm run check` PASS(Vitest 990 PASS / 12 SKIP). 직전 RFC3339 검토에서 Claude 공식 호출이 축소 범위까지 연속 300초 timeout이어서 이번 저위험 후속에는 재호출하지 않았고 PASS로 세지 않았다.
- 남음: 다중통화 minor-unit registry는 별도 unresolved capability로 유지한다. SHA-256은 실제 검사기 구현 전까지 HOLD다.
- next_start_here: SHA-256 integrity field 검사기를 세 번째로 구현하고 기존 느슨한 digest/checksum 계약을 정리한다.

## 2026-09-29 RFC 3339 schema enforcement

- 목적: 합의한 표준 구현 순서의 첫 단계로 canonical temporal 계약을 실제 검사기에 연결한다.
- 대상: `origin/main@44b8db958ed7970ccf06b83a97984da3277510b2`, branch `work/freepass-data/standards-required-checkers`.
- 변경: schema property 이름이 `At` 또는 `Time`으로 끝나면 local `$ref`, `anyOf`, `oneOf`, nullable 구조를 따라 RFC 3339 `date-time` 또는 의도적으로 명시한 `date` 형식만 허용한다. Control Tower의 누락된 `generatedAt`은 `date-time`으로, 정산 영업일자는 기존 `YYYY-MM-DD` 의미를 보존해 nullable `date`로 고정했다. 프로필의 RFC 3339만 `HOLD → AUTOMATED`로 승격했다.
- 검증: 음성 fixture 포함 표준검사 14 PASS, 정산 호환성 4 PASS, 전체 `npm run check` PASS(Vitest 990 PASS / 12 SKIP). Claude는 최신 AI Core 공식 실행 경로로 광범위/축소 검토를 각각 호출했으나 둘 다 300초 `REVIEW_TIMEOUT`; PASS로 세지 않았다.
- 남음: ISO 4217과 SHA-256은 실제 검사기 구현 전까지 HOLD다. 그 외 profile의 unresolved capability도 그대로다. 운영 쓰기·배포·cutover는 수행하지 않았다.
- next_start_here: ISO 4217 검사기를 두 번째로 구현하되, 현재 Catalog V1의 KRW-only 범위를 계약과 회귀검사로 고정한 뒤 `HOLD → AUTOMATED`로 승격한다. 이후 SHA-256을 진행한다.

## 2026-09-29 standards conformance false-positive closure

- 목적: 국제표준 적합성 프로필의 `AUTOMATED` 표시를 실제 검사와 일치시키고 거짓 완료를 차단한다.
- 대상: `origin/main@dd2fc207f4018dd585244ff0a18b357bde8293f4`, branch `work/freepass-data/standards-conformance-v2`.
- 변경: 미구현 RFC 3339·ISO 4217·SHA-256 검사를 `HOLD`로 정정했다. JSON Schema 2020-12는 strict Ajv 컴파일에 연결했고, 모든 `contracts/*.json`을 schema 또는 명시적 instance 계약으로 분류한다. `AUTOMATED` 검사기 미등록/미실행, `COMPLETE` 상태의 HOLD 표준·미해결 capability, 승인근거 없는 NOT_APPLICABLE을 모두 fail-closed한다. strict 컴파일이 찾은 기존 schema 문맥 오류도 의미 변경 없이 보정했다.
- 검증: 표준 게이트 24 schema compile, 3 instance accounted, 음성 fixture 포함 13 PASS. 전체 `npm run check` PASS: Vitest 990 PASS / 12 SKIP, Sheets 24, read runtime 5, shadow 10, dashboard 21. Claude 1차 검토가 COMPLETE/HOLD·checker 결속·strict 사각지대를 찾아 반영했고, 2차 검토는 치명 결함 없음 및 PARTIAL 판정에 합의했다. `unresolvedCapabilities` 차단은 기존 코드와 신규 fixture로 재확인했다.
- 남음: RFC 3339, ISO 4217, SHA-256은 실제 전수검사 구현 전까지 HOLD다. OpenAPI/RFC9457/VIN/vehicle media/privacy/CloudEvents/consumer cutover도 계속 HOLD다. 운영 쓰기·배포는 수행하지 않았다.
- next_start_here: RFC 3339 검사기를 먼저 구현해 `HOLD → AUTOMATED`로 승격하고, 같은 방식으로 ISO 4217과 SHA-256을 진행한다.

## 2026-09-30 상품·접수·계약·정산 운영 감사와 사용자 관리 범위

- 목적: 사용자가 요청한 GPT/Claude 공동 검증에 접수·계약·정산 데이터 관리까지 포함한다. 기존 연결 지도 `docs/BUSINESS-DATA-CONNECTION-MAP.md`의 2026-09-30 절에 실측과 관리 경계를 확장했다. 두 번째 원장을 만들지 않는다.
- 대상 revision: 읽기 정본 `origin/main@af602856fa9f906747c4957d130482adad118bbd`; local baseline `cf06993d5df3876a863f8c379abeb1916e5b9ab8`. 로컬 문서 2개만 변경했으며 commit/push/배포하지 않았다.
- 검증: ERP4 run `36593017154` 원자↔F01/F86 차이 0, Data run `36595437447` publication HOLD/consumer BLOCKED 8. 인증 live compatibility 200(상품 1,717/정책 82/파트너 64), Canonical catalog 503 NO_ACTIVE_RELEASE. Admin read는 계약 121/정산 472/환수 23, 정산 code 중복 0. 정책 문자열 주행거리 미해석과 timestamp 포함 정책 탈락은 합성 입력으로 재현했다.
- Claude: 첫 광범위 호출 무응답 종료, 비식별 집계 재검토는 본문·exit 0·ANSWERED 확인. 부분 대사로 전체 정상 보증 불가에 합의했다. 서로 다른 집계 축을 빼서 오류 대수를 산출하는 제안은 채택하지 않았다.
- 남음: 원천별 최신성/누락, 실제 예약 간격, 변환기 한계, ACTIVE release, 소비처별 실제 사용 증거, 계약-정산 안정 키, 테스트/삭제 구분, 정산 금액과 실제 입출금 원문 대사, 운영 runtime과 main의 보안 경계 차이. 472건은 금액 검산 완료가 아니다.
- next_start_here: 연결 지도의 최신 감사 절에서 확인된 key/decoder/runtime 문제를 각 수정 패킷으로 분리한다. 운영 값을 추정 보정하거나 빈 event collection을 업무 이력 부재로 확정하지 않는다. runtime `admin-00004-lwg`는 기존 write ON이나 최신 main의 Catalog 범용쓰기 차단 전 revision이므로 배포 차이를 우선 검토한다.
- 2026-10-03 기록 이관: 위 내용은 `C:/dev/freepass-data` 로컬 미커밋 상태로 남아 있던 것을 내용·숫자 변경 없이 최신 main에 옮겨 커밋했다. 관측 시점 판정은 2026-09-30 그대로다.

## 2026-09-29 platform standards conformance baseline

- 목적: FreePass Data 전체를 국제표준 기반 공통 Canonical 규격으로 확장하되, 미구현 영역을 숨기고 완료 선언하지 못하게 한다.
- 대상: `origin/main@0c9e377af01e57ecdf6b5a13f5de388a28137e92`, branch `work/freepass-data/platform-standards-v1`.
- 변경: `contracts/freepass-data-standards-profile.v1.json`에 적용 표준, 내부 필수 capability, 미해결 capability를 기계 판독 가능하게 등록했다. `check:standards`는 모든 JSON Schema 계약의 Draft 2020-12 선언과 고유 HTTPS `$id`를 검사하고, 미해결 capability가 남은 `COMPLETE` 선언을 거부한다.
- 검증: 24개 schema, 9개 표준 항목 검사 PASS; 전용 Node test 3 PASS; build 및 기존 검사 PASS. 전체 Vitest 첫 실행은 기존 runtime-policy 5초 제한에서 1건 timeout, 해당 파일 단독 재실행 5 PASS.
- 남음: OpenAPI 3.1, RFC 9457, ISO 3779 VIN, 차량 미디어, 개인정보 수명주기, CloudEvents, 다중통화, 공급사 필드 커버리지, 전 소비처 cutover readback은 명시적 HOLD다. 운영 쓰기·배포·cutover는 수행하지 않았다. Claude 독립검토는 응답 지연으로 `UNAVAILABLE`이다.
- next_start_here: `contracts/freepass-data-standards-profile.v1.json`의 `unresolvedCapabilities` 순서대로 각각 계약·런타임·회귀검사를 구현하고 하나씩 제거한다. 다음 우선순위는 `VEHICLE_MEDIA_ASSET_CONTRACT`와 `ISO_3779_VIN_VALIDATION`이다.

Status: **READ-ONLY OPERATIONS v1.0 / CONSUMER HANDOFF**
Official project name: **프리패스 데이터 / FreePass Data**
Repository: `freepass-creator/freepass-data`
Handoff base when closure work started: `28d46e1f8d14a3a08d86586dae535838e4d123cd`
Branch: `main`
Date: 2026-09-28

## 2026-09-29 RP021 빌린카 정책 원본 정합·연결 보정

- 정본: `[F67 사용중] 빌린카 프리패스 재고` (`BILLINCAR_POLICY 시트(ID는 비공개 ai-ops 문서)`),
  `운영정책` sheetId `654905320`, `A1:BS5`.
- 원본의 `pol_freepassstd` 1건과 `POL-0035`, `RP021_S01`, `RP021_S02`는 서로 다른 4개 정책이다.
  S01과 S02는 추가주행료·연령하향료가 달라 합치지 않는다.
- 활성 RP021 상품 47대의 원천 정책 UID는 모두 `pol_freepassstd`이다. 35대는 이미
  `FP-RP021-RENT`에 연결됐고, 나머지 12대는 같은 UID를 보존하고도 `policy_code`가 비어 있다.
- `FP-RP021-RENT`는 원본보다 주행거리·추가주행료·연령하향료·보상한도가 drift된 상태다.
  원본 표준은 연 20,000km, 1만km당 10만원, 만 26세 이상, 만 21세까지 하향, 하향료 10만원,
  보험료 포함이다.
- Firestore `POL-0040`은 원본에 없고 연결 상품도 없는 `POL-0035` 중복 drift로 판정했다.
- 적용기는 정책 5건·상품 47건을 private backup하고 update-time 사전조건을 걸어,
  정본 정합·12대 연결·미사용 중복 퇴역을 한 transaction에서만 실행한다.
- 로컬 검증: `npm run check` 990 PASS / 12 SKIP.
- main: PR #238, merge `9c3848eb2f20783c3cbcb8eee68a0e631e1bcd9f`; Core CI와 Canon Guard PASS.
- 운영 보정: exact main revision에서 run
  `2026-09-29T09-12-45-763Z-39915592-4ee9-479f-9d1b-2536163acaea` 실행. private backup 후 12대를
  `FP-RP021-RENT`에 연결했고, 활성 RP021 47/47 전체가 같은 정본 정책을 참조함을 새 조회로 확인했다.
- readback: `FP-RP021-RENT`는 연 20,000km, 1만km당 10만원, 만 26세 이상,
  만 21세까지 하향·하향료 10만원, 보험료 포함이다. S01/S02는 각각 15/20만원과 5/10만원을
  그대로 보존했고, `POL-0040`만 `POL-0035`의 미사용 중복으로 퇴역했다.
- ERP.com: 기존 미연결 `***6722` (`/q/6e3ur7v9fg`)에서 요금 기준,
  보험 보상한도·면책금, 이용조건이 모두 원본과 같게 노출되는 것을 확인했다.
- Claude 읽기 전용 독립 검토는 status available 후 호출했으나 응답 본문 없이 멈춰 `UNAVAILABLE`이며 PASS로 세지 않았다.

next_start_here: 빌린카 원본에서 새 상품이 입력될 때 `정책UID`를 잃지 않고 정본 코드로 변환하는지 계속 감사한다. S01/S02는 비용이 다른 별도 정책으로 유지한다.

## 2026-09-29 RP023 오토플러스 운전자 연령 정책 교정

### RP023 전 상품 정책 연결 통일

- 2026-09-29 사용자 결정으로 활성 RP023 오플구독 155대는 정본 정책 `POL-0047`로 통일한다.
- 기존 복구기를 확장해 활성 RP023 정확히 155건, 모두 `오플구독`인지 쓰기 전에 fail closed로 검사한다.
- 정책 2건과 상품 155건을 private backup한 뒤 update-time 사전조건을 걸은 한 transaction으로
  정책 교정과 상품 참조 연결을 적용하고, 155건 전수 `POL-0047` readback을 필수로 한다.
- 삭제 상품과 다른 공급사는 대상이 아니며, 필드를 추정해 보정하지 않는다.
- 로컬 검증: 개별 7 PASS, `npm run build` PASS, `npm run check` 987 PASS / 12 SKIP.
- Claude 읽기 전용 독립 검토는 status available 후 호출했으나 응답 본문 없이 멈춰 `UNAVAILABLE`이며 PASS로 세지 않았다.
- main: PR #236, merge `4ab2a88b0a38909f01a8b117b0bcedd09931e7ac`; Core CI와 Canon Guard PASS.
- 운영 보정: exact main revision에서 run
  `2026-09-29T08-32-37-965Z-a763a548-6b7a-4140-9ce5-046a63ea3fae` 실행. 사전 155건을 전수 검사하고
  기존 `POL-0047`이 아닌 89건을 연결했으며, 적용 후 155건 모두 `POL-0047`임을 새 조회로 확인했다.
- 상세 화면 readback: 기존 미연결이었던 출고가능 `***4389` (`/q/jems2ua8au`)에서
  `기준 연령 만 26세 이상`, `기준 주행거리 연 30,000km`, `보험료 포함`, `연령 낮추기 불가`와
  보험 보상한도·면책금이 노출되는 것을 운영 ERP.com에서 확인했다.

next_start_here: RP023 활성 상품이 155건에서 변경되거나 오플구독이 아닌 자료가 들어오면 이 일회성 보정은 fail closed한다. 새 RP023 상품 입력 경로가 기본값으로 `POL-0047`을 받는지는 별도 회귀 검사 대상이다.

- 사용자 결정: 오플구독 기본 대여료 조건은 `만 26세 이상`, 상품별 약정 주행거리, 보험료 포함이며 운전자 연령 하향은 불가다.
- 운영 원인: `POL-0047`이 과거 공통정책 복제 과정에서 `만21세`와 `age_lowering_cost=10만원`을 함께 물려받았고,
  `FP-RP023-RENT`에도 하향 가능 연령 없이 비용만 남아 있었다.
- 변경: RP023 정책 불변조건을 추가하고, 하향 가능 연령이 없는 정책의 `age_lowering_cost`를 소비자 월대여료 조정항목으로
  노출하지 않는다. 운영 보정은 두 정책만 대상으로 수정 전 private backup, update-time 사전조건, 한 transaction,
  필수 기본조건 readback을 요구한다.
- main: PR #230, merge `eb55de9298f1fba77e3f70d695aaab19f8a4f3c2`; Core CI와 Canon Guard PASS.
- 운영 보정: main exact revision에서 run
  `2026-09-29T04-44-30-502Z-42019aec-9cd2-4fa9-85bf-76c6b1542a68` 실행. `POL-0047`과
  `FP-RP023-RENT` 모두 기본연령 `만 26세 이상`, 연령하향 `불가`, 연 30,000km, 보험료 포함이며
  `age_lowering_cost`가 없음을 새 조회로 확인했다.
- 차량번호 readback: `***5544`는 RP023 오플구독 → `POL-0047`이고 동일 조건 및 본문
  `운전연령하향: 불가`를 확인했다. 운영 수정 전 private backup이 생성됐다.
- 검증: 로컬 전체 984 PASS / 12 SKIP 뒤 기존 `runtime-policy` 5초 timeout 1건은 단독 5 PASS;
  GitHub Core CI PASS. Claude 독립 검토는 응답 본문이 없어 UNAVAILABLE이며 PASS로 계산하지 않았다.

next_start_here: RP023의 정책 미연결 상품은 별도 정책 연결 근거 없이 자동 연결하지 않는다. 연결 여부와 연령 정책 정확성은
분리하며, 미연결 상품을 이번 보정에서 추정 수정하지 않는다.

## 2026-09-28 vehicle-name evidence repair

- 기존 parity 결과를 현재 Firestore 원문 차명·연식·차량번호와 다시 결합했다. 마스터명 일괄 치환과
  상품별 판정을 분리하며, F03 후보명이 원문에 명시되고 유효기간이 겹치는 경우만 repair한다.
- exact plan: master 41건 / product 116건. 적용 후 독립 product parity로 확인된 나머지 product 84건은 원문에 세대가 없거나, 원문과
  정제값·연식이 충돌하거나, 현재 F03 후보에 최신 세대가 없어 HOLD다.
- apply는 exact source digest 승인, 수정 전 private backup, 한 Firestore transaction의 expected-value
  precondition, Data Access 감사, 수정 후 전체 readback을 모두 요구한다.
- 검증: 신규/관련 테스트 6 PASS, TypeScript build PASS, 전체 check 중 977 PASS / 12 SKIP 후
  기존 `runtime-policy` 5초 timeout 1건은 단독 재실행 5 PASS로 확인했다.

next_start_here: HOLD 84건은 현재 Google Sheets OAuth scope 복구 후 최신 F03 재조회와 공급사 원문
보강 전에는 추정 수정하지 않는다.

- production apply 완료: run `2026-09-28T06-11-51-115Z-741269dd-94d8-440d-8e5f-6d246456b316`.
  `vehicle_master` 41건 + `products` 116건을 수정 전 private backup 뒤 단일 transaction으로 적용했고
  157건 readback이 모두 일치했다.
- post-apply 전체 감사: errors 0, product HOLD 84, digest
  `6f581fa84145590bd283968ab9297620455e20a0a5e70bef8029e11906f40cd4`.
- `G80 DH`, `올 뉴 K3 BD` 잔존은 0건이다. HOLD는 자동 보정하지 않았다.

Post-apply audit에서 master 이름이 먼저 정정된 뒤 stale product가 기존 master-issue 전파 검사에서
빠지는 경우를 발견했다. product를 master 상태와 독립적으로 F03 reference에 직접 대조하도록 보강하며,
정정되지 않은 product는 `PRODUCT_REFERENCE_NAME_MISMATCH` HOLD로 계속 노출한다.

## 2026-09-28 vehicle-name reference parity gate

- 정본 비교 기준은 F03 `차종마스터`의 엔카 표시명이다. 세대코드를 일괄 삭제하지 않고 F03의 정확한
  표시명(`K5 DL3` 등)은 그대로 보존한다.
- 전체 입력 스냅샷(F03 1,668행 / Firestore `vehicle_master` 1,816건 / `products` 1,717건)을
  읽기 전용으로 대조했다. 명백한 세대코드 접미사 drift는 master 41건·현재 product 93건이고,
  기간 또는 명칭이 모호한 항목은 master 187건·product 105건으로 HOLD다.
- `G80 DH -> G80`, `올 뉴 K3 BD -> 올 뉴 K3`는 명백한 drift에 포함되지만 이 두 사례만을 위한
  예외 코드는 두지 않았다. 모든 제조사·모델에 동일한 reference parity 규칙을 적용한다.
- 재현 명령: `npm run audit:vehicle-name-parity`. 입력은
  `VEHICLE_NAME_REFERENCE_JSON`, `VEHICLE_NAME_MASTER_JSON`, 선택적
  `VEHICLE_NAME_PRODUCT_JSON`으로 고정하며 불일치/HOLD가 있으면 exit 2로 닫힌다.
- snapshot digest: `832c9db20f77f99ae4002e5a1eb35ab34866646e2512dae37319115272b62e68`.
- 검증: `npm run check` PASS (Vitest 976 PASS / 12 SKIP 포함). 이 packet은 audit 계약이며
  운영 Firestore 값을 자동 수정하지 않았다.

next_start_here: 명백한 41개 master/93개 product 후보는 source evidence와 plate-level readback을
붙인 별도 dry-run repair로 처리한다. HOLD 187개 master/105개 product는 이름을 추정하거나 세대코드를
일괄 삭제하지 말고 F03 행·연식·원천 상품명을 추가 대조한다.

## 2026-09-28 F86 font durability lock

- 기계 정본 `contracts/f01-f86-sheet-spec.v1.json` v1.1에 F86 글꼴을 `Malgun Gothic` 9pt 기울임으로 고정했다.
- `scripts/sheet-presentation.mjs`는 F86의 모든 보이는 판매/공급사 탭에서 실제 사용 범위 전체를 검사하고,
  불일치가 하나라도 있으면 해당 범위에 글꼴·크기·기울임만 다시 적용한다. 값·수식·색·굵기 등 다른 서식은 건드리지 않는다.
- F01은 기존 글꼴을 보존하고 이 F86 전용 규칙을 적용하지 않는다.
- 검증: sheet contract 24 PASS, TypeScript build PASS. 전체 `npm run check`와 GitHub CI 후 `main` 병합한다.

next_start_here: 운영 발행기는 이 계약의 exact main revision을 사용해야 한다. 운영 시트 재적용은 별도 승인과
백업/readback 절차를 거치며, 코드 병합만으로 live Sheet write 완료라고 표현하지 않는다.

## 2026-09-28 Kakao reference facts packet

`work/freepass-data/kakao-facts-20260928`에서 Kakao 전용 typed `REFERENCE_ONLY` 계약을 구현했다.

- 요청 원문: `kakao-ops@ee9dea7`의 `docs/handoffs/FREEPASS-DATA-요청-20260928-보증금-색상-수수료.md`
- source base: `main@41919776437890413200902d13b112c017aaeb14`
- route: `GET /v1/consumers/kakao-ops/catalog-reference`
- 기간별 계산 보증금, 명시적 ZERO/UNKNOWN, ERP5 외장색상, ERP4 정본/F04 사본 기반 청구·지급·예상수익 상태를 제공한다.
- 기존 Canonical `/catalog`의 fallback이 아니며 응답은 `authority=REFERENCE_ONLY`, `publicationDecision=HOLD`다.
- 로컬 private capture 전수검증: source 1,659 / projected 685 / terms 4,223 / exterior color 678;
  deposit KNOWN 4,037 / ZERO 36 / UNKNOWN 150.
- 검증: 최신 `main@cc4c8e6` 통합 후 이안카 일회성 정책 적용 경로를 기존 Data Access Gateway로 감싸고
  `npm run check` 전체 PASS: architecture/data-access/build, node route/sheet/shadow/dashboard 60건,
  Vitest 958 PASS / 12 SKIP. 운영 Firestore 쓰기는 실행하지 않았다. Claude 읽기 전용 검토는 다시 요청했으나
  응답 없이 멈춰 `UNAVAILABLE`이고 PASS로 계산하지 않는다.
- publication: PR #222에 통합 결과를 추가해 새 HEAD CI를 재검증한 뒤 `main` 병합한다.
- 운영 HOLD: PR merge, read runtime deployment, `kakao-ops` 전용 secret 등록, 운영 PC readback,
  Kakao 계산 제거는 아직 실행하지 않았다. 운영 배포와 consumer 변경은 별도 승인/후속 작업이다.

next_start_here: PR #222 병합 후에도 read runtime 배포, `kakao-ops` 전용 secret 등록, 운영 PC readback과
Kakao 계산 제거는 별도 승인/HOLD로 유지한다.

## 2026-09-28 READ-ONLY OPERATIONS v1.0

G1 중앙 read runtime 운영 기반은 완료됐다.

- canonical main: `ff591ef835179439828f81aa5b4f605356964c84`
- successful deployment: GitHub Actions run `36327937895`
- Cloud Run: `freepass-data-read`, `asia-northeast3`
- Ready revision: `freepass-data-read-00011-4sw`
- immutable image digest: `sha256:90d2b9da9361da3facd774eadf19a412ad6cc712f36f7575a566e4d226dd013c`
- unauthenticated `/health`: HTTP 403
- WIF-authenticated `erp-com/catalog-compat`: HTTP 200 and contract readback PASS
- runtime identity: `freepass-data-read-runtime@freepasserp5.iam.gserviceaccount.com`
- business data는 `datastore.viewer`로만 읽지만 Data Access 감사 이벤트 append를 위해 custom
  `datastore.entities.create` 권한이 있다. Firestore IAM은 collection 단위로 이를 제한하지 못하므로
  감사 collection 경계는 application code로 강제한다. Canonical/source/projection mutation 권한은 없다.
- deploy identity는 프로젝트 전체 `run.admin`이 아니라 이 Cloud Run service의 `run.admin` +
  `run.invoker`만 가진다.
- deploy WIF는 별도 pool이며 numeric owner `256007744`, repository, `main` branch와 정확한
  `deploy-read-runtime.yml@refs/heads/main` 조건을 모두 고정한다.

로컬 Codex와 Claude의 공통 GCP 실행 경로는 native gcloud configuration `freepass-data`다.
계정은 `dudguq@gmail.com`, project는 `freepasserp5`다. 키 파일을 복제하거나 문서에 credential을
남기지 않는다. 세션 확인은 `gcloud config configurations activate freepass-data` 후
`gcloud config list`로 하며 재인증 실패는 우회하지 않고 HOLD한다.

다음 시작점은 G2 소비 프로젝트의 Preview `OBSERVE` 연결이다. 이는 FreePass Data v1.0 기반
완료와 분리된 소비자 작업이며, 사용자 GO 전 `FREEPASS_DATA_READ` cutover는 금지한다.

## 2026-09-27 closure entrypoint

FreePass Data를 계속 확장하지 않고 운영 기반을 닫는 현재 계획과 무료 ChatGPT/Codex 작업 분담은
[`PROJECT-CLOSURE-AND-FREE-CHAT-HANDOFF.md`](./PROJECT-CLOSURE-AND-FREE-CHAT-HANDOFF.md)를 따른다.

첫 운영 게이트였던 IAM-protected Cloud Run bootstrap과 실제 readback은 위 2026-09-28 증거로 닫혔다.
과거 run `36317333170`의 fail-closed 기록은 bootstrap 전 상태이며 현재 상태로 사용하지 않는다.

커밋 `28d46e1`의 `activate`는 배포 workflow 활성화를 뜻하며 Cloud Run 배포·consumer cutover 완료가 아니다.

## 2026-09-26 FreePass Data internal consolidation

Project-local data-layer cleanup only:

- central target Firebase binding must flow through `src/infra/firebase-target.ts`;
- source evidence collection names and source document-ID encoding are shared through `src/infra/firestore-layout.ts`;
- source-run CURRENT / STALE / INELIGIBLE promotion policy is centralized in Domain `decideSourceHead`;
- ingestion uses the responsibility-specific `SourceIngestionStore`; Canonical mutations remain behind `CatalogStore`;
- FreePass Data owns Estimate master-data facts/projection only, not the Estimate pricing/issued-quote engine;
- preview UI remains reference-only and is not a product UI authority.

Company-wide branch/PR lineage governance belongs in AI Core and is intentionally not duplicated here.

## 2026-09-25 F01/F86 SSOT bridge stabilization checkpoint

**FreePass Data owns shared data facts and release evidence; FreePassERP.com/F01/F86 are consumers/transports.** Consumer-side pricing/deposit/status interpretation을 새로 만들지 않는다.

### Verified in this work packet

- Data-owned read-only bridge가 `products + policy + partner`를 한 Firestore transaction에서 읽는다.
- 정상 공동 준비는 `--workbook=ALL`: 한 capture/release/manifest가 F01/F86 handoff를 함께 만든다.
- Firestore document-path ID와 payload `_key` 불일치는 fail closed 한다.
- source observation time과 publication time을 분리한다.
- bridge는 `depositRuleViolations`를 전달하고 0이 아니면 publication을 막는다.
- 운영 publication evidence에서 products 1,659 / policy 81 / partner 64, registered 1,659 / unavailable 967 / open 692, common drift 0, `depositRuleViolations=0`가 확인됐다.

### Runtime compatibility / HOLD

예약 production workflow는 ERP4 main 자체가 아니라 별도 pinned publication engine을 사용할 수 있으므로, main PR CI만으로 production-pin parity를 주장하지 않는다.

다음 단일 실행 목표:
1. live **read-only** Data bridge를 `--workbook=ALL`로 준비한다.
2. exact source readTime/release/manifest/digests를 보존한다.
3. 동일 handoff를 pinned F01/F86 publication engine shadow에 소비시킨다.
4. 같은 source state의 legacy output과 rendered F01/F86 vehicle key/business cell을 비교한다.
5. rendered parity + delivery/readback receipt가 유효해진 뒤에만 legacy snapshot source cutover를 검토한다.

계속 HOLD:
- production Sheet writer switch
- live Sheet write from FreePass Data
- Canonical ACTIVE Catalog cutover

## 2026-09-22 publication-readiness gate

상시 ERP5 감사에 기계 판독 가능한 공개 판정 게이트를 추가했다. `FULL / COMPLETE`는 원천 관측 범위이며
Canonical 쓰기나 ACTIVE release 허가가 아니다. source digest
`b0930c6999a092c28263db7a3c8a8390ef9aa9d661c8a290e085f2cb3881cd6d`를 run `35696297683`에서 재검증한 결과 원천 1,659건과
candidate 1,659건이 일치했고, 1,659건 모두 HOLD, 검토 완료 0건, ACTIVE 허가 `false`다. 현재 사유는
`MAPPING_HOLD_PRESENT`, `NO_CANDIDATES_READY_FOR_REVIEW`, `REVIEW_APPROVALS_NOT_INCLUDED`,
`CANONICAL_RELEASE_NOT_BUILT`다.

다음 시작점은 검토 증거로 mapper/policy HOLD를 줄인 뒤 별도의 reviewed Canonical import/release 명령을
만드는 것이다. 일부만 전체 카탈로그로 공개하지 않는다. Kakao는 전용 토큰으로 비어 있지 않은 검토된
ACTIVE release를 운영 PC에서 읽기 전까지 OBSERVE/HOLD다.
수동 workflow 전체는 GCS 저장·readback까지 성공했지만 native `schedule` 이벤트는 아직 0건이다.

## 2026-09-22 continuous-audit durability checkpoint

- `freepasserp4` production writer native schedule run `35705106480` succeeded on
  2026-09-22 17:29 KST. It collected current sources, reconciled the settlement-ledger
  intake/cancel vehicle locks, rebuilt ERP5, published one fixed snapshot to F01/F86,
  and completed cell-level audit. Published inventory was 707 vehicles; F01/F86 missing,
  residual and differing-cell counts were all zero.
- The same run read 1,659 ERP5 product atoms and the existing settlement ledger state
  (`접수` 80 plates, `취소` 31 plates; 30 cancellation candidates after excluding
  re-intake). It found zero new locks and zero unlocks because ledger and atoms already
  matched. Forty ledger plates were absent from the current atom; they were reported as
  evidence and were not invented or force-added to inventory.
- `main@d63d051`에서 권한을 실행 증거 계정과 `latest.json` 전용 계정으로 분리했다.
- run `35693167169`, `35693329115`가 연속 성공했고 각 실행별 GCS 객체의 create-only 업로드와
  byte-for-byte readback, 포인터 generation 조건 갱신을 통과했다.
- 최신 관측은 products 1,659건, policy 81건이며 의미 매핑 1,659건은 계속 HOLD다.
- 실제 `schedule` 이벤트 성공과 비어 있지 않은 ACTIVE `erp-public` release는 별도 미완료 게이트다.
- Kakao Ops는 `kakao-ops` 전용 token과 `catalog-reference`, `settlement-ledger-read` 최소 권한으로
  운영 등록·API 왕복을 완료했다. ERP.com의 `erp-com` 토큰은 재사용하지 않는다.

## 0. Start here now — source control tower

FreePass Data must know each registered source by identity, ownership, collection, complete record count,
field structure, last successful observation, immutable digest and change from the prior observation. A request
to “bring FreePass data” must resolve to this inventory and its private raw evidence without rediscovery.

The current monitored source is `freepasserp5` Firestore `(default)`:

| Source | Role | Last verified full count | Structure evidence | Authority |
| --- | --- | ---: | --- | --- |
| `products` | ERP5 product/inventory Atom | 1,659 | 508 recursively observed field paths | read-only monitoring; Canonical write HOLD |
| `policy` | ERP5 policy source | 81 | full raw capture retained privately; semantic approval incomplete | read-only monitoring; Canonical write HOLD |
| `catalog_products` | FreePass Data Canonical target | 0 | no active Canonical population | write/cutover HOLD |
| `catalog_offers` | FreePass Data Canonical target | 0 | no active Canonical population | write/cutover HOLD |
| `catalog_policies` | FreePass Data Canonical target | 0 | no active Canonical population | write/cutover HOLD |
| `projection_active` | active consumer release pointer | 0 | no active release | consumer cutover HOLD |

The 1,659/81/508 values are the last verified observation, not eternal constants. Every successful observation
must carry `readTime + sourceDigest + collection counts + field-path count + delta`. Count equality alone does
not prove equality. Added, changed, missing-from-source and inventory-state transitions are retained as HOLD
evidence; none independently authorizes deletion, delisting or Canonical mutation.

The read-only monitor is `.github/workflows/erp5-continuous-audit.yml`. It reuses the FULL same-transaction
capture, field profiler and prior-capture delta to emit `source-inventory.json` plus private immutable evidence.
It is active on `main` with repository-scoped GitHub OIDC, the read-only service account
`github-data-auditor@freepasserp5.iam.gserviceaccount.com`, and the private versioned evidence bucket
`freepasserp5-data-audit-evidence`. First successful run `35689380147` wrote and read back `latest.json`.
Follow-up run `35689500302` loaded that pointer and proved the recurring delta path: 1,659 unchanged,
added/changed/missing/inventory transitions all 0. Both observations covered 1,659 products, 81 policies and
508 product field paths in one read-only transaction. Canonical and destructive writes remain unauthorized.

The only production refresh writer is `freepass-creator/freepasserp4`'s
`.github/workflows/erp5-ssot-refresh.yml`: 24 supplier sources → ERP5 Atom/policy reconciliation → fixed snapshot
→ F01/F86 publication and audit under one concurrency boundary. Its watchdog recovery run `35687135474`
completed source collection, freepasserp5 update, F01/F86 publication and cell-level audit on 2026-09-22.
FreePass Data continuous audit remains read-only and must not become a second writer.

Immediate next step: the ERP4 writer native `schedule` path is now observed. Observe the first native `schedule`
event for the FreePass Data read-only monitor; manual/workflow recovery success is not native schedule-delivery
proof for that separate workflow. Continue field-semantic decisions for the
1,659 product records while retaining each FULL observation and delta in the private evidence bucket.

## 1. Last verified live read evidence — 2026-09-21 22:44 KST

Read-only Firestore counts from the explicitly bound `freepasserp5` project:

- legacy `products`: 1,659
- legacy `policy`: 81
- `catalog_products`: 0
- `catalog_offers`: 0
- `catalog_policies`: 0
- `projection_active`: 0

Current verdict: `HOLD_MISSING_CANONICAL_OR_RELEASE`. No Canonical write, release
activation, deployment, IAM mutation, or consumer cutover was performed.

The latest private source capture has digest
`c28202a0f8f920e04b9e1940ab0d93d2d806f57d9f543e481506b62026f77c8b`
at Firestore readTime `2026-09-21T13:44:58.865660Z`. It contains all 1,659
products and 81 policy documents, with 0 decode failures and 0 normalized plate
duplicates. All 1,659 products remain mapping HOLD because business semantics are
not fully confirmed. Policy-link analysis found 1,342 exact review candidates and
317 unset references; exact matching is evidence for review, not write approval.

Next start here: define and review the authoritative mapping decisions for mileage,
deposit, price keys, Sonogong classification and policy facts. Generate a dry-run
Canonical candidate set with per-record HOLD reasons before proposing any Firestore write.

## 2. Do not restart or recreate the project

This repository already exists and contains the Catalog V1 executable baseline plus
the authenticated read runtime, Data Health, ERP5 read-only capture/mapping analysis,
deployment preparation, shadow comparison and fail-closed cutover gate.

Do **not** create a replacement repository and do **not** redirect this work to `JPK ERP5/jpkerp5`.

Legacy Firebase identifiers may still appear as source/target identifiers. They are identifiers, not the official project name.

## 3. Locked boundaries

- Approved implementation scope: **CATALOG V1 ONLY**
- FreePass Data owns the server-side data-platform boundary, not Sales/Admin/Estimate business workflow meaning.
- Consumer apps must not treat internal Firestore collection paths as their public contract.
- Canonical writes fail closed when revision/authority/persistence validation cannot be performed.
- RTDB: **no new usage**. Existing traces are migration debt only.
- GitHub Actions / deployment automation: **do not add or enable without separate authorization**.
- Production Firebase binding, IAM change, writer cutover, schedule activation, and real-data writes remain separately authorized operations.

## 4. What is already implemented on this branch

The branch baseline includes:

- TypeScript / Node 22 modular monolith
- Catalog JSON Schemas
- VehicleModel / VehicleAsset / Product / Offer / PriceTerm / Policy domain
- memory + Firestore repository adapters
- revision conflict protection
- idempotency receipt
- append-only audit + transactional outbox
- worker lease/retry/dead-letter behavior
- ERP public projection + release activation
- Fastify API baseline
- legacy `freepasserp3` read-only adapter
- conservative legacy normalizer
- source run / RAW / normalized candidate persistence
- guarded legacy product ingestion job
- explicit target Firebase binding requirement
- shadow migration/comparison contract
- default-deny Firestore rules baseline + indexes
- fail-closed public projection for incomplete deposit terms
- tests covering catalog mutation, ingestion, normalizer and shadow behavior

## 5. Highest-value next work

### Consumer read preparation — 2026-09-21

See [Consumer read pilot](CONSUMER-READ-PILOT.md) for the observed ERP/F01/F86
read paths, remaining live-evidence gates, and `npm run pilot:check` offline
three-way comparison. This is local preparation only; no production cutover.
Preserve existing dirty Console/output-contract changes and the separate Admin PR #12.

### P0 — Field Authority Registry ✅

Implemented baseline: `src/domain/authority.ts`, command enforcement, authority evidence in receipt/audit, and regression tests.

Minimum dimensions:

- domain / aggregate / field path
- semantic owner
- allowed command(s)
- allowed writer/service identity class
- approval requirement
- conflict policy
- override policy
- effective-time policy
- source refresh behavior

Do not reduce this to a single `SOURCE_WINS`-style enum.

### P1 — Field-level lineage ✅

Catalog V1 now has RAW → normalized → canonical → projection lineage, exact Release manifests, source-run safety, reviewed canonicalization, queryable Canonical Revision History, and controlled Manual Catalog Source/Command.

Reviewed source-change update for existing canonical bindings is implemented.

Duplicate/out-of-order delivery behavior is implemented.

Writer ownership-transfer enforcement is implemented as a non-production semantic boundary.

Next implementation focus: authenticated service/user identity and IAM enforcement, then the ERP.com shadow/read pilot.

Minimum evidence:

- source_id
- source_record_id
- source revision/digest
- normalizer/mapper version
- canonical entity + revision
- field path
- source value / normalized value / canonical value
- override/correction reference when applicable

### P2 — Acceptance tests

Promote the architecture-v2 review test matrix into executable tests, starting with:

- [x] idempotency key reused with a different payload must conflict — implemented in PR #3
- [ ] stale revision must fail without losing the operator input
- [x] incomplete deposit/price pair must not be published
- [x] partial projection/evidence build must not replace last-known-good ACTIVE release
- [x] current reviewed candidate canonicalization must pin accepted source head
- [x] changed source fingerprint must require explicit re-review
- [x] reviewed source refresh must apply only the exact current diff set
- [x] structural/identity source changes must block partial refresh
- [x] stale review must fail when any pinned Canonical revision changed
- [x] source supplier code must be compared through binding mapping, not Canonical supplierId
- [x] missing critical lineage must block Canonical promotion
- [x] canonical create/change must append a queryable revision snapshot
- [x] direct manual entry must create immutable source evidence before Canonical commit
- [x] manual entry idempotency replay must not duplicate source evidence
- [x] ACTIVE Release must carry exact Canonical input revisions and digests
- [x] projection fields must resolve to source lineage or Canonical Revision History
- [x] source collection failure/incomplete coverage must not be interpreted as mass deletion
- [x] late older source run must not replace the accepted current head
- [x] duplicate / out-of-order event behavior
- [x] old writer blocked after ownership transfer (design + non-production enforcement test)

### P3 — Security/IAM review

Writer ownership transfer semantics are implemented, but runtime writer identity is not yet cryptographically authenticated.

Next:
- authenticate service/user identity
- bind execution writer to verified runtime identity rather than request metadata
- keep Firestore default deny
- define consumer read boundary before any production cutover

### P4 — ERP.com pilot consumer

Only after P0-P3 contracts are stable:

`LEGACY → SHADOW → FREEPASS_DATA_READ`

Do not perform writer cutover in the same step.

## 5. 2026-09-22 AI Core audit — Codex/Work immediate packet

This section is the current cross-project handoff from the AI Core/Data Hub audit.

Audit subject revision observed: `fea18ce15f523d41a9382e7ae79e702a58d3afae`.

### P0-A — Production runtime must fail closed

Current code defaults `FREEPASS_DATA_DRIVER` to `memory` and seeds demo catalog data. This is acceptable for local/test, but production must never silently boot with memory/demo data.

Required:
- introduce an explicit runtime environment/mode;
- production must require an explicit persistent driver;
- production must refuse memory/demo seeding;
- split liveness from readiness;
- readiness must verify target data binding, required ownership/security state and a readable last-known-good ACTIVE release;
- do not report production-ready merely because the HTTP process is alive.

Primary files:
- `src/bootstrap.ts`
- `src/api/server.ts`
- `.env.example`

### P0-B — Separate the serving plane from projection building

Current API startup calls `buildErpPublicProjection(...)`. This couples the read-serving process to a fresh projection build.

Target:
`Canonical -> Builder/Worker -> validated Release -> ACTIVE pointer -> Read API -> Consumer`

Required:
- remove mandatory projection rebuild from API startup;
- API read path must serve the last-known-good ACTIVE release;
- builder/worker owns projection/release creation;
- a failed new build must not make an already valid ACTIVE release unavailable;
- add regression coverage proving read availability survives a failed new projection build.

Primary files:
- `src/api/server.ts`
- `src/application/catalog.ts`
- `src/worker.ts`

### P0-C — Harden Catalog writer ownership

Writer ownership transfer is implemented, but absent stored ownership currently resolves to the implicit `SHARED_MIGRATION` compatibility state.

Required:
- keep implicit shared migration only for explicitly declared non-production migration mode;
- after production cutover, missing/corrupt ownership state must block Canonical writes;
- runtime writer identity must eventually come from verified auth/IAM, not request semantics;
- ownership recovery/restore behavior must be testable.

Primary files:
- `src/domain/writer-ownership.ts`
- `src/application/writer-ownership.ts`
- Firestore ownership persistence/tests.

### P0-D — Enforce exact Firebase target binding

`FIREBASE_PROJECT_ID` has no default, which is directionally correct, but the runtime must positively verify the expected target before production activation.

Required:
- require explicit target project ID in persistent mode;
- fail readiness on missing/unknown target;
- bind service identity/environment/project evidence into readiness;
- no production writer activation from a loosely inherited Application Default Credential context.

### P0-E — Fix F01/F03 authority drift before consumer cutover

Live sheet observation on 2026-09-22:

F01:
- title: `[F01 사용중] 프리패스 상품리스트`
- visible current tabs included `상품리스트 09.21 18:13 · 385대`, `손오공상품 · 58대`, `픽업구독 · 221대`, `오플구독 · 54대`.
- hidden `이 시트는` content still describes the old flow where the sales sheet/product master effectively feed ERP as operational truth.

F03:
- title: `[F03 사용중] 차종마스터 신규`
- `SSOT 운영기준` correctly says FreePass Data VehicleModel/VehicleAsset is Canonical SSOT and F03 is reviewed source/reference only.

This is an authority-description conflict.

Required:
- F01 must be classified as projection/operational view, not Canonical authority;
- F03 remains reviewed source/reference;
- update the generator/source that writes F01's `이 시트는` text rather than hand-editing the generated tab;
- do not let sheet display labels become machine identity.

Cross-repo source:
- `freepass-creator/freepasserp4/lib/domain/sheet-identity.ts`
- `freepass-creator/freepasserp4/scripts/publish-sheet-identity-tab.mts`

### P0-F — Fix machine key vs display-label coupling

Current `freepasserp4/lib/domain/sales-published-tabs.ts` expects prefixes:
- 상품리스트
- 손오공구독
- 픽업구독
- 오플구독

Live F01 currently exposes `손오공상품 · 58대`.

Because the selector uses prefix matching, code paths using that contract can omit the live Sonogong tab.

Required:
- define a stable machine key (for example `subscription_sonogong`) independent from the visible tab title;
- keep human labels free to change without changing identity;
- add compatibility mapping for current/legacy labels;
- add tests with the live current labels before changing production sheet generation;
- do not rename live tabs as the first fix unless parity impact is measured.

### P1 — Refresh AI Core / DevCenter observation evidence

DevCenter Data Hub evidence currently pins an older FreePass Data revision (`bd75b604...`). The audited FreePass Data head is five commits ahead and includes reviewed source changes, projection delivery idempotency and writer ownership hardening.

Required after P0 code changes:
- regenerate/re-evaluate Data Hub revision-bound receipt on the exact new head;
- refresh consumer/recovery evidence without hiding remaining IAM/backup HOLDs;
- register/update the FreePass Data Project Capsule so AI Core can resolve repository, SSOT, commands, deployment boundaries and blockers without rediscovery.

### Required execution discipline

- Do not perform production Firebase writer cutover, live sheet mutation, IAM change, deploy automation activation or RTDB reintroduction as part of this packet.
- Work in the owning repository for each concern. Do not copy project SSOT into AI Core.
- Make the smallest isolated changes and preserve exact revision evidence.
- Run repository checks/tests after each isolated change.
- Leave exact commit/test/result/remaining-HOLD evidence in this handoff and GitHub issue #24.

### Suggested implementation order

1. P0-A runtime fail-closed.
2. P0-B serving/build separation.
3. P0-C/P0-D ownership + binding hardening.
4. Cross-repo F01 authority/identity correction with tests.
5. Exact-head Data Hub receipt refresh.
6. Only after those pass: ERP.com shadow-read parity pilot.

## 6. Coordination rule

## 6. Coordination rule

### Local working copy — 2026-09-21

The integrated work is on `codex/local-runtime-baseline` in `C:\dev\freepass-data`. Resolve and record the
current HEAD at the start of every continuation; the baseline above is provenance, not a floating latest pointer.
See [Local development](LOCAL-DEVELOPMENT.md) for Windows setup, validation,
and the separate API/worker memory-store limitation. These branch changes are not a production rollout.
Before relying on any numbered PR mentioned in older sections, re-read its current state and head revision.

Before each new change:

1. read `docs/IMPLEMENTATION-STATUS.md`
2. read this file
3. verify current `main` revision
4. check open PRs/branches for overlapping work
5. make the smallest isolated change
6. leave an updated next-start-here note when the work packet ends

### 운영 사고 메모

- [2026-09-21 손오공 픽업구독 축소와 거짓 합격 방지](INCIDENT-2026-09-21-STALE-UPSTREAM-FALSE-PASS.md): 하류 `원자 → F01 → F86` 일치만으로 원천 정합성을 합격 처리하지 않는다. 현재 원천 관찰부터 차량번호·상태를 양방향 대조한다.

This file exists so another session can continue without re-discovering or re-creating the project.
# 2026-09-28 Iancar policy/source recovery

- (당시 기준 — 2026-10-04 폐기: 이안카 정본은 이안카 시스템이며 이 시트는 출처가 아니다) Source SSOT: `이안카_프리패스` tabs `이안카`, `이안카 재렌트`; 119 unique plates.
- F54 backup: Drive file `NEXT-START-HERE 백업 21(ID는 비공개 ai-ops 문서)`.
- F54 policy split: `RP031_S01..S04` = 5/10/15/25만원; matched inventory counts 62/35/18/4.
- Firestore apply run: `2026-09-27T16-37-05-835Z-766258c0-376b-4225-9691-f87303bb953e`; local private rollback evidence retained.
- Publication preparation/apply: GitHub Actions runs `36333911144` / `36333983363`.
- Readback: F01 `09.28 01:38 상품리스트 441대`, F86 `이안카 223대`; exact 119 source plates checked, policy-field errors 0.
- HOLD: six historical Iancar rows outside the 119-row current source remain source-absent and were not guessed or rewritten.
- `next_start_here`: merge or supersede the scoped ERP4 publisher branches only after reviewing `e6727ff0` and the production pin strategy; do not restore the old policy-field omission.
# 2026-09-28 기간별 상품 경제조건 — 청구·지급 수수료 / 보증금 산식

- 목적: 상품 Offer의 각 `termKey`마다 기간별 보증금 산식, 공급사 청구 수수료, 영업채널 지급 수수료를 명확히 보존한다.
- 대상: `work/freepass-data/period-economics-20260928`, latest `origin/main` 위로 rebase.
- 경계: Data는 계약 전 상품 기준표와 근거를 소유한다. 계약별 예외·확정액·VAT·인센티브·환수·청구/수금/지급 사건은 기존 Admin/정산 원장이 계속 소유한다.
- 변경: `Offer.internalEconomicsTerms`에 기간별 `depositCalculation`, `supplierBillingFee`, `channelPayoutFee`를 추가했다. Catalog Health의 `OFFER_ECONOMICS_COMPLETENESS`가 기간 누락·미확정·산식 불일치를 `BLOCKED`로 처리한다. 금액 상태, 계산식, 원천 참조를 분리하며 공개 ERP/화이트라벨 projection에는 노출하지 않는다.
- 검증: `npm run build` PASS, `npm test` 944 PASS / 12 SKIP, Sheets 24 PASS, read-runtime 5 PASS, shadow 10 PASS, dashboard 21 PASS, 내부 수수료 공개 비노출 회귀검사 PASS.
- 남음: 현재 기준 HEAD의 기존 `src/jobs/apply-iancar-policy-sync.ts` Firestore 직접 접근 때문에 `npm run check` 전체 묶음은 `check:data-access-boundary`에서 HOLD. 실제 상품 수수료 원천을 구조화하여 채우는 운영 write는 수행하지 않았다. Claude 독립 검토는 응답 없이 장시간 대기되어 UNAVAILABLE로 기록한다.
- next_start_here: `src/domain/catalog.ts`의 `OfferTermEconomics` → `src/application/resolve-offer-commercial-terms.ts`의 `auditOfferEconomicsTerms()` → `tests/offer-commercial-terms.test.ts`.

## 2026-09-28 청구·지급·예상수익 직접 결정 반영

- 목적: 공급사에서 받을 기준 수수료와 영업채널에 줄 기준 수수료를 같은 `termKey`에서 별도로 계산하고, 공급가액 기준 예상수익을 `청구 - 지급`으로 제시한다.
- 대상: `work/freepass-data/commission-margin-20260928`, base `34129457349f073306e081a1e7acd98ef31782c3`.
- 사용자 결정: 청구와 지급은 같은 상품·기간 기준을 사용하지만 서로 다른 금액/비율이다. 오플구독은 기간과 무관하게 공급사 청구 1,000,000원, 영업채널 지급 800,000원이다.
- 정본 수정: F80-F85 지급표가 아니라 ERP4 `lib/domain/settlement-fee-table.ts`가 코드 정본이고, F04 정산원장 `수수료표!A1:J180`은 그 사본이다. 정책 provenance를 이 구조로 교정했다.
- 변경: Kakao REFERENCE_ONLY 기간행에 `supplierBillingFee`, `channelPayoutFee`, `expectedGrossMargin`을 추가했다. 기존 `salesCommission`은 호환 alias로 유지한다. 표준 재렌트 12/24/36/48/60개월, 오토플러스, 스위치플랜, 아이카 정액 예외를 양쪽 계산하며 공급가액 기준 예상수익은 `청구 - 지급`이다. 손오공 구독·스타·아이카 1개월·퍼시픽처럼 정본이 사람 판단으로 표시한 규칙은 금액을 발명하지 않고 `COORDINATION_REQUIRED`로 둔다. 분납/일시납 시점 규칙도 정책 스냅샷에 포함한다.
- 검증: `npm run check` 전체 PASS — Vitest 971 PASS / 12 SKIP, Sheets 24 PASS, read-runtime 5 PASS, shadow 10 PASS, dashboard 21 PASS. 이후 F04 실조회 `수수료표!A3:J152` 150개 규칙을 다시 검산해 자동산출 122행·사람판단 28행·수치 불일치 0건을 확인했다. 모든 표준 공급사 코드×12/24/36/48/60개월 양쪽 금액과 오플·스위치·아이카 예외를 회귀검사한다.
- 남음: 신차 선출고는 차량가액과 선출고/매칭 구분이 입력에 있어야 자동계산할 수 있다. `RP034 마음카`는 F04 코드 정본에 규칙 행이 없으므로 통화 여부와 별개로 금액을 추정하지 않는다. Claude 독립 검토는 호출했으나 응답 없이 대기되어 `UNAVAILABLE`이며 PASS로 세지 않았다. Canonical write·ACTIVE release·운영 배포는 수행하지 않았다.
- next_start_here: F04 정본에 마음카 규칙이 추가되면 공급사 코드 `RP034` 회귀검사와 함께 반영 → 실제 상품 `Offer.internalEconomicsTerms` 적재 dry-run → 정산 소비자 대조.

### 2026-09-28 main 병합·운영 조회 활성화

- main/배포 revision: `20e83e2d5d1ec3b101bfa64388cb5b7a6ebc55a5`; Cloud Run `freepass-data-read-00013-cvq`.
- 운영 등록: Secret Manager `freepass-data-consumers` version 3에 기존 11개 등록을 보존하고 `kakao-ops`를 고유 token으로 추가했다. 권한은 `catalog-reference`, `settlement-ledger-read` 두 개뿐이다.
- 운영 readback: 인증된 `GET /v1/consumers/kakao-ops/catalog-reference` HTTP 200, schema `freepass-data.kakao-catalog-reference/v1`, projected 745, `REFERENCE_ONLY/HOLD`, commission digest 존재.
- 정산 readback: 인증된 `POST /v1/consumers/kakao-ops/settlement-ledger/read`에 존재하지 않는 exact code를 조회해 HTTP 200, schema `freepass-data.settlement-ledger/v1`, count 0, authority `FREEPASS_DATA_SETTLEMENT`, digest 존재를 확인했다.
- Google Sheet: F04는 게시 사본이며 이번 작업에서 셀을 수정하지 않았다. `수수료표!A3:J152` 150행을 읽기 전용 재조회하여 자동 122행·사람판단 28행·수치 불일치 0건을 확인했다.
- 배포 증거: GitHub Actions run `36369156521` PASS. 미인증 요청 403, 기본 ERP 인증 readback 200.
- next_start_here: Kakao Ops 운영 PC에는 Secret Manager의 token을 안전한 로컬 자격증명 경로로 주입하고, 응답의 `REFERENCE_ONLY/HOLD`를 유지한 채 기존 자체 수수료 계산을 제거한다.

# 2026-09-28 정산원장 소비자 읽기 계약

- 목적: FreePass Data 정산원장을 Admin, Kakao Ops와 명시적으로 등록된 소비자가 동일한 계약으로 안전하게 조회한다.
- 대상: `work/freepass-data/settlement-ledger-sync`, base `cc4c8e6`.
- 변경: `freepass-data.settlement-ledger/v1` 계약과 인증·감사된 `POST /v1/consumers/:consumerId/settlement-ledger/read`를 추가했다. `settlement-ledger-read` capability는 Admin workflow write 권한과 분리된다.
- 검색: 차량번호/정산코드/접수일/청구월 등 exact filter, 또는 `영업자+고객명` 동시 filter. 무필터/사람 단독 검색/100건 초과는 fail-closed다.
- 경계: 정산 사실의 기준은 `FREEPASS_DATA_SETTLEMENT`다. Admin은 승인된 업무 command를 수행하는 애플리케이션이며 별도 정본이 아니다. 소비 앱은 `settlement_rows`를 재계산하거나 두 번째 원장으로 복제하지 않는다. 미입력은 `null`이다.
- 검증: 최신 `origin/main` 병합 후 `npm run check` 전체 PASS. Vitest 962 PASS / 12 SKIP, Sheets 24 PASS, read-runtime 5 PASS, shadow 10 PASS, dashboard 21 PASS. Claude 독립 검토는 두 차례 응답 없이 대기되어 UNAVAILABLE로 기록한다. 운영 토큰 등록·배포·Kakao Ops 실제 호출은 다음 검증 단계다.
- next_start_here: `src/domain/settlement-ledger-view.ts` → `src/application/settlement-ledger-view.ts` → `src/api/consumer-gateway.ts` → `tests/settlement-ledger-view.test.ts`.
# 2026-09-30 공급사 재고 관리 기준

- 목적/변경: 사용자 지시로 직원의 공급사별 차량번호 기반 일일 관리 업무와 시스템 자동 대사·영구 등록대기 요구사항을 `docs/BUSINESS-DATA-CONNECTION-MAP.md`의 「공급사 차량 재고 정합성 관리」에 반영했다.
- 대상: 현재 origin/main 기반의 문서 변경. 기존 작업 폴더의 미커밋 문서는 보존했다.
- 검증: 관리 항목 6개, 0대/소규모 포함, 기본연령/하향 분리, 예외 담당자·기한, 원천 성공 시각과 수정 시각 분리, 승인 및 재조회 경계를 확인한다.
- 남음: 자동 관리 기능 구현·운영 데이터 수정·배포는 이번 문서 저장에 포함되지 않는다.
- next_start_here: 운영 pin `e6727ff04fcf98380701fa6360c36f313e0e321f`의 `scripts/ingest-supplier-to-firestore.mts` 임시 `tmp/등록대기.json` 경로와 `scripts/ingest-all-suppliers.mts`의 하위 로그 축약부터 검토하여 기존 SourceIngestionStore/원천 영수증 경계에 연결한다. 세 번째 저장 경로를 만들지 않는다.

## 2026-10-02 Iancar API photo deployment and publication

- Purpose: supplier API photo references -> canonical RP031 products -> ERP/white-label galleries and existing F01/F86 plate hyperlinks, without a new inventory/photo writer.
- Data code/runtime: `620c10f62874947ee012482cd8ef5c1b576b1c78`; deployment run `36952993173` SUCCESS, Cloud Run `freepass-data-read-00015-649`, private IAM preserved. Supplier secret is pinned server-side only. ERP deployed `10786a9`; final CI-only fixes continue on main (`53e1d90a57631bd0b67d9e9e44f42af3f807bfa6`).
- Publisher engine: immutable tag `iancar-photo-engine-20261002`, exact revision `fe3eccc0173cb581e71a5a963bb7f28d3715b14f`. The existing ERP5 workflow owns Sheet publication; schedule remains hourly, not a verified 15-minute inventory cutover.
- Source evidence: public products 109; fresh API photo capture `photos-f896cfbe-9c88-44db-b642-52d62ebdc8ac` observed 2026-10-02 01:55:39Z..01:58:32Z. 102 successful details: 50 nonempty lists / 2,249 photos, 52 empty lists; seven HTTP404 are unresolved, not zero/deletion. Earlier 52-car / 2,348-photo observations are superseded, not a fixed fleet count.
- Actual photo-only atom apply/readback: run `3a40956e-d168-41f8-b6b8-6dfbd068657d`, digest `b9567c2610101472e6ec8990f28d7866087ddbde3b1ead6ab3a391dac6ba549f`, 102 rows, inventory/price changes and deletes all zero. Typed originals and rollback evidence remain private. Empty lists preserve original photos; positive-to-zero restores owned originals rather than dead proxy slots.
- Actual rollback drill: one product / 50 photos, run `2fd462a4-b23b-4cfa-83cd-9c820494aab4`; typed backup, apply readback, restore plan and restore readback all verified before the full batch.
- Verification: Data build, architecture/access boundaries, 1,144 passing / 14 skipped tests; ERP typecheck/build and 102 public-contract cases passed. Independent Claude source review returned GO after correcting positive-to-zero and photo-only rollback drift. The later narrow Core-pin follow-up timed out and is not counted as a pass.
- Production readback: authenticated supplier-backed manifest for `***8128` returns 50; actual ERP white-label gallery shows 1/50 -> 2/50 and loaded images. All 50 nonempty products' first images eventually returned valid metadata-stripped JPEG; three initial 503s succeeded on bounded sequential recheck. This is representative-byte verification, not all 2,249 bytes or visual plate verification.
- Source caveat: first photo of `***8128` visually shows a different plate; next photo shows current `***8128`. Possible prior registration/photo history is not a proven wrong-vehicle conclusion. Supplier owns photo ordering/association; no silent photo substitution or OCR identity claim.
- Completed publication: canonical prepare `36953691942` SUCCESS; frozen snapshot `20261002021154956-c3085e59dae2`, captured `2026-10-02T02:11:54.956Z`, verified 109 public RP031 products / 50 proxy galleries / 2,249 URLs before apply. Exact ready-run ALL apply `36954572369` SUCCESS, including full atom/F01/F86 parity and plate-photo-link audits.
- Native Sheets readback: F01/F86 leading title `10.02 11:11 상품리스트 316대`, F86 supplier `이안카 109대`. All 50 expected RP031 photo links matched separately in F01 leading C, F86 leading C and F86 supplier D (150/150, zero discrepancies). Example `***8128`: F01 C177, F86 C169, supplier D68 -> `https://freepasserp.com/q/4ab2zndgcx`; exact supplier cell was re-read after browser inspection, unchanged. Real native F86 screen and the short-link product gallery were verified.
- Final ERP revision: `53e1d90a57631bd0b67d9e9e44f42af3f807bfa6`, Vercel status SUCCESS and production `/api/version` sha `53e1d90`; CI `36954202676` SUCCESS. Exact engine/Core receipt alignment guard passed; existing offline server-only shim is now used by the whitelabel regression runner, without changing application auth/runtime isolation.
- Remaining: seven source404 records and 52 empty API photo lists are not supplier website-absence proof; existing originals/identity/inventory/rates are retained. Representative old-plate photo requires supplier clarification. Admin receives absolute canonical photo URLs, but its rendered UI is not verified. No claim of all 109 vehicles having supplier photos or of a new 15-minute inventory/photo-metadata writer.
- next_start_here: use private typed backup run `3a40956e-d168-41f8-b6b8-6dfbd068657d` for audited photo-only rollback if needed; seek supplier clarification for unresolved IDs/representative history, then repeat fresh photo evidence -> expected-plan apply -> exact-ready canonical publication. Preserve unrelated dirty worktrees and all unresolved source rows.

### 2026-10-02 행 간격 교정
자동 행 높이가 긴 정책 때문에 과도해져 CLIP(자르기) + 21px 고정으로 복원한다. 원문과 정책값은 그대로 보존한다. 긴 내용은 셀 선택 후 수식 입력줄에서 확인한다. 최신 규격이 이전 WRAP/AUTO_FIT 지시를 대체한다.

### 2026-10-02 긴 원문 좌측 정렬
옵션·점검사항·세부 차명·사진링크·정책 설명 15열은 본문 좌측 정렬. 헤더 가운데, 숫자 오른쪽, CLIP과 21px 간격 유지. 원문 값 변경 없음.

### 2026-10-02 차량번호 사진 링크 복원
- 사진링크·정책코드 열은 삭제하지 않고 숨긴다. 공급사 원본과 대조한 110개 사진 연결을 차량번호에 복원. 공급사 원문 값 변경0, 종합210행 유지. 기존 사진 열 없는 공급사는 사진 열을 삽입하고 기존 차량번호 수식의 사진 주소3개를 보존했다.
- FILTER/HSTACK은 링크 메타데이터를 없애므로 종합은 A:G와 I:BV를 동일한 원문 projection의 CHOOSECOLS로 분리하고 H열의 직접 HYPERLINK 배열을 사용한다. BV 사진용 차량번호는 숨김 보조 열이며 종합 schema74열. 사진 없는 번호에는 링크를 만들지 않는다. 원본 번호와 사진 URI의 행별 일치, 전체 오류0, 빈 supplier를 검증한다. 최초 사진 열 추가는 명시적 migration 뒤 fresh metadata/header를 다시 읽는다.
- 실행기는 공급사 번호 문자열을 수식으로 바꾸지 않고 textFormat.link만 적용한다. 기존 번호 수식/리치텍스트는 보존, URL 충돌은 HOLD. 새 차량번호에 원문 링크를 붙여넣는 입력은 가능하지만 신규 사진 URL의 별도 자동 수집/writer는 미연결이다.
- Claude ANSWERED/exit0: 분리 배열 행 정합성과 hyperlink readback을 핵심 검사로 반영. 별도 전체 staging 탭 제안은 두 배열이 동일한 식을 공유하고 실측 row/link parity를 검증하므로 추가하지 않았다. 넓은 첫 검토의 REVIEW_TIMEOUT은 PASS로 계산하지 않았다.

### 2026-10-02 옵션 열 너비 축소
사용자 요청으로 입력시트 옵션 열을 857px에서 240px로 축소한다. 전체 종합·공급사 탭에 적용하며 CLIP, 좌측 정렬, 21px 행 높이, 원문값은 유지한다. 운영 F01/F86 너비는 바꾸지 않는다.

### 2026-10-02 회사명 표시 규칙
사용자 직접 지시로 입력된 행의 회사명은 탭 약칭 그대로 채운다. 회사명 이외 필드의 effective 값으로 입력 유무를 판정하고 0/false는 값으로, 빈 수식 결과는 미입력으로 본다. 빈 행과 회사명만 있는 행은 건드리지 않는다. 기존 공급사코드/법인 master의 권위는 바뀌지 않는다. 실행 전 동시 편집 재조회 대조, 210행 회사명 채움, 종합210행 및 회사명-탭명 불일치0, 나머지 원문 변경0, 사진 링크 변경0, 재계획 회사명 추가 수정0 확인. Claude ANSWERED/exit0의 빈 행·필드 마스크·동시 편집·재실행 검사를 반영했다. 새로 추가한 차량은 동일 실행기로 재계획할 때 회사명도 갱신하며 신규 자동 writer는 미연결이다.

### 2026-10-02 하허호식 정책 값 표시
- 하허호 원본 시트의 보험 표시를 직접 대조한 뒤 COMPACT_VALUES_PRESERVE_UNITS로 통일했다. 반복 항목명/콜론/줄바꿈을 빼고 원문 금액·비율·조건을 짧게 표시한다. 자차는 보상한도 / 수리비 비율 / 최소~최대 면책금, 개인/법인 범위와 한쪽만 있는 최소·최대는 짧은 의미 표기를 유지한다. 같은 화폐 단위만 범위 끝에 한 번 붙이고 금액 계산·환산은 하지 않는다. 전체 원천72항목 archive는 그대로 보존한다.
- 기존 이관값 변경은 rewriteImportedPolicyPresentation.runId를 명시하고 이전 셀 note의 원천 탭·행·코드 및 기존 verbose값이 fresh 원천과 정확히 맞을 때만 허용한다. 소유권/값 불일치는 HOLD. 새 값과 기존 note 및 전체 원문 설명을 atomic userEnteredValue,note mask로 쓴다.
- 공급사 원본16개를 metadata의 전체 행 범위로 재조회, source/destination 동시 변경 없음 확인 후173행의 설명 칸1207개를 교정했다. 표시 불일치0, 원문 설명 note 누락0, 나머지 값 변경0, 사진 링크 변경0, 종합210행/오류0, 재계획 추가 쓰기0. 기존 정책코드 없음33행은 그대로 HOLD.
- Claude ANSWERED/exit0: 비율 기준·최소최대·0/없음 구분·원문 보존·소유권 guard를 반영했다. 전체 항목명을 화면에 남기자는 의미 보존 문제는 사용자의 짧은 표시 지시에 맞춰 필요한 수리비/개인·법인/최소·최대만 유지하고 세부는 note와 archive에 보존했다. 단위/범위/소유권/재실행을 포함한 Sheets 테스트45개와 build 통과.


## 2026-10-06 정산 세션 Core / Ops 실제 활용 인계

- 목적 / 대상: 진행 정산을 유지하며 공통 규격과 기존 실행 도구를 연결. Core 9493878148448e304ed74d8d37daa9ce9fdf221c, Ops 853f95787dc0c0a80a35e49cb77f46b94d1565c3, Data c9c733dabaaf42cd38b310dc51e4b33f1fd5a369. Core AGENTS → WORK_READ_FIRST → AI_WORKING_STANDARD, Ops AGENTS → docs/README → PC 세션 규격과 Data AGENTS/이 인계 실제 읽음; academy READY. 문서별 SHA256은 기존 private 복구 영수증 coreOpsLearning에 보존.
- 적용: Sheets는 기존 gws 범위 조회/반영/되읽기, Data는 firebase-target + AdminWorkflowStore digest/감사, 수수료는 기존 공급사사실 append-only + source ingestion 재사용. 원문 보존과 계약별 예외 범위 유지. 접수 진행중 흰 배경 및 두 탭 Roboto 10pt는 native effectiveFormat 재조회 PASS.
- 요청 / 완료조건: B3Q 지휘통제실에 기존 정산 담당과 단일 active_owner 조정 및 기존 PR399/181/88 반영 검토 요청. 기존 확인 동선 담당의 산출근거 회신은 동일 건과 출처로 인수하고 Data/접수/영업자 projection 되읽기로 종결. 이 기록은 추가 고객/공급사 발송이나 운영 배포 승인 아님.
- 남음: 기존26건 사람 입력 출처 불명 충돌 정정은 승인대기. 현재 원격 조회 PR399 OPEN/UNSTABLE,181 OPEN/BLOCKED,88 OPEN/CLEAN; 미병합/미배포를 정산 완료로 표현하지 않음. RAW 수집은 소비 계산기의 자동 최신화 증거가 아님.
- next_start_here: 기존 private 영수증 dataCanonReview35/robotoWhitePresentation/coreOpsLearning → 지휘통제실 단일 담당 확인 → 최신 원본 및 기존 PR 게이트를 재조회 후 동일 작업선에서 계속. 새 정본·브랜치·DB·예약·프로세스 생성0.

### 2026-10-09 기간금액 main 통합 후 정산조회 v2

- 목적: 차량 기간별 금액·정책 수정 엔진을 main에 통합하고, 계약 정산 기록/계산/확정/실입출금 의미를 분리한다.
- 대상 revision: PR401 main26da1a7 뒤 PR403 main d91124304bd082d0654e0d3bd3f743864d84f6ee. 기존 work/freepass-data/reference-policy-context-20261009 작업선 이어감.
- 변경: 기존 gateway/projection/read store 재사용, opt-in viewVersion2와 독립 v2schema; v1schema 원형보존. READ-RUNTIME의 정산 v2 절이 조회 규격이다.
- 검증: PR403 CI core/canon PASS 및 main 재조회. 정산 확장은 build/schema/auth/API/한도/eligibility/부가세미상/이력·불변cash 회귀를 수행. 실제9월35행→34대상과 기존 월요약 IDs·공급가·VAT·총액 일치; 개인정보 원문은 TEMP private evidence에만 보관.
- 남음: 운영 read runtime 배포와 consumer 응답 재조회, 기간 정책 dry-run reviewed apply/릴리스 대사 별도. 계산/확정/과거 작성자 원천 필드 미상은 null. 은행 입출금 검증은 미확인.
- next_start_here: PR395 최신main을 같은 작업선에 합치고 최종 full check/독립검토/exacthead CI 뒤 정산v2 후속 PR을 순서통합. 운영별 권한 경계를 유지한다.

### 2026-10-09 원본 최신성 후속 패킷

- 대상 main: 정산 v2 PR404 a09d50c6cf13d58329542537d36971bed79f47f7. 동일 작업선에서 sourceFreshness 미검증 명시만 보강.
- 변경/검증: 기존 v2 응답에 sourceFreshness UNVERIFIED; v1 불변. READ-RUNTIME의 binding 패킷에 현재 사실/부족한 publisher owner evidence/정규화 dry-run과 drift 재조회 순서를 기록했다. sourceReceiptSyncedAt으로 최신 확정 금지.
- 남음/next_start_here: 실제 settlementRules 월요약 publisher의 immutable 파일·revision·원본 range/render/digest 규격·executor 영수증을 확인하고 해당 기존 writer로 dry-run. 새로운 writer/추정 timestamp/운영쓰기0.

### 2026-10-09 운영 실조회 정산 날짜 hotfix

- 배포 main2044416 read00016-266/Admin00005-p4n, 상품조회200/Admin원장200, 정산 v1/v2월조회503 billedAt timestamp21개. IAM/identity/기존Admin쓰기on불변.
- 변경: ISO timestamp→Asia/Seoul date adapter 및 v2 raw 날짜근거 보존. v1/v2 schema 유지, invalid date null. 날짜경계 회귀검증.
- 발행기: 기존 정산담당 실행영수증/명령에서 실제 rangeBT1000(defaultFORMATTED)와 JSON.stringify(values) SHA256을 회수. 과거영수증은 sourceDigest와일치/현재같은조건 원본은불일치. 운영원본 최신성HOLD유지, data/source쓰기0.
- next_start_here: hotfix fullCI/독립검토/main 뒤 기존 두 서비스 재배포 및 Kakao v1/v2 authenticated200/금액대사. source dryrun의491 raw차이는padding·신규행·수식·identity별 실제금액차이로 분류한 plan만 준비.

### 2026-10-09 운영 날짜 회귀 복구 종결 / 후속 금액 source HOLD

- main/배포: e0afae9 PR406, read00017-wk6(run37898833623)/Admin00006-jbk(run37898836852), 둘다SUCCESS READY traffic100.
- 검증:1698testsPASS/14skip, 독립CLI 중대지적없음, v1/v2월·단건200schemaPASS, root독립prod재조회일치. Kakao485상품3037기간필드/state누락0,2223수수료조건미확정. Admin기존workflow200, 무인증양쪽403,IAM/identity/write-mode보존.
- 남음: 원본 source실금액검토4건(row441/431/461/413), 표시정밀도3건분리. sourceFreshnessUNVERIFIED, 운영원장·금액·과거작성자write0. Canonical 정책일괄apply/Admin재발행별도승인필요.
- next_start_here: READ-RUNTIME 최종운영증거→private classified sourceplan(before원본/source/humanWritten)→지휘가4건scope/원본보존/금액차이판정. nullfee조건결핍은 해당원천규격/공급사근거를 확보한뒤같은engine으로dryrun한다.

### 2026-10-09 후속 기간금액 저장 전 재계산 / Claude 연결 재확인

- 목적/대상 revision: 기존 기간금액 작업선 유지, main `6faca67627a7df884587eb4294a5aa12d58a4fbe`에서 기존 recompute 실행기로 운영 Canonical 읽기만 수행. Academy data READY. 헌법 hash `4bd5be6d90fa5cbb4b5b7f38ada533a3de90b6f7725fab7c20bcaf85c0e27148`, curriculum hash `fec2b99ec070799db3593b599078c26e36b290a3e9c53917783a14d4b78ebde5`; 신규 자산 없음.
- 변경/검증: 기존 `recompute-offer-economics.ts --firestore` exit0, DRY_RUN/PLANNED/writes0. 저장 상품160개/568기간 중 최신 확정 정책 적용안은 수수료 KNOWN393→457, UNKNOWN111. 금액 변경73기간(빌린카54/웰릭스19), 정책·근거 포함 변경상품160개. 비공개 TEMP/period-economics-next-dryrun.json에 before-image 포함; planDigest `0ca0ad14b4703fb56afc7383d0d7530fd875eef6e6d472e52153f28ef09aea07`.
- 독립 검토: claude:status는 RESET_REACHED/available true였으나 실제 claude:review는 조직 Claude Code subscription 접근 제한, exit1/FAILED/CLAUDE_PROCESS_FAILED. 토큰 복구를 검토 성공으로 계산하지 않는다. 이번 Claude 의견·합의 없음; 기존 독립 CLI 검증과 운영 readback은 앞 기록대로 별도 유지한다.
- 남음: 신규 원천485상품을 Canonical160상품과 동일시하지 않는다. 기존 저장568기간 UNKNOWN111은 신차 subtype79/미지원기간30/보증금구간2. 운영 APPLY·ACTIVE 발행·원장 정정0; 원본 금액 검토4건은 별도 보존한다.
- next_start_here: 같은 비공개 plan과 최신 상품 revision/policy digest를 재대조하고 필수 독립 검토 및 해당 운영 저장 승인 경계를 확인한 뒤 기존 apply/readback 경로로 이어간다. UNKNOWN 근거 없는 금액을 만들거나 기존 정산 사람 입력을 덮지 않는다.

### 2026-10-09 무보증 기간별 조회·검색 보완 준비

- 목적/대상: main6faca676 기반 기존 reference 작업선, source parser/수집 담당 파일 변경0. READY/reuse COMPOSE_OR_EXTEND.
- 재현: 운영e0afae9 HTTP200, source175확인ZERO기간 중 listable·유효대여료34기간/31상품이 API와 정확키 일치. 나머지를 판매상품 누락이라고 세지 않는다. 원천무보증+양수보증금2상품은 충돌 UNKNOWN 보존.
- 변경: 기존 Kakao/internal AI builder가 approved Iancar 월/연거리 키와 freshness 검증기 재사용, sourceamount/note/ref/사유 보존. ZERO·기간·ANY_TERM/ALL_TERMS query 지원, 전체 기간 유지, 빈검색200/잘못된필터400/인증유지. 동일 source 기준 복합키2256행 추가 보존(3037→5293기간); 오래된 근거는 미확정.
- 검증: fullcheck1701PASS/14skip, 최종 관련116PASS. 지휘 독립116PASS 및 독립 Codex CLI exit0/중대지적0(코드검토, 자체 테스트 실행은 안 함). Claude 조직 접근FAILED는 별도 미통과이며 대신 PASS로 쓰지 않는다.
- 남음/next_start_here: 단일 PR의 정확head·CI·필수 검토 확인→main 통합 통제→허용된 read runtime 배포 및 query별 실제인증 재조회. 운영은 아직e0afae9, 새 검색 CUTOVER 아님. 원천 최신화·원장금액·경제조건APPLY·IAM 변경0. READ-RUNTIME 무보증 절과 TEMP source/API 정확키 증거를 사용한다.

### 2026-10-10 PR411 코드 통합 / 오래된 정책 draft 원문 보존

- 목적: 대표 직접 승인에 따라 기존 작업을 commit/push로 보존하고 검증된 비활성 운영 코드를 main에 통합한다. 운영 배포·DB 업무 쓰기·ACTIVE·IAM·consumer cutover는 이번 승인 밖이다.
- 대상 revision: main `17cb9d7e56bc03fa0c2be24d81428a73728d7df0`, PR411 runtime `e566b009fdf23d88b9c4c0fb9b4a2bae29b9d301`, emulator fixture `c9753fc7292e398e2f02fa09cf325cbd70e26f33`. PR414/415는 이미 MERGED이며 중복 병합하지 않는다.
- 변경: 기본 worker는 PREPARE/memory/persistentWrites0 후 종료. 명시적 실행은 기존 claim/source/lease/expiry 및 activation receipt 가드를 사용한다. --execute의 stage-only DONE 소실 반례와 로컬 콘솔 갱신을 수정했다. 최초 ACTIVE는 저장소에서도 승인된 claim/receipt/expected-null을 요구한다. 기존 emulator 다중 chunk fixture도 그 승인 계약을 지키게 수정했다.
- 검증: e566 전체 unit 1907 PASS/16 조건부 SKIP(병렬도2), architecture/31 schema/standards15/data-access/sheet/build/read-runtime/shadow/dashboard 통과. c975 다중 chunk 포함 Firestore emulator 6 PASS, 최초 무승인 거절과 delivery receipt 조회 확인. 높은 병렬도에서 runtime 5초 timeout이 발생했으며 저병렬 전체 재실행으로 구분 기록한다. exact final-head CI/독립 검토/merge 결과는 기존 PR411에서 확인한다.
- 보존: root의 COMMERCIAL 65줄/NEXT 9줄 draft는 원문·기존 index/worktree를 그대로 둔 채 기존 `codex/settlement-human-input-preservation`에 `9ce8e428e4bd8f562673505abd68c9ae82cad5c0` snapshot push. 오래된 정책을 현재 정책으로 main에 합치지 않는다. PR394 판정필요 draft는 별도 보존한다.
- 남음: 운영 인증/backup/readback/실행 승인 및 source/master 최신성/consumer 전체 연결은 HOLD. Kakao 기존 caller와 운영 read revision은 code merge로 바뀌지 않는다. 공급사·영업자 기존 코드는 임시 외부 식별값으로 보존하며 미래 코드 매핑 전제로 이력을 유지한다.
- next_start_here: PR411 최종 head/CI/ANSWERED 영수증/merge SHA를 확인하고, 별도로 승인된 운영 절차에서만 deployment·ACTIVE·writer·consumer 전환을 실행한다. 오래된 draft snapshot은 비교 자료이며 최신 SSOT가 아니다.
- 통합 독립 검토 후속: e566에서 로컬 콘솔 멱등 재시도의 releaseId 불변을 오류로 보던 반례를 수정했다. ACTIVE에 committed offer revision 이상이 있는지 검사한다. 기존 read-runtime smoke에 실제 HTTP 최초 요청/동일 재전송 200·같은 receipt·같은 ACTIVE 응답 회귀를 추가, 13 PASS. 코드와 테스트는 PR411 최종 head에서 확인한다.
- 2026-10-10 public runtime/logging: structured route_error value-free logging, freepass-data-public public-only entrypoint/reused workflow/plan digest 4953e6478c8fef947b002caa8778f791aa589db5c6b500a8a03137f5485d1e1c CODED; verified build/check:arch/check:standards/check:data-access-boundary/YAML/public+consumer gateway vitest PASS; no deploy/IAM/commit/push; next_start_here: before protected grant_public_invoker=true, recheck IAM diff and public 404 smoke.

## 2026-10-10 Vehicle UID 10-13 read-only planner: added zero-write plan/digest job, tests, and products-writer preservation audit; no apply code, commit/push/deploy none.


## 2026-10-10 승인 Drive 사진 원본 byte adapter (운영 OFF)

- 목적/정본: PR419 `2e72929ea32b5bbd160714a10937de2f0030d578`의 기존 ApprovedPhotoReader port를 구현한다. 사진 담당은 최종 head 경계 검증을 맡으며 원래 checkout은 수정하지 않았다.
- 재사용/변경: COMPOSE_OR_EXTEND, academy READY. 기존 `src/infra/erp5-compat-catalog-reader.ts`에 `createApprovedDrivePhotoReader`를 추가했다. 정확 fileId metadata/alt=media GET만 사용하고 Compute metadata service-account token의 drive.readonly scope를 사용한다. 사용자 ADC/gws, 폴더 탐색, 공유, writer, 신규 엔진 없음. 기존 공통 reader가 차량키/승인/해시/철회/캐시를 계속 판정한다.
- 검증: build, architecture, standards 33 schemas + 15 tests, data-access-boundary PASS. 전체 Vitest 2081 PASS/16 conditional SKIP; 후속 stream-limit fixture 추가 뒤 gateway 재검증 결과는 PR 기록을 따른다. SDK/transport 오류 원문은 고정 VEHICLE_PHOTO 오류로 정리하며 로깅하지 않는다.
- 남음: factory는 명시 호출만 가능하며 runtime 기본 주입 OFF. 실제 승인 refs 0건, 운영 폴더 ID와 Drive 읽기 권한 미승인. CODED/TESTED와 실제 원본 연결·DEPLOYMENT/CUTOVER를 구분한다. Drive/DB/Sheet/IAM/배포 실행 없음.
- next_start_here: PR419의 최종 commit/CI/Claude 결과를 확인하고 사진 담당이 독립 경계 검증한다. 별도 운영 승인 전 runtime 주입·photo_original_refs 입력·Drive 공유를 하지 않는다.

## 2026-10-10 인증된 전체 수집 원천 조회 scope

- 목적/정본: 대표의 수집 정보 있음/없음 구분. PR440 c61c0beb 기준 기존 통합 checkout에서 COMPOSE_OR_EXTEND/academy READY 후 기존 builder/gateway/schema/test를 확장했다. PR419 main30675ec, PR440 main01a7f0b 통합 완료; 후속 sourceScope 작업은 별도다.
- 변경: 기존 catalog-reference/internal-ai-reference에서 명시 sourceScope=COLLECTED와 등록 referenceSourceScopes grant가 함께 있을 때만 비판매·가격누락 원천을 반환한다. grant 없으면 원천 reader 호출 전에403, invalid scope400. 기본/public LISTABLE 범위는 그대로다. 원천 ID/임시 공급사 code/원문 상태와 판매가능 여부를 분리하며, 빈 조건은 HOLD+누락 reason이고 금액0으로 만들지 않는다.
- 조건 보존: sourceRecord.priceConditions는 원래 key/출처/기간/약정거리/원문 대여료·보증금 및 typed 상태와 두 fee축을 보존한다. 계산 불가능은 UNKNOWN/null, 원문0과 확정 ZERO는 별도다. 다른 raw 고객/비밀 필드는 내보내지 않는다. 유효 기존 priceTerms/정책명code/engineCc/출처/HOLD는 재사용한다.
- 검증: 현재 build, 관련214 tests, architecture, standards33 schemas+15 tests, data-access boundary PASS. 최종 cumulative suite/CI/Claude 및 금액 담당의 기존 private fixture 전수 대조는 후속 PR의 exact head에 기록한다.
- 남음: 운영 sourceScope grant/token 배포, 외부 Kakao/ERP caller, DB/Sheet/IAM/Drive/배포 변경 없음. CODED/TESTED와 실제 운영 전체 원천 조회는 구분한다.
- next_start_here: 최종 scope head의 권한 pre-read denial/default 불변/빈 조건 schema/HOLD/복수 원천/같은 term 회귀와 private 원천 대조를 확인한 뒤 코드 통합만 진행한다. 현행 RP 코드를 새 정본 identity로 고정하지 않는다.
- 2026-10-11 기간별 청구·지급 장부 설계: `docs/PERIOD-FEE-LEDGER-DESIGN.md` 작성(코드·운영쓰기·배포 없음); 재사용 판정은 기존 `internalEconomicsTerms`·#448 가격행 투영 재사용 + 차량별 일 박제 장부 `CREATE_NEW_JUSTIFIED`; next_start_here: 10-12 읽기 전용 계획기(`plan:period-fee-ledger`, 쓰기0, UID 없음 HOLD_NO_UID, public/settlement 차단 테스트) 구현 검증 후 apply PR은 별도 승인 전까지 만들지 않는다.

## 2026-10-11 PR465 상품 전체 직접 읽기 구현 후보

- 2026-10-12 수집 갱신 후속: 기존 수집 작업선 `98b89140`/`09c39bf`를 `8bc4d786`/`82c38a3f`로 인수하고 main PR481 `9fbf2608`을 충돌 없이 보존한 통합 head `b784c448`에서 검증한다. 운영 reader worktree는 clean detached `fbc00404`로 고정하며 개발 checkout으로 재사용하지 않는다. 새 writer/API/engine/정책 사전 없음.
- 실제 통합: PR482 exact `0b04df5b` Core38151859523/Canon38151859699 SUCCESS 뒤 main `d52e204e`에 2026-10-12 00:36 KST 병합. 새 dry-run38151951624 SUCCESS/쓰기0에서175원천·678기간/CHANGE19/HOLD156 및19행 before-image revision 불일치0/readback 일치 확인. 운영마스터00:37:02.822 조회→00:42:02.822 만료; 기존 계획은 만료하여 적용하지 않는다. 캡처·계획90초/증거저장37초/시작 준비38초이며 검증·백업 완료 시 유효시간이 소진됐다. 중복 초기 캡처 제거를 수집 역할의 기존 workflow 범위에 배정하되 적용 직전 live 원문 대조와 TTL은 보존한다.
- 후속 locale 문제: 같은 main JSON인데 기본 `localeCompare()`가 Windows ko-KR/서버 en-US로 달라 규격 digest `71dc38ee…`/`d953fe2c…` 불일치가 실제 재현됐다. 기존 stableValue 및 stableRecordSetDigest의 정렬을 producer en-US로 명시하는 최소 수정은 새 규격/서명/시각을 만들지 않는다. 원래 서버 digest와 정확 일치, locale 변경 회귀 포함 전체2457 PASS/18 conditional SKIP/build PASS. 독립 검토·최종 commit/CI 전에는 운영 완료로 세지 않는다. 차종 담당의26건 제원 대조 후보는8 VALID/18 HOLD이며 기존 VALID2의 모순도 발견되어 READY 숫자로 쓰지 않는다.
- locale 독립 검토: 범위 넓은 호출은 TIMEOUT/exit1이며 PASS 아님. 32줄 좁힌 재검토는 ANSWERED/exit0으로 POSIX/no-Intl/동등문자/ASCII-only 반례를 제시했다. 현재 실제 규격에는 한글 키가 있으며 명시 en-US 규격 SHA와 새 private plan digest 모두 원래 producer 값에 정확 일치한다. Linux Actions의 실제 Intl locale 및 대소문자·한글·동등문자 비교가 명시 en-US와 같은지 실행 회귀를 추가해 POSIX/no-Intl 가정에 의존하지 않는다. ICU 판본·동등문자 삽입순서 제약은 기존 한계이며 이번에 전역 byte-sort/tie-break로 과거 hash를 바꾸지 않는다. 정확 final-head producer CI 통과 전에는 병합하지 않는다.
- 변경: 기존 shared-sheet-daily manual apply가 성공한 main dry-run의 run/attempt/private generation/digest/source pin을 고정한다. 기존 capture와 시각은 불변이며 저장 직전에 시트·ERP 보충·정정·마스터를 새로 읽어 원문 의미/revision/신선도 불일치면 감사 쓰기 전 거부한다. 기존 ownership/head/entry revision/replay 검사를 read-only preflight로 옮겼다. 수동 적용 스위치 OFF와 기존 WIF/concurrency 보존.
- 검증/독립 의견: collector exact `09c39bf` 전체2451 PASS/18 conditional SKIP, 관련155 PASS/build/YAML/Bash/경계 PASS. 통합 code head `b784c448` root 전체2456 PASS/18 conditional SKIP/exit0, build/arch/data-access-boundary PASS. Claude 최종 assertLiveSharedSheetMatches 검토는 본문+ANSWERED+exit0 확인: capture 재사용·revision 변경 차단, 중대 반례 없음. 기존 전체 범위 검토에서 발견한 env 전달과 재조회 증거 문제는 수정했다. exact final-head CI/merge 증거는 후속 PR에서 별도 확인한다.
- 운영 상태: 기존 dry-run38148201370의 CHANGE19/HOLD156 계획은 만료되어 적용하지 않는다. 19행 중 실값·상태·판정근거6/근거 갱신만13, 상태 변경은 한 차량의 상품 ACTIVE→HOLD/차량 AVAILABLE→RESERVED; 대여료·보증금·수수료 직접 diff0. fee26건 중5 CHANGE/21 HOLD이며 최신 binding 부족으로 fee READY0. 과거19행 before-image는 보존하되 새 계획·새 revision 대조 없이 재사용하지 않는다. DB쓰기/IAM/manual switch/배포0; 자동 일괄 롤백 실행기는 없다.
- next_start_here: 정확 통합 PR 검증·main 반영 → 같은 main pin 새 dry-run → 변경 범위/원천/백업 재대조 → 운영 Firestore 적용의 직전 승인 → existing manual apply와 재조회. 차종 담당은21건 식별 충돌 원인을 기존 차종 기준 한 장으로 분리한다. AI-OPS PR146 실제 wrapper 후보는 조회 시험 완료이나 dirty owner 인수·운영 main 연결은 별도 미완료이며 완료로 세지 않는다.

- 후속 실제 실행(23:41~23:54 KST): PR465 main fbc00404에서 직접 CLI1776상품/175원천 재조회, native audit38147750358 및 writer guard SUCCESS. 이어 기존 shared-sheet-daily dry-run38148201370(main68c96649)에서 23:42:17 KST 원천12탭/175상품행·678기간 대사, CHANGE19/HOLD156/writerReady=true, capture/plan SUCCESS·applySKIP·DB쓰기0. private plan 고정 generation과19건 변경 전 binding/model/asset/product/offer 백업·재읽기, revision 불일치0/head·ownership 일치 확인. 자동 롤백 실행기는 없으며 승인 plan 적용 전 live 원천 동일성 재검증이 필요하다. 기존validator의 저장소 drift 검사가 공급사 live 원문 drift까지 보장한다는 설명은 철회한다.
- 후속 기간 선택 수정: 기존 금액 작업선 PR480, code15939346에서 기존 planner/transaction이 같은 fee-only selector를 사용하도록4기존파일 확장. 승인 Git/USER 정책 재사용, 새 DB policy 필수 gate/엔진/ledger writer 없음; 9예외 제외·125비선택기간 보존. 관련28/build PASS, exact15939346 전체2422 PASS/18 conditional SKIP. 실제26건은 CURRENT source binding 불일치로 READY0/쓰기0. main05443076 동시 read-runtime 변경은822a1db4에서 모두 보존해 결합했고 최종 PR480 exacthead CI/독립 검증 뒤에만 통합한다. next_start_here: 수집 담당의 고정계획+live원문 대조 경로 → 현재 binding 갱신 readback → 동일selector로 재계획/정확 운영 승인 → 저장 후 직접 조회. AI-OPS 기존 PR146 wrapper 실제조회 후보 결과도 별도 통합/재읽기하며 요청했다는 사실을 완료로 세지 않는다.

- 목적: 상품 전체를 온라인 Firestore에서 직접 읽는 기존 내부 소비처 진입점 확장. 대상 revision: merge base c968bbd2(operator 1dac5cf 결합), 기존 PR465 branch. 원본 저장소 dirty와 다른 역할 변경 보존.
- 변경: 기존 compatibility reader/application/job/test 확장. legacy/canonical/current-source 각 representation을 구분하고 검색·결측·저장 사진 참조·기간조건을 연결. 새 API/reader/계약/요율/DB쓰기/IAM/운영 배포 없음.
- 직접 조회 검토 revision: 813cacc1938dc4f589c0f9650525134ecc846374. 후속 main PR475/476 a109af00는 8587bae43fa3f3241ad6df49519393c81656ed78에서 import3개를 모두 보존해 통합했고 direct composition 함수 본문은 동일하다. 새 main 통합 head의 전체 시험/CI는 PR465 최종 영수증을 확인한다. 기존 등록 별칭/법인명 검색, 저장 경제조건 helper, options 사실, source grant 미지정/빈 범위의 source 읽기0, 별도 ledger 시점/digest를 보존한다. grant는 신뢰 서버의 기존 인가 결과 전달이며 Firebase 권한 발급이 아니다.
- 검증: 품질 역할이 정확 813cacc1에서 전체2415 PASS/18 conditional SKIP/실패0, build/arch/data boundary PASS와 전후 SHA·clean 일치를 확인했다. Core CI38147074116/Canon38147072688 SUCCESS. Claude 좁힌 최종 함수 검토34952 ANSWERED/exit0: 중앙 검증·source 범위·ledger provenance 중대 반례 없음. 앞선55087 timeout은 PASS 아님. 공백 입력 비대칭 참고 의견은 실제 compatibility selector의 trim 검증으로 반박했다.
- 실제 온라인 읽기: legacy1776/canonical160/568 canonical기간/source175를 서로 다른 표현 분모로 유지한다. 공급사명 검색에서 렌트존 legacy8/canonical4/source8, 손오공736/0/0, 이안카350/0/0, 아이언 및 아이언렌트카66/0/0, 오토플러스155/0/0, 웰릭스27/17/23 반환을 확인했다. 이는 저장 문서 수이지 실물 대수·판매가능 수가 아니다. 원천 RAW175/후보175/REJECTED138 및 제한6열 원문 누출0, 사진 승인 참조51의 저장 조회와 접근 NOT_CHECKED를 구분한다.
- 남음: ledger0, legacy↔canonical exactID offer연결0, 청구·지급 각각 KNOWN393/UNKNOWN175, 1개월35기간 양쪽 UNKNOWN. 수수료 재계산을 읽기 경로에서 하지 않는다. 1개월26건 fee-only private 증거는 실행불가/READY0이며 나머지9 공급사 특칙·정책 저장·현재 sourceRun 연결·비대상170기간 변경 위험을 별도 해결한다. CURRENT source 관측은 2026-10-10T22:00:12.027Z로 현재 시점 freshness가 아니다. 15분 스케줄 실제 capture/apply 및 각 플랫폼 운영 출력/cutover는 미검증; sourceFreshness UNVERIFIED, settlementConfirmation NOT_ASSESSED. DB/IAM/배포/스케줄 변경0.
- next_start_here: docs/READ-CONTRACT-DESIGN.md → 기존 readStoredConsumerProducts/--stored-products; 승인된 플랫폼 자체 Firestore credential로 같은 검색 계약을 연결하고 실제 화면·사진 readback을 확인한다. 운영 writer는 main guard 반영 뒤 native audit/실제 capture·apply·readback을 별도 확인하며 기존 미확인값을 0으로 채우지 않는다.

## 2026-10-19 차량 공개 사진 최대 50장 — C1010-36534510

- 최신 대표 정정은 차량당 최대 50장이다. 원본 배열·승인 기록은 보존하고, 공개 feed/manifest/승인 사본 수/ERP5 앨범은 기존 순서 앞 50장, 50장 미만은 전부 제공한다. 순번 50 이상은 읽기 전에 거절한다. 인증·감사·차량 결속·파일 검증·요청 제한·수집 writer는 바꾸지 않았다.
- Data PR748은 현재 main 변경을 보존해 병합했다(main 7145d2c714571cda1274c790395e1697e793a689). 실제 배포 소스는 운영 950053a747cbc8b629d4b10ba448260ead1de8fc에 사진 6파일만 더한 ac07ba00d33adf974f13e38a1764c7966bdbb884이며, 최신 main 전체를 운영으로 덮지 않았다. 관련 시험은 운영 소스 149 PASS, main 통합 150 PASS; build/architecture/Data Access boundary PASS다.
- 기존 deploy-read-runtime run39215873092 SUCCESS. freepass-data-read-00055-hjd Ready/100% traffic, image sha256:8f5be5e12efa3e01e8bd10eb6d9f8fbef8cfd09e808d4727e247b2c9e5a65286. 이전 00054-s6b/source950053/image1cc383 baseline을 검증한 단일 배포다. IAM denial 및 authenticated compatibility readback도 통과했다.
- 실제 인가된 photos-only manifest 표본133호6494는 HTTP200/count10, 같은 ERP5 API도10, 상류 photos/50은400이었다. 51/201개 fixture는 공개 API에서 정상50 반환하고 원본 불변을 검증했다. 별도 승인되지 않은 원본을 공개하는 근거가 아니다.
- ERP5 PR189/main8f7acaf4aacbf735a90d9cda4f6bc5f13e472316 운영 배포(dpl_DCrWB4qzjnqZ4s7YP5GcEmgAEmyD)와 호환된다. ERP5 전체924 PASS/216 build smoke PASS. 실차104허3046은 원본25=API25=앨범 마지막25/25 실제 사진 표시를 확인했다. 업무 원본 수정·삭제 및 수집 프로세스 변경은 없다. 기존 source/정산/사진 검증 HOLD는 이 표시 정책으로 해제하지 않는다.

## 2026-10-19 원117건 복구 — F05 연식 전달과 기존 검토 경로

- C1019-fdb7fa3f의 원래 분모는 계획 HOLD116 + 실행 중 FIXED_ECONOMICS_DIFFER1 = 고유 원천키117이다. 기존 operator gateway의 원71개 명령 영수증 조회에서70개 존재/1개 부재를 대조했다. 명단·RAW·차량번호·실제 금액은 Git 밖 비공개 Evidence에 보존한다. 원천 총량이나 HTTP200은 원117 완료 증거가 아니다.
- 실제 ERP5 `/api/catalog`는 기존 products를 Firestore로 읽는다. 기준 조회에서 원117 중 실번호63행과 기존 임시 FP 상품4행이 보였다. 번호 미정 상품을 누락 또는 확정 실물 차량으로 세지 않는다. 비공개/중복/정당 HOLD/이번 정정은 같은 원117키별로 분리해 후속 되읽기한다.
- F05 어댑터가 원문 연식을 기존 `raw.spec`에 전달하지 않아, 실제 가격이 반영된 상품의 빈 연식이 ERP5에서도 빠지는 원인을 확인했다. `SOURCE_CYCLE_F05_SOURCE_YEARS=1`과 기존 spec/source-identity 공급사 허용 목록을 함께 충족한 코드에서만, 기존 정상화기가 읽은 연식과 활성 마스터의 원문 차명·연식 유일 대조가 통과하면 `raw.spec.year`와 마스터 digest를 전달한다. 연식·등록 모순과 마스터 미연결은 RAW로 보존하고, 이름/판매 HOLD·기존값·계약 잠금·기존 계획 상한/백업/CAS/되읽기를 유지한다. 기본 off이며 다른 제원 또는 새로운 이름을 추정하지 않는다.
- 연식 허용은 이름 MATCH와 별개로 선택된 활성 마스터의 명시 연도 범위도 검사한다(기존 이름 대조기는 단일 후보의 범위 밖 연식을 허용할 수 있다). 실측된 서버 readAt의 약1.4초 미래 차이는 최대5초 안에서 실제 시간이 경과한 뒤 같은 검증기를 호출하며 봉인 시각·now·허용 오차를 바꾸지 않는다. 큰 시각 차이·멈춘 시계·변조 snapshot은 계속 HOLD다. 이 보완도 실제 대상의 매칭·운영 필드 반영을 대신하지 않는다.
- 현재 source-head 복구 PR755/main50ba1fc와 운영 활성화는 별개다. 기존 GitHub DAILY는 off, 수동 apply gate는 environment/repository 모두 미등록이지만 이미 시작된 회차의 완료를 기다린 뒤 같은 PC1 F05 task 한 개만 전환한다. 기존 RP031 실행·다른 PC·공급사 입력 원문을 덮지 않는다. 원16칸 입력 덮어쓰기 계획은 미적용이며 정제 대조 후보로만 보존했다.
- 검토 분담: 기존 PC3 Claude는 구현·운영 신선도와 실제 화면/소비를 검토하고, 모순·위험이 있는 사실 판정은 기존 PC1 gateway의 Gemini를 사용한다. 같은 자료는 기존 ANSWERED 영수증을 재사용한다. 이번 비식별 원문 모순 검토 Gemini receipt dcde9829-efbd-4fa1-a22c-75f57ba87d1c는 원문 보존·현재 마스터·PARTIAL 범위·개별 소비 대사를 채택했다. PC3 로컬 Gemini CLI 설치 확인과 PC1 gateway 실제 응답은 별개다. 새 AI 세션/중복 스케줄/독립 writer를 만들지 않는다.
- next_start_here: 원117 owner는 기존 ai-ops 연락실 #268 및 PC1 operator gateway로 old writer drain/같은 native task 전환을 확인한다. 연식 전달은 이 delta의 독립 검토·정확 CI 후 RP018 같은 검토된 기존 spec 공급사 허용 목록으로만 활성화하고, 실제 계획/제품 빈 연식/ERP5 상세·F01와 다음 무인 회차를 되읽는다. source head 성공과 원117 업무 완료를 구분한다. 아직 운영 연식 쓰기·원117 최종 완료는 미검증이다.

## 2026-10-19 원117 공급사 해석 — 등록된 단일 소유 탭

- 연식 활성화 안전 범위 보완: `SOURCE_CYCLE_F05_SOURCE_YEARS=1`과 기존 공급사 허용 목록 외에 `SOURCE_CYCLE_F05_SOURCE_YEAR_UIDS`의 검토된 정확 UID도 필요하다. 미설정/빈 목록은 연식 전달0이다. 실제 원천 연식과 기존 차량별 조회 근거가 다른 행을 발견했으므로 공급사 단위 일괄 활성화하지 않는다. 근거가 일치한 UID만 기존 빈칸 writer/CAS/잠금 보호로 처리하며 최초등록에서 연식을 만들지 않는다.

- 현재 등록된 공급사 코드가 정확히 하나인 입력 탭에서 회사명 셀만 비어 있으면 그 탭의 등록 소유자를 공급사 근거로 사용한다. RAW의 빈 회사명은 바꾸지 않고 `supplierCodeBasis=REGISTERED_EXCLUSIVE_TAB_OWNER`를 함께 보존한다. 회사 이름을 만들거나 과거 개별 시트로 fallback하지 않는다.
- 두 공급사가 쓰는 스타·빌린카·경진 같은 공용 탭의 빈 회사명, 알 수 없는 값이 들어 있는 회사명, 미등록/부재 탭은 계속 미확정이다. 기존 공급사+차량번호 중복·다중 공급사 격리, 상태·대여료·차종 마스터·공개 판단을 완화하지 않는다. 공급사를 알아도 물리 차량/차종 검증 HOLD는 그대로다.
- 원117의 한 행이 단독 공급사 탭에서 회사명 하나가 비어 원문 가격까지 기존 native 경로에서 빠지는 원인을 대상으로 한다. 관련267 PASS/1 기존 조건부 SKIP 및 build 검증은 코드 근거이며, 다음 source 회차의 해당 원키→새 안정 키→기존 상품 writer→ERP5/F01 되읽기 전에는 실제 해결로 세지 않는다. 원본 셀 쓰기·새 writer·새 스케줄은 없다.
## 2026-10-23 runtimeCli 밖 무인 쓰기 writer lease 관문

- 목적 / 대상 revision: `work/freepass-data/writer-lease-gates-20261023`, 기준 `2c2d9c41cc44a1435d181c0f85d693d7586c28bf`; 커밋·push 없음.
- 변경: 기존 `leaseConfigFromEnv`·`writerLeaseStore`를 조합한 기본 꺼짐 공용 관문을 추가하고, 사진 일일·사진 캐시·승인 사진 등록·AICA/Iron/손오공/이안카 RAW 적용·이안카 사진 적용/복원과 5분 source request 처리의 쓰기 전에 연결했다. 레인과 비쓰기 대상은 `WRITER-LEASE.md` 표에 고정했다.
- 검증: `npx.cmd tsc --noEmit -p .` PASS; `npx.cmd vitest run tests/writer-lease.test.ts tests/writer-lease-ensure.test.ts tests/iancar-photo-daily.test.ts tests/supplier-iron-capture.test.ts tests/sonogong-api-runtime.test.ts` 39 PASS; `node scripts/check-data-access-boundary.mjs` PASS.
- 남음 / `next_start_here`: Claude 독립 검토는 `CLAUDE_EXECUTABLE_PROBE_FAILED(EPERM)`로 UNAVAILABLE이며 PASS로 세지 않았다. 운영 env에서 각 레인을 claim하고 `WRITER_LEASE_ENFORCE=1`, `WRITER_LEASE_PC`를 켜는 일은 별도 운영 전환이다. 기존 dirty 문서 한 줄과 `_ipt.mjs`, `_ms.mjs`, `_why2.mjs`는 보존했다.

## 2026-10-28 RP004 지급=청구·역마진 차단·RP006 비정형 청구

- 목적 / 대상 revision: `work/freepass-data/payout-margin-guard-20261028`, 기준 `0d54833648eb6ca7f100c8a0a1c0dbc49ba2ae3c`; 커밋·네트워크·Firestore 읽기/쓰기 없음.
- 변경: RP004 지급을 같은 조건 청구 전액으로 바꾸고 무보증 500,000원 및 `ledger:2026-10-28-rp004-payout-equals-billing`을 연결했다. `precomputeOfferEconomics` 한 곳에서 지급>청구를 `UNKNOWN/PAYOUT_EXCEEDS_BILLING`으로 차단한다. RP006 재렌트 청구에도 12개월 이상 가장 가까운 짧은 표준 기간을 적용하고, 지급 박제 계획에 공급사별 `payoutExceedsBillingCounts`를 추가했다.
- 검증: 관련 10파일 370 PASS; 전체 Vitest 4,461 PASS/24 FAIL/19 SKIP이며 24건은 샌드박스 자원·권한(`uv_os_get_passwd ENOMEM`, 사용자 홈/jq 권한, bash timeout/로컬 서버 기동) 실패다. `npx tsc --noEmit -p .`, Data Access boundary, Architecture boundary, `git diff --check` PASS.
- 남음 / `next_start_here`: Claude 독립 검토는 `CLAUDE_EXECUTABLE_PROBE_FAILED(EPERM)`로 UNAVAILABLE이며 PASS로 세지 않았다. 전체 시험의 환경성 24 FAIL은 권한·자원이 허용된 동일 revision 환경에서 재확인한다. 제품 규칙 관련 알려진 실패는 0건이다.

## 2026-10-30 source fee lineage 실행 간 재사용

- 목적 / 대상 revision: `work/freepass-data/fee-lineage-dedupe-20261030`, 기준 `6b5d1802ca9f2c04d1709eadf8989f8f512704ea`; 커밋·네트워크·Firestore 접근 없음.
- 변경: source fee ID에서 run/candidate 시각 의존성을 제거하고 입력·정책·fee engine 의미 버전에 결속했다. 최초 run 메타와 value digest를 보존하며, 메모리/Firestore 포트에 fee 전용 CREATED/REUSED ensure와 ID 직접 조회를 추가했다. 새 reader 우선·옛 run 문서 폴백, 현재 RAW 출처 재구성, 신규분/필요 fee 전체의 분리 무결성 검사를 적용했다. 일반 lineage 중복 거부는 유지했다.
- 검증: 핵심 4파일 356 PASS; 확장 source/ingest 계열 801 PASS/2 환경 FAIL/1 SKIP. 환경 실패 2건은 무관한 `iancar-source-capture` 자식 프로세스의 `uv_os_get_passwd ENOMEM`이며 해당 파일 나머지 10 PASS. `npx.cmd tsc --noEmit -p .`, Data Access boundary, Architecture boundary, `git diff --check` PASS.
- 남음 / `next_start_here`: 전환은 `docs/READ-RUNTIME.md`대로 새 reader를 먼저 배포한 뒤 writer를 전환한다. COMPLETED run에는 소급하지 않고 정책/engine 변경 뒤 새 capture에서만 새 ID를 만든다. 운영 배포·실 Firestore 비용 측정은 이번 범위 밖이며, Claude 검토는 네트워크 금지로 실행하지 않았다.


## 2026-10-31 신차 견적 제조사 대조 — 기아 공식 파서 정정

- 사용자 범위: 제조사 모델/파워트레인/세부트림/옵션/색상/가격을 정확히 유지하고 웰릭스·카매치와 대조. Estimate에 별도 차량 master를 만들지 않고 Data 원래 파서를 수정했다.
- 기준 main: 5de2f5ec4b6cf9550178e045b903b1076b9df2a6. 겹치는 공식 가격 파서 PR 검색 결과 없음. 작업선 work/feature/official-price-parser-hardening, 구현 커밋 411414f.
- 원문: https://www.kia.com/kr/vehicles/sorento/price, 2026-10-31 읽기, 원문 표시 The 2027 Sorento / 2026-10-01 기준. HTML SHA256 39415974d32dd13809521012e0aabeb7feeda4f28f6db95d8811addee9991e81. 기존 KiaOfficialPriceParser를 직접 호출한 메모리 점검이며 운영 RAW 적재/정본 승격은 실행하지 않았다.
- 발견/정정: 전체 페이지를 첫 파워트레인으로 묶던 처리를 공식 tab-label/tabpanel 연결로 분리. 반응형 트림 선택 메뉴에서 다음 가격을 잘못 줍던 문제를 차단. 숫자로만 된 가격 줄을 옵션 이름으로 분리하던 splitOptionPrice 오류 수정. 하이브리드 세제혜택 전/후 가격을 구분하고 후 가격을 basePrice로 사용하며 전/후 근거를 선택 필드로 보존. parserVersion 1.2.0 → 1.3.0. 기존 ACTIVE release나 과거 parser 자료는 덮어쓰지 않았다.
- 실제 원문 되읽기: 정정 전 24개 오분류/중복 후보 → 정정 후 3개 파워트레인 × 5개 트림 = 15개. 숫자 이름 옵션 0. 가솔린/하이브리드2WD/하이브리드전자식4WD 분리. 2WD 프레스티지 전40,630,000/후39,630,000원 구분 확인. 이 한 페이지의 파싱 확인이며 전 제조사/전 차종 전수 일치 판정은 아니다.
- 테스트: vehicle-master-source-parser / vehicle-master-source-parse-persistence / vehicle-master-source-capture 총 13 PASS, diff-check PASS. 실행 환경 외부 tsx/vitest를 사용했다. 전체 Data build/전체 suite는 실행하지 않았다.
- next_start_here: 기존 source capture → ingest/parse → canonical 승격 경로에서 parser1.3.0을 사용해 원문 lineage/가격 기준/옵션 배타·선행조건을 검토한다. 현대·제네시스 공식 자료, 운영 활성 Estimate master 전수 대조와 소비처 실제 조회는 미검증. Estimate에는 원본 출처/배타·선행/가격을 비교하는 읽기 전용 감사기와 제휴/표준 추정 비교를 연결했다.

### 2026-10-31 Estimate recovery execution boundary

PR #837 merged; writer deployment run 41253935103 passed with artifact writes OFF. Recovery run 41254048398 stopped before any source capture: existing deployer lacks `run.jobs.get`. No IAM changes were made. Recovery now uses a separately named **private Cloud Run service builder**, within the existing authorized service deployment mechanism, with the existing writer runtime identity. It exposes health only and runs the bounded recovery once per process; the consumer/read serving plane has no publication hook. Min instances 0, max 1. Exact manufacturer fingerprint, source witnesses, initial-release-only scope and transaction CAS remain mandatory. Actual master availability must still be verified on the public consumer contract; service readiness alone is not publication proof.

### 2026-11-01 데이터 전용 — 제조사 목록과 견적 준비 상태 구분

사용자 최신 지시: UI·UX는 사용자/Claude 담당, 여기서는 데이터만 처리한다. `inspectOperationalEstimateSource`의 읽기 전용 summary에 `manufacturerInventory`를 추가했다. 운영 중인 동일 vehicle_master/vehicle_trim_master/new_car_trim snapshot에서 제조사별 master/model/trim 수, retired 수, new-car product 수, exact link 수, review-ready/HOLD 수와 사유를 집계한다. 카탈로그에만 있는 제조사도 남기되 견적 가능으로 승격하지 않는다. 제조사명이 빠진 행은 null로 별도 집계하고 상품명/ID로 추정하지 않는다. summary에는 차량명/상품키/가격을 노출하지 않는다.

검증: operational reader/readiness12개, TypeScript build, architecture/data-access boundary PASS. 데이터/권한/UI write 0. 실제 운영 수치는 main 병합 후 기존 read-only audit workflow 재실행으로 확인한다. 이것은 목록과 준비 상태 진단이며 ACTIVE 발행이나 #839 권한 문제의 해결을 의미하지 않는다.

### 2026-11-01 기본 트림 가격 우선 — 기아 트렌디/LPG 렌터카 원본

사용자 우선순위: 세부 모델/파워트레인/세부 트림의 기본가격 먼저 정확히, 그 뒤 옵션/색상. UI 수정 없음.

실제 K5/K8 공식 /price/rent 원문을 확인하면서 기존 KiaOfficialPriceParser가 트렌디·LPG와 /price/private|rent 경로를 처리하지 못하는 누락을 확인했다. parser1.4.0에서 해당 관측 구조를 처리한다. 모델명은 공식 HTML의 유일한 vehicleName 선언을 우선 사용하되 서로 다르면 UNKNOWN으로 보존한다. 면세는 URL로 추정하지 않고 ‘렌터카/장애인 전용 가격은 면세가격임’ 원문이 있을 때만 MANUFACTURER_RENTAL_TAX_EXEMPT_SALE_PRICE로 기록한다. 근거가 없으면 경고를 남긴다. 원본/정규화 자료의 기존 source persistence lifecycle을 사용하며 현재 master/ACTIVE/요금은 바꾸지 않는다.

검증: source parser+parse persistence12개, TypeScript build, arch/data-access boundary PASS. 실제 원문 replay에서 2027 K5트렌디25,170,000/프레스티지27,840,000, K8프레스티지35,910,000/노블레스39,550,000을 정확히 확인했다. 이 네 기본가격 확인은 옵션/색상 검증이나 운영 제공 완료가 아니다. 원문/SHA/파서버전/결과는 shared/estimate-recovery/manufacturer-base-prices/kia-rental-base-price-checks.json에 보존했다.

기아10차종 기본 configurator 원본191개는 별도 관측 자료다. rent페이지와 같은 rcCode의 기본 configurator를 호출하면 일반판매16/20개가 다시 나오는 것이 확인되어 그36개를 렌터카 신규 트림으로 세지 않는다. 렌터카 가격은 위 실제 rent HTML의4행으로 확인한다. 모든 원본은 permanent identity/세제기준 정합 검토 후에만 발행한다. Data #839의 실행 권한 문제는 그대로 남아 있다.

## 2026-11-01 Estimate 실제 가격 대조 후 현재 운영ID 읽기 검토

기존 ERP5 read-only audit의 수동 입력 estimate_identity_review=true일 때만 기존 원자 snapshot/동일 reader에서 identity/base-price allowlist를 추가 출력한다. 기본 scheduled summary에는 상세값을 넣지 않는다. 임의 필드/연락처/자유문/옵션 원문은 제외하고 정확 ID·updateTime·입력digest·원문 scalar만 유지한다. 출력은 notCanonicalPublished/canIssueQuote=false이며 release발행이나 별도 저장/쓰기를 허용하지 않는다. 기존443개 가격대조를 실제 운영525개 상품 및 vehicle_master/vehicle_trim_master와 연결하기 위한 읽기다. 로컬14검사/build/architecture/data-access-boundary 결과를 확인 후 PR CI/수동audit를 실행한다. 전용 master 복구서비스 권한 blocker는 이 읽기변경으로 우회하거나 해결됐다고 주장하지 않는다.

## 2026-11-01 Estimate 실제 operational 부모 참조 수정

실제 수동 읽기 전용 감사41264941423 SUCCESS, sourceReadAt=2026-11-01T02:25:34.816Z. 현재 master1872/trim2106/newCar525. 2027 Ray의 영구 trim_row_key는 긴 과거 namespace를 유지하지만 저장된 master_id는 mf-002.md-058.sm-tam이다. 기존 recovery preset이 namespace 앞부분을 부모 문서ID로 가정하던 오류를 수정했다. 실제 FK·차종·물리 사실·명시적2027년·powertrain_seq1로 검증하고 identity 표를 이관하거나 같은 이름의 부모를 만들지 않는다. powertrain 투영ID는 영구 row namespace를 보존하고 modelYear 투영ID는 실제 부모와 명시적2027년에 연결한다. 실제 감사의 두 트림은 수정한 순수 identity 검사 통과; 관련19검사/build/architecture/data-access 통과. 원본 facts fingerprint/432조합/증거 보존/발행CAS/전용서비스 경계는 유지한다. 운영 발행 성공을 뜻하지 않으며 비공개 recovery service 권한 조치는 여전히 필요하다.
