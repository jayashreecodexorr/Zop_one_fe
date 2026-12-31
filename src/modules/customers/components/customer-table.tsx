import Link from 'next/link';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Table } from '@/shared/components/ui/table';
import { customerPath } from '@/shared/constants/routes.constants';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { textOrDash } from '@/shared/utils/display-value';
import { formatDay, formatShort } from '@/shared/utils/format-date';
import { CUSTOMER_COLUMNS, CUSTOMERS_TEXT } from '../customers.constants';
import type { CustomerTableProps } from '../customers.types';

const CELL = 'px-1.5 py-2';

/** A click on a row opens the customer. */
export function CustomerTable({ customers }: CustomerTableProps) {
  const router = useAppRouter();

  return (
    <Table headers={CUSTOMER_COLUMNS} sort={undefined} onSort={() => undefined}>
      {customers.map((customer) => (
        <tr
          key={customer.id}
          onClick={() => router.push(customerPath(customer.id))}
          className="cursor-pointer hover:bg-slate-50"
        >
          <td className={`${CELL} pl-3`}>
            <span className="flex items-center gap-2 font-semibold">
              <Avatar name={customer.name} size="sm" />
              <Link href={customerPath(customer.id)} onClick={(event) => event.stopPropagation()}>
                {customer.name}
              </Link>
            </span>
          </td>
          <td className={CELL}>{textOrDash(customer.phone || customer.mobile)}</td>
          <td className={CELL}>{textOrDash(customer.email)}</td>
          <td className={CELL}>
            <span className="flex items-center gap-1.5">
              {customer.open_leads_count > 0 && (
                <Badge tone="success">
                  {customer.open_leads_count} {CUSTOMERS_TEXT.OPEN}
                </Badge>
              )}
              <span className="text-muted">
                {customer.leads_count} {CUSTOMERS_TEXT.TOTAL}
              </span>
            </span>
          </td>
          <td className={`${CELL} text-muted`}>{formatShort(customer.last_activity_at)}</td>
          <td className={`${CELL} text-muted pr-3`}>{formatDay(customer.created_at)}</td>
        </tr>
      ))}
    </Table>
  );
}
