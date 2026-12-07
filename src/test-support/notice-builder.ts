import { extractDay } from '@/utils/extract-awards';

/**
 * A one-notice day file with one contract and one winner party, shaped as the
 * feed writes it. `notice`, `lot`, `contract` and `winner` replace or add
 * fields at their level.
 */
export const noticeWith = ({
  party,
  noticeType = 'pil-award',
  winner = {},
  contract = {},
  lot = {},
  notice = {},
}: {
  party: Record<string, unknown>;
  noticeType?: string;
  winner?: Record<string, unknown>;
  contract?: Record<string, unknown>;
  lot?: Record<string, unknown>;
  notice?: Record<string, unknown>;
}) => ({
  identifier: '11111111-1111-4111-8111-111111111111',
  procurementProcedureIdentifier: '22222222-2222-4222-8222-222222222222',
  noticeType,
  formType: 'result',
  clonedFrom: null,
  organizationData: { name: 'Rīgas dome', identifier: '90011524360' },
  lots: [
    {
      id: 1,
      result: { decisionDate: '03/02/2025' },
      contracts: [
        {
          id: 2,
          status: 'active',
          url: 'https://www.eis.gov.lv/EKEIS/Supplier/Procurement/1',
          winners: [
            {
              id: 3,
              tenderValue: 1000,
              winnerBusinessParties: [{ countryCode: 'LVA', ...party }],
              ...winner,
            },
          ],
          ...contract,
        },
      ],
      ...lot,
    },
  ],
  ...notice,
});

/** The ten side facts of the procedure and the contract, each stated, for `noticeWith`. */
export const ALL_FACTS = {
  notice: {
    procedureLegalBasis: ' pil-over ',
    cpvType: '39298000-7',
    tenderingProcess: { procedureType: 'neg-wo-call', directAwardJustificationCode: 'urgency' },
    procurementProject: { mainNatureType: 'works' },
  },
  lot: {
    criterion: [
      { winnerCriterionType: 'quality', winnerCriterionOnlyPrice: false },
      { winnerCriterionType: 'price', winnerCriterionOnlyPrice: true },
    ],
    tenderingProcess: {
      receivedSubmissionsStatistics: { receivedNumberOfOffers: 1 },
      frameworkAgreement: 'fa-wo-rc',
    },
  },
  contract: {
    conclusionDate: '05/02/2025',
    durationStartDate: '10/02/2025',
    durationEndDate: '09/02/2030',
  },
};

/** What a row holds for `ALL_FACTS`. */
export const ALL_FACTS_READ = {
  procedureType: 'neg-wo-call',
  legalBasis: 'pil-over',
  directReason: 'urgency',
  nature: 'works',
  cpv: '39298000-7',
  priceOnly: true,
  lotFramework: 'fa-wo-rc',
  concluded: '2025-02-05',
  contractStart: '2025-02-10',
  contractEnd: '2030-02-09',
};

export const rowOf = (options: Parameters<typeof noticeWith>[0]) =>
  extractDay({ notices: [noticeWith(options)], day: '2025-02-04' }).awards[0];

export const partyRow = (party: Record<string, unknown>) => rowOf({ party });
