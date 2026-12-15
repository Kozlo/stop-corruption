import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProcedureDiagram } from './procedure-diagram';
import { en } from '@/lib/i18n/en';

describe('ProcedureDiagram', () => {
  it('pairs each kind with the words the list shows for it', () => {
    const { container } = render(
      <ProcedureDiagram
        text={en.about.marks.procedure.diagram}
        shown={{
          direct: en.awards.table.procedureDirect,
          unstated: en.awards.table.procedureUnstated,
        }}
      />
    );
    const terms = [...container.querySelectorAll('dt')].map((term) => term.textContent);
    const shown = [...container.querySelectorAll('dd')].map((value) => value.textContent);
    expect(terms).toEqual(['Competition', 'Without a call', 'Not stated']);
    expect(shown).toEqual(['nothing extra', 'without a call', 'procedure not stated']);
  });
});
