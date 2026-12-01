import { Table } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';
import type { Item } from '@/types/item';
import { formatPrice } from '@/utils/format-price';

export const ItemsTable = ({
  text,
  categories,
  locale,
  items,
}: {
  text: Dictionary['items']['table'];
  categories: Dictionary['items']['categories'];
  locale: Locale;
  items: Item[];
}) => (
  <Table
    caption={text.caption}
    hideCaption
    rows={items}
    getRowKey={(item) => item.id}
    columns={[
      { key: 'name', header: text.name, rowHeader: true, render: (item) => item.name },
      { key: 'category', header: text.category, render: (item) => categories[item.category] },
      {
        key: 'price',
        header: text.price,
        align: 'end',
        render: (item) => formatPrice({ amount: item.price, locale }),
      },
    ]}
  />
);
