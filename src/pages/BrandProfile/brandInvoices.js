import React from 'react';

import NftsNavigation from '../../components/micro/NftsNavigation';
import DashContent from '../../components/micro/DashContent';
import { PageHeader } from '../../components/PageHeader';
import { cardSurface } from '../../components/ui';
import { cn } from '../../components/ui/cn';

const BrandInvoices = () => (
  <main className="min-h-[calc(100vh-185.66px)] page-enter">
    <div className="flex w-full flex-row flex-wrap overflow-hidden max-md:flex-col">
      <NftsNavigation kyc />
      <DashContent>
        <PageHeader
          tabs={false}
          currentTab="Invoices"
          title="Invoices"
          description="View and download billing documents for your BLAIEXS account. Invoice history will appear here once available."
        />

        <div className="flex min-w-0 max-w-full flex-1 flex-col gap-8 bg-mesh-gradient py-10">
          <div className="mx-auto w-3/4 max-md:w-[calc(100%-44px)]">
            <div className={cn(cardSurface, 'text-center')}>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                📄
              </div>
              <h3 className="mb-2 text-xl font-semibold text-slate-100">No invoices yet</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Your invoice history will be listed here when billing documents are available for your
                account.
              </p>
            </div>
          </div>
        </div>
      </DashContent>
    </div>
  </main>
);

export default BrandInvoices;
