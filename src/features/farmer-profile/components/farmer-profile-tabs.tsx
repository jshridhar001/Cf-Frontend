import { ClipboardList, FileText, Sprout, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMe } from '@/features/auth/api/use-me';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { SeedAndFieldsTab } from '@/features/farmer-profile/components/seed-and-fields-tab';
import { SeedContractsTab } from '@/features/farmer-profile/components/seed-contracts-tab';
import { SeedDispatchTab } from '@/features/farmer-profile/components/seed-dispatch-tab';
import { SeedRequisitionTab } from '@/features/farmer-profile/components/seed-requisition-tab';
import type { FarmerField } from '@/features/farmer-profile/fields/types';
import {
  defaultFarmerProfileTab,
  type FarmerProfileTabValue,
  farmerProfileTabsForRole,
} from '@/features/farmer-profile/lib/farmer-profile-tabs';
import type { FarmerStockSummary } from '@/features/farmer-profile/lib/pivot-farmer-stock';
import type { SeedContract } from '@/features/seed-contract/types';
import type { LotReceiptFarmerContact } from '@/features/seed-dispatch/components/lot-receipt-dialog';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

const tabs = [
  {
    label: 'Seed contracts',
    shortLabel: 'Contracts',
    value: 'contracts' as const,
    icon: FileText,
  },
  {
    label: 'Seed requisitions',
    shortLabel: 'Requisitions',
    value: 'requisitions' as const,
    icon: ClipboardList,
  },
  {
    label: 'Seed dispatch',
    shortLabel: 'Dispatch',
    value: 'dispatch' as const,
    icon: Truck,
  },
  {
    label: 'Seed & fields',
    shortLabel: 'Fields',
    value: 'fields' as const,
    icon: Sprout,
  },
];

type TabValue = FarmerProfileTabValue;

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
  const { data: me } = useMe();
  const isFieldOfficer = isFieldOfficerRole(me?.user.role);

  const visibleTabValues = useMemo(
    () => new Set(farmerProfileTabsForRole(isFieldOfficer)),
    [isFieldOfficer],
  );
  const visibleTabs = useMemo(
    () => tabs.filter((tab) => visibleTabValues.has(tab.value)),
    [visibleTabValues],
  );

  const defaultTab = defaultFarmerProfileTab(isFieldOfficer);
  const [activeTab, setActiveTab] = useState<TabValue>(defaultTab);

  useEffect(() => {
    if (!visibleTabs.some((tab) => tab.value === activeTab)) {
      setActiveTab(defaultFarmerProfileTab(isFieldOfficer));
    }
  }, [activeTab, isFieldOfficer, visibleTabs]);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as TabValue)}
      className="w-full"
    >
      <TabsList className="w-full justify-start overflow-x-auto md:overflow-visible">
        {visibleTabs.map((tab) => {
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
      {!isFieldOfficer ? (
        <>
          <TabsContent value="contracts">
            <SeedContractsTab contracts={contracts} />
          </TabsContent>
          <TabsContent value="requisitions">
            <SeedRequisitionTab contracts={contracts} />
          </TabsContent>
        </>
      ) : null}
      <TabsContent value="dispatch">
        <SeedDispatchTab dispatches={dispatches} farmer={farmer} />
      </TabsContent>
      <TabsContent value="fields">
        <SeedAndFieldsTab
          stock={stock}
          fields={fields}
          farmerId={farmer?.id}
          farmerName={farmer?.name}
          parcelsLabel={parcelsLabel}
        />
      </TabsContent>
    </Tabs>
  );
}
