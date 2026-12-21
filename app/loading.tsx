export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center section-surface">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-subtle"></div>
          <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-transparent border-t-(--accent) animate-spin"></div>
        </div>
        <p className="text-muted text-sm font-medium">Loading...</p>
      </div>
    </div>
  );
}
