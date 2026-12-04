import { Link } from '@tanstack/react-router';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { FamilyMemberRow } from '@/features/family-profile/lib/to-family-view';

function MemberName({ id, name }: { id: string; name: string }) {
  return (
    <Link to="/farmers/$id" params={{ id }} className="font-medium text-primary">
      {name}
    </Link>
  );
}

export function FamilyMembers({ members }: { members: FamilyMemberRow[] }) {
  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Family members</CardTitle>
        <CardDescription className="hidden sm:block">
          The tabs below combine records from these farmers.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        <div className="hidden overflow-hidden rounded-md border md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead>Name</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Account type</TableHead>
                <TableHead>Station</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <MemberName id={member.id} name={member.name} />
                  </TableCell>
                  <TableCell>{member.accountNumber}</TableCell>
                  <TableCell>{member.mobileNumber}</TableCell>
                  <TableCell>{member.accountTypeLabel}</TableCell>
                  <TableCell>{member.station ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ItemGroup className="md:hidden">
          {members.map((member) => (
            <Item key={member.id} variant="outline" size="sm" className="items-start">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <MemberName id={member.id} name={member.name} />
                </ItemTitle>
                <ItemDescription>
                  {member.accountTypeLabel} · #{member.accountNumber}
                </ItemDescription>
                <ItemDescription>
                  {member.mobileNumber} · {member.station ?? '—'}
                </ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </PageCardContent>
    </PageCard>
  );
}
