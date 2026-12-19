export default function LocaleLoading() {
  return (
    <div className="space-y-10" aria-busy="true">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="h-4 w-40 rounded bg-elevated" />
          <div className="h-12 w-full max-w-xl rounded bg-elevated" />
          <div className="h-16 w-full max-w-lg rounded bg-elevated" />
        </div>
        <div className="h-48 rounded-xl border border-border bg-surface lg:col-span-5" />
      </div>
      <div className="h-36 rounded-xl border border-border bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-36 rounded-xl border border-border bg-surface" />
        <div className="h-36 rounded-xl border border-border bg-surface" />
      </div>
    </div>
  );
}
