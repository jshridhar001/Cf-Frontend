import type { ReactNode } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import { Num, StatusBadge, Text } from '@/features/cf-report/components/cf-cells';
import {
  formatEnumLabel,
  formatReportDate,
  formatReportDateTime,
} from '@/features/cf-report/lib/format-cf-report';
import type { CfFarmerEntry, CfField } from '@/features/cf-report/types';
import { formatUpTo2Decimals } from '@/lib/format-number';

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-muted-foreground">{label}</span>
      <span>{children}</span>
    </div>
  );
}

function FactGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">{children}</div>;
}

function Block({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3 first:border-t-0 first:pt-0">
      {children}
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return <p className="text-muted-foreground">No {label}.</p>;
}

function dateRange(start: string, end: string | null) {
  const from = formatReportDate(start);
  const to = formatReportDate(end);
  if (!to || to === from) return from ?? '—';
  return `${from} – ${to}`;
}

function FieldDetails({ field }: { field: CfField }) {
  return (
    <Block>
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{field.name}</span>
        <span className="text-muted-foreground">
          {formatUpTo2Decimals(field.acres)} acres · {field.assignedOfficer.name}
        </span>
      </div>
      {field.plantations.map((plantation) => (
        <div key={plantation.plantationId} className="flex flex-col gap-1">
          <span className="font-medium">
            Plantation · {plantation.variety} · {plantation.size}
          </span>
          <span className="text-muted-foreground">
            {plantation.bagCount} bags · {formatUpTo2Decimals(plantation.acresPlanted)} acres ·{' '}
            {dateRange(plantation.startDate, plantation.endDate)}
          </span>
          {plantation.remarks ? <span>{plantation.remarks}</span> : null}
          {plantation.scheduledTasks.map((task) => (
            <span key={task.taskId} className="flex flex-wrap items-center gap-2 pl-3">
              {formatEnumLabel(task.activityType)} · due {formatReportDate(task.dueDate)}
              <StatusBadge status={task.status} />
            </span>
          ))}
        </div>
      ))}
      {field.irrigations.map((irrigation) => (
        <span key={irrigation.irrigationId}>
          Irrigation {irrigation.cycleNumber} ·{' '}
          {dateRange(irrigation.startDate, irrigation.endDate)}
          {irrigation.remarks ? ` · ${irrigation.remarks}` : ''}
        </span>
      ))}
      {field.rougings.map((rouging) => (
        <span key={rouging.rougingId}>
          Rouging · {dateRange(rouging.startDate, rouging.endDate)}
          {rouging.virusInfectedPlantsRemoved
            ? ` · ${formatUpTo2Decimals(rouging.virusInfectedPlantsRemoved)} virus plants removed`
            : ''}
          {rouging.offVarietyTypeRemoval
            ? ` · ${formatUpTo2Decimals(rouging.offVarietyTypeRemoval)} off-variety removed`
            : ''}
          {rouging.remarks ? ` · ${rouging.remarks}` : ''}
        </span>
      ))}
      {field.dehaulmings.map((dehaulming) => (
        <span key={dehaulming.dehaulmingId}>
          Dehaulming · {dateRange(dehaulming.startDate, dehaulming.endDate)}
          {dehaulming.remarks ? ` · ${dehaulming.remarks}` : ''}
        </span>
      ))}
      {field.stripTests.map((stripTest) => (
        <div key={stripTest.stripTestId} className="flex flex-col gap-1">
          <span>
            Strip test · {stripTest.groupName} · {formatEnumLabel(stripTest.type)} ·{' '}
            {dateRange(stripTest.startDate, stripTest.endDate)}
          </span>
          <span className="text-muted-foreground">
            {formatUpTo2Decimals(stripTest.stripLength)} ×{' '}
            {formatUpTo2Decimals(stripTest.stripWidth)} · {stripTest.numberOfPlants} plants
            {stripTest.stemsPerPlant != null
              ? ` · ${formatUpTo2Decimals(stripTest.stemsPerPlant)} stems/plant`
              : ''}
          </span>
          {stripTest.tubers.map((tuber) => (
            <span key={tuber.tuberSize} className="pl-3">
              {tuber.tuberSize} · {formatUpTo2Decimals(tuber.quantity)} ·{' '}
              {formatUpTo2Decimals(tuber.weightKg)} kg
            </span>
          ))}
        </div>
      ))}
      {field.fieldVisits.map((visit) => (
        <span key={visit.fieldVisitId}>
          Visit · {dateRange(visit.startDate, visit.endDate)} · {visit.observations}
          {visit.createdBy ? ` (${visit.createdBy})` : ''}
        </span>
      ))}
    </Block>
  );
}

function FarmerItem({ entry }: { entry: CfFarmerEntry }) {
  const { farmer, summary } = entry;
  const summaryFacts = [
    ['Contracts', summary.contracts],
    ['Contracted bags', summary.contractedBags],
    ['Contracted acres', summary.contractedAcres],
    ['Requisitioned bags', summary.requisitionedBags],
    ['Dispatched bags', summary.dispatchedBags],
    ['Remaining to dispatch bags', summary.remainingBags],
    ['Remaining to dispatch acres', summary.remainingAcres],
    ['Remaining to request bags', summary.remainingToRequestBags],
    ['Remaining to request acres', summary.remainingToRequestAcres],
    ['Fields', summary.totalFields],
    ['Field acres', summary.totalAcres],
    ['Acres planted', summary.totalAcresPlanted],
  ] as const;

  return (
    <Item variant="outline" size="sm" className="items-start">
      <ItemHeader className="gap-3">
        <ItemContent className="min-w-0">
          <ItemTitle>{farmer.name}</ItemTitle>
          <ItemDescription>
            {farmer.family ? `${farmer.family.name} · ` : ''}
            {farmer.accountNumber} · {farmer.station.name}
          </ItemDescription>
        </ItemContent>
      </ItemHeader>
      <ItemContent className="w-full">
        <FactGrid>
          {summaryFacts.map(([label, value]) => (
            <Fact key={label} label={label}>
              <Num value={value} />
            </Fact>
          ))}
        </FactGrid>
        <Accordion type="multiple" className="mt-2 w-full">
          <AccordionItem value="contracts">
            <AccordionTrigger className="p-3">
              Contracts ({entry.seedContracted.length})
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              {entry.seedContracted.length === 0 ? <Empty label="contracts" /> : null}
              {entry.seedContracted.map((contract) => (
                <Block key={contract.contractId}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{contract.variety.name}</span>
                    <StatusBadge status={contract.status} />
                  </div>
                  <FactGrid>
                    <Fact label="Contract date">
                      <Text value={formatReportDate(contract.contractDate)} />
                    </Fact>
                    <Fact label="Contracted">
                      {contract.requestedBags ?? '—'} bags / {contract.requestedAcres ?? '—'} acres
                    </Fact>
                    <Fact label="Fulfilled (DB)">
                      {contract.fulfilledBags} bags / {contract.fulfilledAcres} acres
                    </Fact>
                    <Fact label="Dispatched">
                      {contract.dispatchedBags ?? '—'} bags / {contract.dispatchedAcres ?? '—'}{' '}
                      acres
                    </Fact>
                    <Fact label="Remaining to dispatch">
                      {contract.remainingBags ?? '—'} bags / {contract.remainingAcres ?? '—'} acres
                    </Fact>
                    <Fact label="Remaining to request">
                      {contract.remainingToRequestBags ?? '—'} bags /{' '}
                      {contract.remainingToRequestAcres ?? '—'} acres
                    </Fact>
                  </FactGrid>
                  {contract.dispatchedSizes.length > 0 ? (
                    <span className="text-muted-foreground">
                      {contract.dispatchedSizes
                        .map((size) => `${size.sizeName}: ${size.bags} bags`)
                        .join(', ')}
                    </span>
                  ) : null}
                  {contract.remarks ? <span>{contract.remarks}</span> : null}
                </Block>
              ))}
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="requisitions">
            <AccordionTrigger className="p-3">
              Requisitions ({entry.seedRequisitions.length})
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              {entry.seedRequisitions.length === 0 ? <Empty label="requisitions" /> : null}
              {entry.seedRequisitions.map((requisition) => (
                <Block key={requisition.requisitionId}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">
                      {formatReportDate(requisition.deliveryDate)}
                    </span>
                    <StatusBadge status={requisition.status} />
                  </div>
                  <FactGrid>
                    <Fact label="Bags">
                      <Num value={requisition.bags} />
                    </Fact>
                    <Fact label="Acres">
                      <Num value={requisition.acres} />
                    </Fact>
                    <Fact label="Approved at">
                      <Text value={formatReportDateTime(requisition.approvedAt)} />
                    </Fact>
                    <Fact label="Rejected at">
                      <Text value={formatReportDateTime(requisition.rejectedAt)} />
                    </Fact>
                  </FactGrid>
                  {requisition.rejectionRemarks ? (
                    <span>{requisition.rejectionRemarks}</span>
                  ) : null}
                </Block>
              ))}
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="dispatches">
            <AccordionTrigger className="p-3">
              Dispatches ({entry.seedDispatched.length})
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              {entry.seedDispatched.length === 0 ? <Empty label="dispatches" /> : null}
              {entry.seedDispatched.map((dispatch) => (
                <Block key={dispatch.dispatchRequisitionId}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">
                      {formatReportDate(dispatch.dispatchDate) ?? '—'} · {dispatch.toLocation}
                    </span>
                    <StatusBadge status={dispatch.status} />
                  </div>
                  <FactGrid>
                    <Fact label="Truck">
                      <Text value={dispatch.truckNumber} />
                    </Fact>
                    <Fact label="Receive status">
                      <StatusBadge status={dispatch.receiveStatus} />
                    </Fact>
                    <Fact label="Received at">
                      <Text value={formatReportDateTime(dispatch.receivedAt)} />
                    </Fact>
                    <Fact label="Total bags">
                      <Num value={dispatch.totalBags} />
                    </Fact>
                  </FactGrid>
                  {dispatch.sizeLines.map((line) => (
                    <span key={`${line.facility}-${line.size}-${line.generation}`}>
                      {line.facility} · {line.size} · {line.generation} · {line.bags} bags
                    </span>
                  ))}
                </Block>
              ))}
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="fields">
            <AccordionTrigger className="p-3">Fields ({entry.fields.length})</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3">
              {entry.fields.length === 0 ? <Empty label="fields" /> : null}
              {entry.fields.map((field) => (
                <FieldDetails key={field.fieldId} field={field} />
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </ItemContent>
    </Item>
  );
}

export function FarmerMobileList({ farmers }: { farmers: CfFarmerEntry[] }) {
  if (farmers.length === 0) {
    return (
      <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
        No results.
      </div>
    );
  }

  return (
    <ItemGroup>
      {farmers.map((entry) => (
        <FarmerItem key={entry.farmer.id} entry={entry} />
      ))}
    </ItemGroup>
  );
}
