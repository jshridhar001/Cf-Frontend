export function SeedContractSectionPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
