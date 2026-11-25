export default function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8" role="status">
      <span
        className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-line border-t-flare"
        aria-hidden
      />
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}
