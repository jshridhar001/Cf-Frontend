import {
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
    heading: 'Fields Registered',
    description: 'See which grower fields are registered, who owns them, and which officer covers them.',
  },
  {
    id: 'plantation',
    heading: 'Plantation operations',
    description:
      'Track in-season work on each field: planting, irrigation, rouging, strip tests, and dehaulming.',
  },
  {
    id: 'field-officer',
    heading: 'Field officers',
    description: 'Follow officer field visits and the tasks assigned to them during the season.',
  },
];

export const FIELD_OPERATION_CARDS: readonly FieldOperationCard[] = [
  {
    id: 'fields',
    title: 'Fields Registered',
    description: 'Browse registered fields with farmer, officer, and season activity in one place.',
    icon: LandPlot,
    group: 'fields',
    to: '/field_operations/fields',
  },
  {
    id: 'plantation',
    title: 'Plantation',
    description: 'Log planting date, variety, and acreage for each contracted field.',
    icon: Sprout,
    group: 'plantation',
    to: '/field_operations/plantation',
  },
  {
    id: 'irrigation',
    title: 'Irrigation',
    description: 'Record irrigation rounds and water applications on each field.',
    icon: Droplet,
    group: 'plantation',
    to: '/field_operations/irrigation',
  },
  {
    id: 'rouging',
    title: 'Rouging',
    description: 'Log rouging rounds and off-type plants removed from the crop.',
    icon: Leaf,
    group: 'plantation',
    to: '/field_operations/rouging',
  },
  {
    id: 'strip-test-pre-dehaulming',
    title: 'Strip test pre-dehaulming',
    description: 'Record strip-test results and tuber checks before dehaulming.',
    icon: Ruler,
    group: 'plantation',
    to: '/field_operations/strip-test-pre-dehaulming',
  },
  {
    id: 'strip-test-post-dehaulming',
    title: 'Strip test post-dehaulming',
    description: 'Record strip-test results and tuber checks after dehaulming.',
    icon: Ruler,
    group: 'plantation',
    to: '/field_operations/strip-test-post-dehaulming',
  },
  {
    id: 'dehaulming',
    title: 'Dehaulming',
    description: 'Capture dehaulming dates and haulm removal for each field.',
    icon: Scissors,
    group: 'plantation',
    to: '/field_operations/dehaulming',
  },
  {
    id: 'harvest',
    title: 'Harvest',
    description: 'Record harvest dates, bag quantities, and field yield.',
    icon: Wheat,
    group: 'plantation',
  },
  {
    id: 'field-visits-report',
    title: 'Regular field visit report',
    description: 'Review officer visit notes, findings, and inspection history by field.',
    icon: ClipboardList,
    group: 'field-officer',
    to: '/field_operations/field-visit',
  },
  {
    id: 'field-officer-tasks-report',
    title: 'Field officer tasks report',
    description: 'See assigned officer tasks, due work, and completion status.',
    icon: ListTodo,
    group: 'field-officer',
    to: '/field_operations/field-tasks',
  },
];
