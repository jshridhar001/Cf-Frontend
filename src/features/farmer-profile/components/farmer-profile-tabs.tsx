import { ClipboardList, FileText, Sprout, Truck } from 'lucide-react';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SeedAndFieldsTab } from '@/features/farmer-profile/components/seed-and-fields-tab';
import { SeedContractsTab } from '@/features/farmer-profile/components/seed-contracts-tab';
import { SeedDispatchTab } from '@/features/farmer-profile/components/seed-dispatch-tab';
import { SeedRequisitionTab } from '@/features/farmer-profile/components/seed-requisition-tab';
import type { FarmerField } from '@/features/farmer-profile/fields/types';
import type { SeedContract } from '@/features/seed-contract/types';
import type { LotReceiptFarmerContact } from '@/features/seed-dispatch/components/lot-receipt-dialog';
import type { SeedDispatch } from '@/features/seed-dispatch/types';
import type { FarmerStockSummary } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/pivot-farmer-stock';

const tabs = [
  {
    label: 'Seed contracts',
    shortLabel: 'Contracts',
    value: 'contracts',
    icon: FileText,
  },
  {
    label: 'Seed requisitions',
    shortLabel: 'Requisitions',
    value: 'requisitions',
    icon: ClipboardList,
  },
  {
    label: 'Seed dispatch',
    shortLabel: 'Dispatch',
    value: 'dispatch',
    icon: Truck,
  },
  {
    label: 'Seed & fields',
    shortLabel: 'Fields',
    value: 'fields',
    icon: Sprout,
  },
] as const;

type TabValue = (typeof tabs)[number]['value'];

export function FarmerProfileTabs({
  contracts,
  dispatches,
  stock,
  fields,
  farmer,
  parcelsLabel = 'this farmer',
}: {
  contracts: SeedContract[];
  dispatches: SeedDispatch[];
  stock: FarmerStockSummary;
  fields: FarmerField[];
  farmer?: LotReceiptFarmerContact;
  parcelsLabel?: string;
}) {
  const [activeTab, setActiveTab] = useState<TabValue>('contracts');

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as TabValue)}
      className="w-full"
    >
      <TabsList className="w-full justify-start overflow-x-auto md:overflow-visible">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              aria-label={tab.label}
              className="shrink-0 md:flex-1"
            >
              <Icon className="md:hidden" aria-hidden />
              <span className="md:hidden">{tab.shortLabel}</span>
              <span className="hidden md:inline">{tab.label}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>
      <TabsContent value="contracts">
        <SeedContractsTab contracts={contracts} />
      </TabsContent>
      <TabsContent value="requisitions">
        <SeedRequisitionTab contracts={contracts} />
      </TabsContent>
      <TabsContent value="dispatch">
        <SeedDispatchTab dispatches={dispatches} farmer={farmer} />
      </TabsContent>
      <TabsContent value="fields">
        <SeedAndFieldsTab
          stock={stock}
          fields={fields}
          farmerId={farmer?.id}
          parcelsLabel={parcelsLabel}
        />
      </TabsContent>
    </Tabs>
  );
}
