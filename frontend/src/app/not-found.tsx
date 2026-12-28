import { ButtonLink, Card } from "@/components/common";

export default function NotFound() {
  return (
    <div className="container-page py-24">
      <Card className="mx-auto max-w-md py-10 text-center">
        <p className="text-5xl font-semibold tracking-tight text-violet-600">404</p>
        <h1 className="mt-3 text-xl font-semibold">This page doesn't exist</h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)]">
          The link may be outdated. Head back to your dashboard to keep going.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <ButtonLink href="/dashboard" variant="brand">Dashboard</ButtonLink>
          <ButtonLink href="/" variant="ghost">Home</ButtonLink>
        </div>
      </Card>
    </div>
  );
}
