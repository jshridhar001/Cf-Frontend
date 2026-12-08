import { describe, expect, it } from 'vitest';
import {
  canAccessAdminRoutes,
  homeLocationForRole,
  isFieldOfficerRole,
} from '@/features/auth/lib/authorization';

describe('authorization', () => {
  it('detects field officer role exactly', () => {
    expect(isFieldOfficerRole('FIELD_OFFICER')).toBe(true);
    expect(isFieldOfficerRole('PROGRAMME_MANAGER')).toBe(false);
    expect(isFieldOfficerRole(null)).toBe(false);
    expect(isFieldOfficerRole(undefined)).toBe(false);
  });

  it('allows only head-office roles on admin routes', () => {
    expect(canAccessAdminRoutes('SUPER_DEVELOPER')).toBe(true);
    expect(canAccessAdminRoutes('MANAGING_DIRECTOR')).toBe(true);
    expect(canAccessAdminRoutes('PROGRAMME_MANAGER')).toBe(true);
    expect(canAccessAdminRoutes('FIELD_OFFICER')).toBe(false);
    expect(canAccessAdminRoutes(null)).toBe(false);
  });

  it('sends every role home to the dashboard', () => {
    expect(homeLocationForRole()).toEqual({ to: '/dashboard' });
  });
});
