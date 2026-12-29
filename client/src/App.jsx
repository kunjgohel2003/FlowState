export default function App() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--ink)] p-6">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-white text-lg font-extrabold">
          FS
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">FLOWSTATE</h1>
        <p className="mt-1 text-xs font-semibold tracking-widest text-[var(--muted)]">
          FLOW · FOCUS · FORWARD
        </p>
        <p className="mt-4 text-sm text-[var(--muted)]">
          Frontend foundation is live. Ready to add API client, Contexts, Hooks, and UI views step by step.
        </p>
      </div>
    </div>
  );
}
