import { Link } from '@tanstack/react-router';

const linkClassName = 'font-medium text-primary hover:underline';

export function ReportFamilyLink({
  familyId,
  name,
}: {
  familyId: string | null | undefined;
  name: string | null | undefined;
}) {
  if (!name) return <span className="text-muted-foreground">—</span>;
  if (!familyId) return <span>{name}</span>;
  return (
    <Link to="/families/$id" params={{ id: familyId }} className={linkClassName}>
      {name}
    </Link>
  );
}

export function ReportFarmerLink({ farmerId, name }: { farmerId: string; name: string }) {
  return (
    <Link to="/farmers/$id" params={{ id: farmerId }} className={linkClassName}>
      {name}
    </Link>
  );
}

export function ReportFieldLink({
  farmerId,
  fieldId,
  name,
}: {
  farmerId: string;
  fieldId: string;
  name: string;
}) {
  return (
    <Link
      to="/farmers/$id/fields/$fieldId"
      params={{ id: farmerId, fieldId }}
      className={linkClassName}
    >
      {name}
    </Link>
  );
}
