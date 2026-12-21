import { CtaLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center section-surface">
      <div className="text-center px-4">
        <h1 className="text-9xl font-bold text-accent mb-4">404</h1>
        <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">Page Not Found</h2>
        <p className="text-lg text-muted max-w-md mx-auto mb-8">
          Sorry, the page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <CtaLink href="/">Back to Home</CtaLink>
      </div>
    </div>
  );
}
