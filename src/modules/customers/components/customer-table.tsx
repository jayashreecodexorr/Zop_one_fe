import Link from 'next/link';
import { useLeadOptions } from '@/modules/leads';
import { ListTable } from '@/modules/views';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import type { TableCells } from '@/shared/components/ui/data-table.types';
import { customerPath } from '@/shared/constants/routes.constants';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { textOrDash } from '@/shared/utils/display-value';
import { CUSTOMERS_TEXT } from '../customers.constants';
import type { Customer, CustomerTableProps } from '../customers.types';

/** The customers with the columns the user chose; a click on a row opens the customer. */
export function CustomerTable({ customers, skeletonRows = 10 }: CustomerTableProps) {
  const router = useAppRouter();
  const { labelOf } = useLeadOptions();
  const cells: TableCells<Customer> = {
    customer: ({ id, name }) => (
      <span className="flex items-center gap-2 font-semibold">
        <Avatar name={name} size="sm" />
        <Link href={customerPath(id)} onClick={(event) => event.stopPropagation()}>
          {name}
        </Link>
      </span>
    ),
    phone: ({ phone, mobile }) => textOrDash(phone || mobile),
    leads: ({ open_leads_count: open, leads_count: total }) => (
      <span className="flex items-center gap-1.5">
        {open > 0 && (
          <Badge tone="success">
            {open} {CUSTOMERS_TEXT.OPEN}
          </Badge>
        )}
        <span className="text-muted">
          {total} {CUSTOMERS_TEXT.TOTAL}
        </span>
      </span>
    ),
    preferred_channel: ({ preferred_channel: channel }) => labelOf('preferred_channel', channel),
    language_code: ({ language_code: language }) => labelOf('language', language),
  };

  return (
    <ListTable
      list="customers"
      rows={customers}
      skeletonRows={skeletonRows}
      idOf={({ id }) => id}
      cells={cells}
      onRowClick={({ id }) => router.push(customerPath(id))}
    />
  );
}
