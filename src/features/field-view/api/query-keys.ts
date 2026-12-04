export const plantationKeys = {
  all: ['plantations'] as const,
  list: (fieldId: string) => [...plantationKeys.all, 'list', fieldId] as const,
};

export const irrigationKeys = {
  all: ['irrigations'] as const,
  list: (fieldId: string) => [...irrigationKeys.all, 'list', fieldId] as const,
};

export const rougingKeys = {
  all: ['rougings'] as const,
  list: (fieldId: string) => [...rougingKeys.all, 'list', fieldId] as const,
};

export const dehaulmingKeys = {
  all: ['dehaulmings'] as const,
  list: (fieldId: string) => [...dehaulmingKeys.all, 'list', fieldId] as const,
};

export const fieldVisitKeys = {
  all: ['field-visits'] as const,
  list: (fieldId: string) => [...fieldVisitKeys.all, 'list', fieldId] as const,
};

export const stripTestGroupKeys = {
  all: ['strip-test-groups'] as const,
  list: (fieldId: string) => [...stripTestGroupKeys.all, 'list', fieldId] as const,
};
