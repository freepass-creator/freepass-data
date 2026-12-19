import { describe, expect, it } from 'vitest';
import { auditVehicleNameReferenceParity } from '../src/application/vehicle-master-reference-parity.js';

describe('vehicle master reference naming parity', () => {
  const referenceRows = [
    { maker: '제네시스', model: 'G80', subModel: 'G80', yearStart: '2016-07', yearEnd: '2020-03' },
    { maker: '기아', model: 'K3', subModel: '올 뉴 K3', yearStart: '2018-02', yearEnd: '2021-04' },
    { maker: '기아', model: 'K5', subModel: 'K5 DL3', yearStart: '2019-11', yearEnd: '2023-10' },
    { maker: '기아', model: '니로', subModel: '니로', yearStart: '2016-03', yearEnd: '2021-12' },
  ];

  it('keeps exact Encar/F03 labels including approved codes', () => {
    const report = auditVehicleNameReferenceParity({
      referenceRows,
      masterRows: [
        { id: 'k5', maker: '기아', model: 'K5', subModel: 'K5 DL3', generationCode: 'DL3' },
      ],
    });
    expect(report.status).toBe('PASS');
    expect(report.counts.exactMasters).toBe(1);
  });

  it('finds G80 DH and 올 뉴 K3 BD as safe suffix-drift candidates', () => {
    const report = auditVehicleNameReferenceParity({
      referenceRows,
      masterRows: [
        { id: 'g80-dh', maker: '제네시스', model: 'G80', subModel: 'G80 DH', generationCode: 'DH', yearStart: '2016', yearEnd: '2020' },
        { id: 'k3-bd', maker: '기아', model: 'K3', subModel: '올 뉴 K3 BD', generationCode: 'BD', yearStart: '2018', yearEnd: '2021' },
      ],
      productRows: [
        { id: 'p1', plateNumber: '11가4970', maker: '제네시스', model: 'G80', subModel: 'G80 DH' },
      ],
    });
    expect(report.status).toBe('FAIL');
    expect(report.issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ entityId: 'g80-dh', code: 'GENERATION_CODE_SUFFIX_DRIFT', suggestedSubModel: 'G80' }),
      expect.objectContaining({ entityId: 'k3-bd', code: 'GENERATION_CODE_SUFFIX_DRIFT', suggestedSubModel: '올 뉴 K3' }),
      expect.objectContaining({ entityId: '11가4970', code: 'PRODUCT_USES_DRIFTED_MASTER_NAME', relatedMasterId: 'g80-dh' }),
    ]));
  });

  it('holds a stripped name when its production window does not match', () => {
    const report = auditVehicleNameReferenceParity({
      referenceRows,
      masterRows: [
        { id: 'niro-sg2', maker: '기아', model: '니로', subModel: '니로 SG2', generationCode: 'SG2', yearStart: '2022', yearEnd: '현재' },
      ],
    });
    expect(report.issues).toContainEqual(expect.objectContaining({
      entityId: 'niro-sg2',
      code: 'GENERATION_CODE_SUFFIX_TIME_MISMATCH',
      severity: 'HOLD',
      suggestedSubModel: null,
    }));
  });

  it('does not call a master absent from the partial reference an error', () => {
    const report = auditVehicleNameReferenceParity({
      referenceRows,
      masterRows: [
        { id: 'historical', maker: 'BMW', model: 'M3', subModel: 'M3 E46', generationCode: 'E46' },
      ],
    });
    expect(report.status).toBe('PASS');
    expect(report.counts.outOfReferenceScopeMasters).toBe(1);
  });

  it('holds a product that remains stale after its master name was repaired', () => {
    const report = auditVehicleNameReferenceParity({
      referenceRows,
      masterRows: [
        { id: 'g80-dh', maker: '제네시스', model: 'G80', subModel: 'G80', generationCode: 'DH', yearStart: '2016', yearEnd: '2020' },
      ],
      productRows: [
        { id: 'p1', plateNumber: '11가4970', maker: '제네시스', model: 'G80', subModel: 'G80 DH' },
      ],
    });
    expect(report.issues).toContainEqual(expect.objectContaining({
      entityId: '11가4970',
      code: 'PRODUCT_REFERENCE_NAME_MISMATCH',
      severity: 'HOLD',
    }));
  });
  it('2027년식이 2022~2026 세대로 정리돼 있으면 확인 필요로 올리고, 맞는 세대가 하나면 제안한다(읽기 전용)', () => {
    const masterRows = [
      { id: 'sp2', maker: '기아', model: '셀토스', subModel: '더 뉴 셀토스 SP2', generationCode: 'SP2', yearStart: '2022', yearEnd: '2026' },
      { id: 'sp3', maker: '기아', model: '셀토스', subModel: '셀토스 SP3', generationCode: 'SP3', yearStart: '2026', yearEnd: '현재' },
    ];
    const productRows = [
      { id: 'a', plateNumber: '00가0001', maker: '기아', model: '셀토스', subModel: '더 뉴 셀토스 SP2', modelYear: 2027 },
      { id: 'b', plateNumber: '00가0002', maker: '기아', model: '셀토스', subModel: '더 뉴 셀토스 SP2', modelYear: '2026' },
      { id: 'c', plateNumber: '00가0003', maker: '기아', model: '셀토스', subModel: '더 뉴 셀토스 SP2' },
      { id: 'd', plateNumber: '00가0004', maker: '기아', model: '셀토스', subModel: '셀토스 SP3', modelYear: 2027 },
    ];
    const report = auditVehicleNameReferenceParity({ referenceRows: [], masterRows, productRows });
    expect(report.issues).toEqual([expect.objectContaining({
      entityId: '00가0001', code: 'PRODUCT_MODEL_YEAR_OUTSIDE_GENERATION', severity: 'HOLD',
      expectedSubModels: ['셀토스 SP3'], suggestedSubModel: '셀토스 SP3', relatedMasterId: 'sp2',
    })]);
    // 연식을 안 주면 기존 출력과 같다(점검 대상 아님)
    const without = auditVehicleNameReferenceParity({ referenceRows: [], masterRows, productRows: productRows.map(({ modelYear: _y, ...row }) => row) });
    expect(without.status).toBe('PASS');
  });
});
