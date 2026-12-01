import type { UiLabels } from '@nativefirst/ui';
import type { PluralForms } from '@/types/i18n';

/**
 * The English dictionary. Its shape is the type of every other language
 * (`Dictionary`), so a key missing from another file is a type error.
 * Sentences with a value in them use `{name}` placeholders.
 */
export const en = {
  ui: {
    close: 'Close',
    loading: 'Loading',
    showPassword: 'Show password',
    clear: 'Clear',
    open: 'Open',
    noOptions: 'No options',
    done: 'Done',
    notifications: 'Notifications',
  } satisfies UiLabels,
  frame: {
    skipToContent: 'Skip to main content',
    mainNav: 'Main',
    menu: 'Menu',
    footerNav: 'Footer',
    language: 'Language',
    home: 'Home',
    items: 'Items',
    footerTitle: 'Explore',
    footerNote: 'A starter app: replace this text.',
  },
  status: {
    notFoundTitle: 'Page not found',
    notFoundDescription: 'The page may have moved, or the address may have a typo.',
    goHome: 'Go to the start page',
    browseItems: 'Browse items',
    errorTitle: 'Something went wrong',
    errorDescription: 'The page could not be shown. Try again in a moment.',
    retry: 'Try again',
  },
  home: {
    metaTitle: 'Welcome',
    title: 'Welcome to the starter',
    description: 'A Next.js app with the design system, the rules and the checks already in place.',
    sections: [
      {
        key: 'design',
        title: 'The design system',
        text: 'Every page is a template from the design system with content in it: no styles of its own.',
      },
      {
        key: 'rules',
        title: 'The rules',
        text: 'Lint, import layers and size limits run as errors, so a new app starts with no debt.',
      },
      {
        key: 'languages',
        title: 'Two languages',
        text: 'English and Latvian, with a dictionary per language that is read on the server.',
      },
    ],
    form: {
      title: 'Say hello',
      description: 'A form that goes through an action and a service, with the result shown here.',
      nameLabel: 'Your name',
      submit: 'Send',
      success: 'Hello, {name}! The server received your name.',
      error: 'Enter a name of up to 50 characters.',
    },
  },
  items: {
    metaTitle: 'Items',
    title: 'Items',
    description: 'A list that is filtered, sorted and paged through the address of the page.',
    resultsLabel: 'Items',
    // Typed as `PluralForms` so that a language with more forms (Latvian has `zero`) fits.
    summary: {
      one: '{count} item',
      other: '{count} items',
    } as PluralForms,
    loading: 'Loading items…',
    filters: {
      label: 'Filters',
      search: 'Search',
      category: 'Category',
      anyCategory: 'Any',
      min: 'Lowest price',
      max: 'Highest price',
      submit: 'Apply filters',
      clear: 'Clear filters',
    },
    sort: {
      label: 'Sort by',
      apply: 'Sort',
      options: {
        'name-asc': 'Name, A to Z',
        'name-desc': 'Name, Z to A',
        'price-asc': 'Price, low to high',
        'price-desc': 'Price, high to low',
      },
    },
    categories: {
      furniture: 'Furniture',
      lighting: 'Lighting',
      accessories: 'Accessories',
    },
    table: {
      caption: 'Items',
      name: 'Name',
      category: 'Category',
      price: 'Price',
    },
    empty: {
      title: 'No items match',
      description: 'Try fewer filters, or a different search.',
    },
    pagination: {
      label: 'Item pages',
      previous: 'Go to previous page',
      next: 'Go to next page',
      page: 'Go to page {page}',
      current: 'Page {page}, current page',
    },
  },
};
