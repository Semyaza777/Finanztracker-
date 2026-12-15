import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center pt-safe text-center">
      <p className="mt-24 text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 text-2xl font-bold text-fg">Seite nicht gefunden</h1>
      <p className="mt-1 text-[15px] text-muted">Diese Seite gibt es leider nicht.</p>
      <ButtonLink href="/" className="mt-8">Zur Startseite</ButtonLink>
    </div>
  );
}
