import { describe, expect, it } from 'vitest';
import { noticeWith } from '@/test-support/notice-builder';
import { noticeSchema } from '@/utils/notice-schema';
import { personTexts } from '@/utils/person-texts';

const wonBy = (name: string) =>
  personTexts({
    notices: [
      noticeSchema.parse(
        noticeWith({
          party: { isNaturalPerson: true, name },
          contract: { title: 'Nodarbības, 2. grupa' },
          lot: { name: 'Nodarbības skolā' },
          notice: { name: 'Nodarbības novadā' },
        })
      ),
    ],
  });

describe('the texts that may name a person who won', () => {
  it('are the title, the lot’s name and the procurement’s, whatever the numbers and signs', () => {
    const { isPersons } = wonBy('Jānis Paraugs');
    for (const text of ['Nodarbības 1. grupa', '„Nodarbības” skolā', 'NODARBĪBAS NOVADĀ']) {
      expect(isPersons(text), text).toBe(true);
    }
    expect(isPersons('Nodarbības ciemā')).toBe(false);
  });

  // Made-up names, one for each way the letter before the ending changes.
  it.each([
    ['Jānis Paraugs', ['Jāņa darbnīca', 'Paraugam', 'J. Parauga darbnīca']],
    ['Lapsītis Uģis', ['Lapsīša darbnīca', 'Uģa darbnīca']],
    ['Zariedis Osis', ['Zarieža darbnīca', 'Oša darbnīca']],
    ['Līga Paraudziņa', ['Līgas darbnīca', 'Paraudziņai']],
  ])('are any with a name of %s in another case', (name, texts) => {
    const { isPersons } = wonBy(name);
    for (const text of texts) expect(isPersons(text), text).toBe(true);
  });

  it('are not a longer word that begins as a short name does', () => {
    expect(wonBy('Līga Paraudziņa').isPersons('Līgums par siena piegādi')).toBe(false);
    expect(wonBy('Jānis Paraugs').isPersons('Piegāde janvārī')).toBe(false);
  });

  it('are none where no person won', () => {
    const notice = noticeWith({ party: { name: 'SIA "Paraugs"', companyId: '40000000001' } });
    expect(personTexts({ notices: [noticeSchema.parse(notice)] }).isPersons('Paraugs')).toBe(false);
  });
});
