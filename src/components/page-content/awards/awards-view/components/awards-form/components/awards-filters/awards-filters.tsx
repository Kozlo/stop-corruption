import {
  Accordion,
  Button,
  Checkbox,
  FilterPanel,
  RangeField,
  Select,
  TextField,
} from '@nativefirst/ui';
import { AGE_LIMITS, BUYER_KINDS, PROCEDURE_KINDS, SHARE_LIMITS } from '@/constants/awards';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardsQuery, CpvGroup } from '@/types/award';

const ACTIVE_FIELDS = [
  'name',
  'authority',
  'winner',
  'title',
  'priceMin',
  'priceMax',
  'age',
  'share',
  'offersMin',
  'offersMax',
  'from',
  'to',
  'buyerKind',
  'procedure',
  'cpv',
  'single',
  'limit',
  'repeat',
  'split',
] as const;

const text = (value: boolean | number | string | undefined): string =>
  value === undefined || value === false ? '' : value.toString();

/** What was bought: words of the contract's title, and the main groups of the EU's vocabulary (the first two digits of a CPV code). */
const boughtFields = ({
  labels,
  cpvGroups,
  query,
}: {
  labels: Dictionary['awards']['filters'];
  cpvGroups: Array<{ value: CpvGroup; label: string }>;
  query: AwardsQuery;
}) => (
  <>
    <TextField label={labels.title} name="title" type="search" defaultValue={query.title} />
    <Select
      label={labels.cpv}
      name="cpv"
      placeholder={labels.anyCpv}
      defaultValue={query.cpv}
      options={cpvGroups}
    />
  </>
);

/** The kind of procedure and the mark "one tender in a competition": in the main fields, not under "More filters", so an active one is seen. */
const procedureFields = ({
  labels,
  query,
}: {
  labels: Dictionary['awards']['filters'];
  query: AwardsQuery;
}) => (
  <>
    <Select
      label={labels.procedure}
      name="procedure"
      placeholder={labels.anyProcedure}
      defaultValue={query.procedure}
      options={PROCEDURE_KINDS.map((value) => ({ value, label: labels.procedures[value] }))}
    />
    <Checkbox
      label={labels.single}
      name="single"
      value="1"
      defaultChecked={query.single === true}
    />
  </>
);

/** The fields behind "More filters": the bidders, the decision dates (two cells wide, see globals.css), the kind of buyer and the marks of the views "at the limit", "repeated single tenders" and "small purchases that add up". */
const moreFields = ({
  labels,
  buyerKinds,
  query,
}: {
  labels: Dictionary['awards']['filters'];
  buyerKinds: Dictionary['awards']['buyerKinds'];
  query: AwardsQuery;
}) => (
  <>
    <RangeField
      label={labels.offers}
      min={0}
      from={{
        name: 'offersMin',
        label: labels.offersMin,
        defaultValue: text(query.offersMin),
        placeholder: labels.rangeFrom,
      }}
      to={{
        name: 'offersMax',
        label: labels.offersMax,
        defaultValue: text(query.offersMax),
        placeholder: labels.rangeTo,
      }}
    />
    <RangeField
      label={labels.decided}
      type="date"
      className="filters-wide-field"
      from={{ name: 'from', label: labels.from, defaultValue: text(query.from) }}
      to={{ name: 'to', label: labels.to, defaultValue: text(query.to) }}
    />
    <Select
      label={labels.buyerKind}
      name="buyerKind"
      placeholder={labels.anyBuyerKind}
      defaultValue={query.buyerKind}
      options={BUYER_KINDS.map((value) => ({ value, label: buyerKinds[value] }))}
    />
    <Checkbox label={labels.limit} name="limit" value="1" defaultChecked={query.limit === true} />
    <Checkbox
      label={labels.repeat}
      name="repeat"
      value="1"
      defaultChecked={query.repeat === true}
    />
    <Checkbox label={labels.split} name="split" value="1" defaultChecked={query.split === true} />
  </>
);

/**
 * The fields of the list's GET form: what is in the address is what they show. `folded` puts them
 * under one line that opens, on the page of one company or buyer, whose few contracts come first;
 * it starts open when a filter is set, so that an active one is seen.
 */
export const AwardsFilters = ({
  text: labels,
  buyerKinds,
  cpvGroups,
  query,
  clearHref,
  folded = false,
}: {
  text: Dictionary['awards']['filters'];
  buyerKinds: Dictionary['awards']['buyerKinds'];
  /** The main groups of what is bought, with their names, in the order they are listed. */
  cpvGroups: Array<{ value: CpvGroup; label: string }>;
  query: AwardsQuery;
  clearHref: string;
  folded?: boolean;
}) => {
  const active = ACTIVE_FIELDS.filter((field) => text(query[field]) !== '').length;
  const panel = (
    <FilterPanel
      label={labels.label}
      activeCount={active}
      collapse={folded ? 'never' : 'phone'}
      surface={folded ? 'none' : 'card'}
      actions={
        <>
          <Button variant="ghost" href={clearHref}>
            {labels.clear}
          </Button>
          <Button type="submit">{labels.submit}</Button>
        </>
      }
      moreLabel={labels.more}
      more={moreFields({ labels, buyerKinds, query })}
    >
      {/* Not fields of the form: kept so that changing another filter keeps the winner or the buyer. Clear keeps them too (`clearHref`). */}
      {query.winnerId !== undefined && (
        <input type="hidden" name="winnerId" value={query.winnerId} />
      )}
      {query.authorityId !== undefined && (
        <input type="hidden" name="authorityId" value={query.authorityId} />
      )}
      {/* From the home page's search: shown while it is set, so that it is seen and can be changed. */}
      {query.name !== undefined && (
        <TextField label={labels.name} name="name" type="search" defaultValue={query.name} />
      )}
      <TextField
        label={labels.authority}
        name="authority"
        type="search"
        defaultValue={query.authority}
      />
      <TextField label={labels.winner} name="winner" type="search" defaultValue={query.winner} />
      {boughtFields({ labels, cpvGroups, query })}
      <RangeField
        label={labels.price}
        min={0}
        from={{
          name: 'priceMin',
          label: labels.priceMin,
          defaultValue: text(query.priceMin),
          placeholder: labels.rangeFrom,
        }}
        to={{
          name: 'priceMax',
          label: labels.priceMax,
          defaultValue: text(query.priceMax),
          placeholder: labels.rangeTo,
        }}
      />
      <Select
        label={labels.age}
        name="age"
        placeholder={labels.anyAge}
        defaultValue={query.age}
        options={AGE_LIMITS.map((value) => ({ value, label: labels.ages[value] }))}
      />
      <Select
        label={labels.share}
        name="share"
        placeholder={labels.anyShare}
        defaultValue={query.share}
        options={SHARE_LIMITS.map((value) => ({ value, label: labels.shares[value] }))}
      />
      {procedureFields({ labels, query })}
    </FilterPanel>
  );
  if (!folded) return panel;
  return (
    <Accordion
      title={active === 0 ? labels.fold : `${labels.fold} (${active})`}
      headingLevel={2}
      defaultExpanded={active > 0}
    >
      {panel}
    </Accordion>
  );
};
