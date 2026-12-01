export const ITEM_CATEGORIES = ['furniture', 'lighting', 'accessories'] as const;

export const ITEM_SORTS = ['name-asc', 'name-desc', 'price-asc', 'price-desc'] as const;

export const DEFAULT_ITEM_SORT = 'name-asc';

export const ITEMS_PAGE_SIZE = 10;

/** A longer search text is cut to this. */
export const ITEMS_SEARCH_MAX_LENGTH = 100;
