'use client'
export default function StaffError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl p-8 space-y-4">
      <h1 className="text-2xl font-bold">
        Customer care is temporarily unavailable
      </h1>
      <p>
        The inbox could not load. Please try again. Existing conversations have
        not been deleted.
      </p>
      <button className="action" onClick={reset}>
        Try again
      </button>
    </main>
  )
}
