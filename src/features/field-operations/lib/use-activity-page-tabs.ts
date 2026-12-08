import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useEffect, useMemo } from 'react';
import { useMe } from '@/features/auth/api/use-me';
import { isFieldOfficerRole } from '@/features/auth/lib/authorization';
import {
  type ActivityTab,
  visibleActivityTabsForRole,
} from '@/features/field-operations/lib/activity-page-tabs';

type UseActivityPageTabsOptions = {
  tabs: readonly ActivityTab[];
  activeTab: string;
};

/**
 * Field officers only see Data entries; Overview/Report stay head-office only.
 * If an FO lands on another tab path, replace to data-entries (no history trap).
 * Do not redirect when the pathname no longer matches this activity (e.g. navigating away).
 */
export function useActivityPageTabs({ tabs }: UseActivityPageTabsOptions) {
  const { data: me } = useMe();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isFieldOfficer = isFieldOfficerRole(me?.user.role);

  const visibleTabs = useMemo(
    () => visibleActivityTabsForRole(tabs, isFieldOfficer),
    [isFieldOfficer, tabs],
  );

  const dataEntriesPath = tabs.find((tab) => tab.value === 'data-entries')?.to;
  const matchedTab = tabs.find(
    (tab) => pathname === tab.to || pathname.startsWith(`${tab.to}/`),
  );

  useEffect(() => {
    if (
      !isFieldOfficer ||
      !dataEntriesPath ||
      !matchedTab ||
      matchedTab.value === 'data-entries'
    ) {
      return;
    }
    void navigate({ to: dataEntriesPath, replace: true });
  }, [dataEntriesPath, isFieldOfficer, matchedTab, navigate]);

  return {
    visibleTabs,
    showTabList: visibleTabs.length > 1,
  };
}
