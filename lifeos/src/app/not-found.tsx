import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <p className="text-sm font-medium text-royal-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-navy-900">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500">The page you&apos;re looking for doesn&apos;t exist.</p>
      <ButtonLink href="/" className="mt-6">Back to dashboard</ButtonLink>
    </div>
  );
}
