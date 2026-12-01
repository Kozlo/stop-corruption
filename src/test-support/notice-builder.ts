import { extractDay } from '@/utils/extract-awards';

/** A one-notice day file with one contract and one winner party, shaped as the feed writes it. */
export const noticeWith = ({
  party,
  noticeType = 'pil-award',
  winner = {},
  contract = {},
}: {
  party: Record<string, unknown>;
  noticeType?: string;
  winner?: Record<string, unknown>;
  contract?: Record<string, unknown>;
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
    },
  ],
});

export const rowOf = (options: Parameters<typeof noticeWith>[0]) =>
  extractDay({ notices: [noticeWith(options)], day: '2025-02-04' }).awards[0];

export const partyRow = (party: Record<string, unknown>) => rowOf({ party });
