'use client';

import { ChevronRight, Mail, Phone, Plus } from 'lucide-react';
import Link from 'next/link';
import { useCan } from '@/modules/auth';
import { JOURNEY_STEPS, LEAD_SOURCES, LeadStatusBadge } from '@/modules/leads';
import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { Avatar } from '@/shared/components/ui/avatar';
import { ButtonLink } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Bone, CardSkeleton, RowsSkeleton } from '@/shared/components/ui/skeletons';
import { leadPath, newLeadPath, ROUTES } from '@/shared/constants/routes.constants';
import { formatDay, formatShort } from '@/shared/utils/format-date';
import { useGetCustomerQuery } from '../customers.api';
import { CUSTOMERS_TEXT } from '../customers.constants';
import type { CustomerDetailPageProps } from '../customers.types';

/** One customer: contact, dates and every lead of them; a new lead copies the contact. */
export function CustomerDetailPage({ id }: CustomerDetailPageProps) {
  const { data: customer, error, refetch } = useGetCustomerQuery(id);
  const canCreate = useCan('leads.create');
  const breadcrumb = (
    <Breadcrumb
      parent={{ label: CUSTOMERS_TEXT.TITLE, href: ROUTES.CUSTOMERS }}
      current={customer?.name}
    />
  );

  if (error) {
    return (
      <Page>
        {breadcrumb}
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </Page>
    );
  }
  if (!customer) {
    return (
      <Page>
        {breadcrumb}
        <Card className="flex items-center gap-4">
          <Bone className="size-12 rounded-full!" />
          <span className="flex flex-1 flex-col gap-2">
            <Bone className="h-4 w-48" />
            <Bone className="h-3 w-72 max-w-full" />
          </span>
        </Card>
        <CardSkeleton>
          <RowsSkeleton rows={5} />
        </CardSkeleton>
      </Page>
    );
  }

  const latest = customer.leads[0];
  return (
    <Page>
      {breadcrumb}
      <Card className="flex flex-wrap items-center gap-4">
        <Avatar name={customer.name} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold">{customer.name}</h1>
          <p className="text-muted flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <a href={`tel:${customer.phone}`} className="flex items-center gap-1 hover:underline">
              <Phone size={13} />
              {customer.phone}
            </a>
            <a
              href={`mailto:${customer.email}`}
              className="flex items-center gap-1 hover:underline"
            >
              <Mail size={13} />
              {customer.email}
            </a>
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 text-xs">
          <dt className="text-muted">{CUSTOMERS_TEXT.SINCE}</dt>
          <dt className="text-muted">{CUSTOMERS_TEXT.LAST_ACTIVITY}</dt>
          <dd className="font-medium">{formatDay(customer.created_at)}</dd>
          <dd className="font-medium">{formatShort(customer.last_activity_at)}</dd>
        </dl>
        {canCreate && latest && (
          <ButtonLink href={newLeadPath(latest.id)} variant="outline">
            <Plus size={14} />
            {CUSTOMERS_TEXT.NEW_LEAD}
          </ButtonLink>
        )}
      </Card>
      <Card padding="none">
        <h2 className="border-line border-b px-3 py-2 text-subheading font-bold">
          {CUSTOMERS_TEXT.LEADS} ({customer.leads.length})
        </h2>
        {customer.leads.length === 0 && (
          <p className="text-muted px-3 py-4 text-xs">{CUSTOMERS_TEXT.NO_LEADS}</p>
        )}
        <ul className="divide-line divide-y">
          {customer.leads.map((lead) => {
            const stage = JOURNEY_STEPS.find(({ value }) => value === lead.journey_stage);
            return (
              <li key={lead.id}>
                <Link
                  href={leadPath(lead.id)}
                  className="flex items-center gap-3 px-3 py-2 text-xs hover:bg-slate-50"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-compact font-medium">
                      {lead.vehicle ?? CUSTOMERS_TEXT.NO_VEHICLE}
                    </span>
                    <span className="text-muted">
                      {LEAD_SOURCES[lead.source]} • {stage?.label} •{' '}
                      {lead.owner?.name ?? CUSTOMERS_TEXT.NOBODY} • {formatDay(lead.created_at)}
                    </span>
                  </span>
                  <LeadStatusBadge status={lead.status_code} />
                  <ChevronRight size={14} className="text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>
    </Page>
  );
}
