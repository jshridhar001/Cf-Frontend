export const seedRequisitionKeys = {
  all: ['seed-requisition'] as const,
  list: () => [...seedRequisitionKeys.all, 'list'] as const,
};
