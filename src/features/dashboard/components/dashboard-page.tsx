import { useMe } from '@/features/auth/api/use-me';
import { canAccessAdminRoutes, isFieldOfficerRole } from '@/features/auth/lib/authorization';
import { DashboardModuleCard } from '@/features/dashboard/components/dashboard-module-card';
import { dashboardModulesForRole, MASTER_REPORT_MODULES } from '@/features/dashboard/lib/modules';
import { FieldOfficerDashboardPage } from '@/features/field-officer-dashboard/components/field-officer-dashboard-page';

export function DashboardPage() {
  const { data: me } = useMe();
  const role = me?.user.role;
  const isFieldOfficer = isFieldOfficerRole(role);
  const showMasterReports = canAccessAdminRoutes(role);
  const modules = dashboardModulesForRole(role);

  if (isFieldOfficer) {
    return <FieldOfficerDashboardPage />;
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Select a module to manage contract farming operations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {modules.map((module) => (
          <DashboardModuleCard key={module.id} module={module} />
        ))}
      </div>

      {showMasterReports ? (
        <section className="flex flex-col gap-4 sm:gap-6" aria-labelledby="master-reports-heading">
          <div className="flex flex-col gap-1">
            <h2
              id="master-reports-heading"
              className="scroll-m-20 text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Master Reports
            </h2>
            <p className="hidden text-sm text-muted-foreground sm:block">
              Read-only reports that bring data from every module together.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {MASTER_REPORT_MODULES.map((module) => (
              <DashboardModuleCard key={module.id} module={module} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
