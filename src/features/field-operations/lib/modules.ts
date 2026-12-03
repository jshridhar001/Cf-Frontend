import {
  CalendarDays,
  ClipboardList,
  Droplet,
  Leaf,
  ListTodo,
  type LucideIcon,
  Ruler,
  Scissors,
  Sprout,
  Wheat,
} from 'lucide-react';

export type FieldOperationCard = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const FIELD_OPERATION_CARDS: readonly FieldOperationCard[] = [
  {
    id: 'plantation',
    title: 'Plantation',
    description: 'Record planting dates, varieties, and acreage across grower fields.',
    icon: Sprout,
  },
  {
    id: 'irrigation',
    title: 'Irrigation',
    description: 'Log irrigation rounds and water applications on contracted fields.',
    icon: Droplet,
  },
  {
    id: 'rouging',
    title: 'Rouging',
    description: 'Track rouging rounds and off-types removed from the crop.',
    icon: Leaf,
  },
  {
    id: 'strip-test',
    title: 'Strip test',
    description: 'Capture strip test results and tuber health checks.',
    icon: Ruler,
  },
  {
    id: 'dehaulming',
    title: 'Dehaulming',
    description: 'Record dehaulming dates and haulm removal on each field.',
    icon: Scissors,
  },
  {
    id: 'harvest',
    title: 'Harvest',
    description: 'Record harvest dates, quantities, and field yield.',
    icon: Wheat,
  },
  {
    id: 'field-visits-report',
    title: 'Field visits report',
    description: 'Review field visit records, notes, and inspection history.',
    icon: ClipboardList,
  },
  {
    id: 'field-officer-daily-report',
    title: 'Field officer daily report',
    description: 'See the daily activity submitted by field officers.',
    icon: CalendarDays,
  },
  {
    id: 'field-officer-tasks-report',
    title: 'Field officer tasks report',
    description: 'Review tasks assigned to field officers and their completion.',
    icon: ListTodo,
  },
];
