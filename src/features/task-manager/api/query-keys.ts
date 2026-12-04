export const taskManagerKeys = {
  all: ['task-manager'] as const,
  list: () => [...taskManagerKeys.all, 'list'] as const,
  mine: () => [...taskManagerKeys.all, 'mine'] as const,
  officer: (officerId: string) => [...taskManagerKeys.all, 'officer', officerId] as const,
};
