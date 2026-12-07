import { Button, Checkbox, FilterPanel, Grid, Select, TextField } from '@nativefirst/ui';
import { AGE_LIMITS, BUYER_KINDS, PROCEDURE_KINDS, SHARE_LIMITS } from '@/constants/awards';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardsQuery } from '@/types/award';

const ACTIVE_FIELDS = [
  'authority',
  'winner',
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
  'single',
] as const;

const text = (value: boolean | number | string | undefined): string =>
  value === undefined || value === false ? '' : value.toString();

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

/** The fields of the list's GET form: what is in the address is what they show. */
export const AwardsFilters = ({
  text: labels,
  buyerKinds,
  query,
  clearHref,
}: {
  text: Dictionary['awards']['filters'];
  buyerKinds: Dictionary['awards']['buyerKinds'];
  query: AwardsQuery;
  clearHref: string;
}) => (
  <FilterPanel
    label={labels.label}
    activeCount={ACTIVE_FIELDS.filter((field) => text(query[field]) !== '').length}
    actions={
      <>
        <Button type="submit">{labels.submit}</Button>
        <Button variant="secondary" href={clearHref}>
          {labels.clear}
        </Button>
      </>
    }
    moreLabel={labels.more}
    more={
      <>
        <Grid columns={2} gap="md">
          <TextField
            label={labels.offersMin}
            name="offersMin"
            type="number"
            min="0"
            defaultValue={text(query.offersMin)}
          />
          <TextField
            label={labels.offersMax}
            name="offersMax"
            type="number"
            min="0"
            defaultValue={text(query.offersMax)}
          />
        </Grid>
        <Grid columns={2} gap="md">
          <TextField label={labels.from} name="from" type="date" defaultValue={text(query.from)} />
          <TextField label={labels.to} name="to" type="date" defaultValue={text(query.to)} />
        </Grid>
        <Select
          label={labels.buyerKind}
          name="buyerKind"
          placeholder={labels.anyBuyerKind}
          defaultValue={query.buyerKind}
          options={BUYER_KINDS.map((value) => ({ value, label: buyerKinds[value] }))}
        />
      </>
    }
  >
    {/* Not fields of the form: kept so that changing another filter keeps the winner or the buyer. Clear drops them. */}
    {query.winnerId !== undefined && <input type="hidden" name="winnerId" value={query.winnerId} />}
    {query.authorityId !== undefined && (
      <input type="hidden" name="authorityId" value={query.authorityId} />
    )}
    <TextField
      label={labels.authority}
      name="authority"
      type="search"
      defaultValue={query.authority}
    />
    <TextField label={labels.winner} name="winner" type="search" defaultValue={query.winner} />
    <Grid columns={2} gap="md">
      <TextField
        label={labels.priceMin}
        name="priceMin"
        type="number"
        min="0"
        defaultValue={text(query.priceMin)}
      />
      <TextField
        label={labels.priceMax}
        name="priceMax"
        type="number"
        min="0"
        defaultValue={text(query.priceMax)}
      />
    </Grid>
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
