import { createFileRoute, redirect } from '@tanstack/react-router';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { TransferStockPage } from '@/features/transfer-stock/components/transfer-stock-page';

export const Route = createFileRoute('/_authenticated/transfer_stock')({
  beforeLoad: ({ context, location }) => {
    if (!canAccessAdminRoutes(context.me?.user.role)) {
      throw redirect({ to: '/dashboard' });
    }
    if (location.pathname === '/transfer_stock' || location.pathname === '/transfer_stock/') {
      throw redirect({ to: '/transfer_stock/overview' });
    }
  },
  component: TransferStockPage,
});
