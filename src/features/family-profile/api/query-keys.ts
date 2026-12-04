export const familyProfileKeys = {
  all: ['family-profile'] as const,
  detail: (familyId: string) => [...familyProfileKeys.all, familyId] as const,
};
