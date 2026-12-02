import { redirect } from '@tanstack/react-router';
import { homeLocationForRole } from '@/features/auth/lib/authorization';

export function throwRedirectHome(_role?: string | null, _userId?: string | null): never {
  const home = homeLocationForRole();
  throw redirect({ to: home.to });
}
