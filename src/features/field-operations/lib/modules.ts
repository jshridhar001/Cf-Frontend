import {
  CalendarDays,
  ClipboardList,
  Droplet,
  LandPlot,
  Leaf,
  ListTodo,
  type LucideIcon,
  Ruler,
  Scissors,
  Sprout,
  Wheat,
} from 'lucide-react';

export type FieldOperationCardPath =
  | '/field_operations/fields'
  | '/field_operations/plantation'
  | '/field_operations/irrigation'
  | '/field_operations/rouging'
  | '/field_operations/strip-test-pre-dehaulming'
  | '/field_operations/strip-test-post-dehaulming'
  | '/field_operations/dehaulming'
  | '/field_operations/field-visit'
  | '/field_operations/field-officer-daily-report'
  | '/field_operations/field-tasks';

export type FieldOperationCardGroup = 'fields' | 'plantation' | 'field-officer';

export type FieldOperationCard = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  group: FieldOperationCardGroup;
  to?: FieldOperationCardPath;
};

export type FieldOperationSection = {
  id: FieldOperationCardGroup;
  heading: string;
  description: string;
};

export const FIELD_OPERATION_SECTIONS: readonly FieldOperationSection[] = [
  {
    id: 'fields',
    heading: 'Fields List',
    description: 'Review every field, its farmer, assigned officer, and recorded activity.',
  },
  {
    id: 'plantation',
    heading: 'Plantation operations',
    description: 'Record planting, irrigation, crop care, and harvest on grower fields.',
  },
  {
    id: 'field-officer',
    heading: 'Field officers',
    description: 'Review field visits, daily activity, and tasks assigned to officers.',
  },
];

export const FIELD_OPERATION_CARDS: readonly FieldOperationCard[] = [
  {
    id: 'fields',
    title: 'Fields',
    description: 'Every field with its farmer, assigned officer, and activity records.',
    icon: LandPlot,
    group: 'fields',
    to: '/field_operations/fields',
  },
  {
    id: 'plantation',
    title: 'Plantation',
    description: 'Record planting dates, varieties, and acreage across grower fields.',
    icon: Sprout,
    group: 'plantation',
    to: '/field_operations/plantation',
  },
  {
    id: 'irrigation',
    title: 'Irrigation',
    description: 'Log irrigation rounds and water applications on contracted fields.',
    icon: Droplet,
    group: 'plantation',
    to: '/field_operations/irrigation',
  },
  {
    id: 'rouging',
    title: 'Rouging',
    description: 'Track rouging rounds and off-types removed from the crop.',
    icon: Leaf,
    group: 'plantation',
    to: '/field_operations/rouging',
  },
  {
    id: 'strip-test-pre-dehaulming',
    title: 'Strip test pre-dehaulming',
    description: 'Capture pre-dehaulming strip tests and tuber checks.',
    icon: Ruler,
    group: 'plantation',
    to: '/field_operations/strip-test-pre-dehaulming',
  },
  {
    id: 'strip-test-post-dehaulming',
    title: 'Strip test post-dehaulming',
    description: 'Capture post-dehaulming strip tests and tuber checks.',
    icon: Ruler,
    group: 'plantation',
    to: '/field_operations/strip-test-post-dehaulming',
  },
  {
    id: 'dehaulming',
    title: 'Dehaulming',
    description: 'Record dehaulming dates and haulm removal on each field.',
    icon: Scissors,
    group: 'plantation',
    to: '/field_operations/dehaulming',
  },
  {
    id: 'harvest',
    title: 'Harvest',
    description: 'Record harvest dates, quantities, and field yield.',
    icon: Wheat,
    group: 'plantation',
  },
  {
    id: 'field-visits-report',
    title: 'Regular field visit report',
    description: 'Review field visit records, notes, and inspection history.',
    icon: ClipboardList,
    group: 'field-officer',
    to: '/field_operations/field-visit',
  },
  {
    id: 'field-officer-daily-report',
    title: 'Field officer daily report',
    description: 'See the daily activity submitted by field officers.',
    icon: CalendarDays,
    group: 'field-officer',
    to: '/field_operations/field-officer-daily-report',
  },
  {
    id: 'field-officer-tasks-report',
    title: 'Field officer tasks report',
    description: 'Review tasks assigned to field officers and their completion.',
    icon: ListTodo,
    group: 'field-officer',
    to: '/field_operations/field-tasks',
  },
];
