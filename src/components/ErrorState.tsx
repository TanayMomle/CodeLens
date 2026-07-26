export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-lg border border-red-900 bg-red-950/40 p-6">
      <h2 className="text-lg font-medium text-red-200">Analysis failed</h2>
      <p className="mt-1 text-sm text-red-300/90">{message}</p>
    </div>
  )
}
