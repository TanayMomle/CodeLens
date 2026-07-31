import { type ChangeEvent } from 'react'

interface UploadPanelProps {
  code: string
  filename: string
  disabled: boolean
  onCodeChange: (value: string) => void
  onFilenameChange: (value: string) => void
  onUpload: (file: File) => void
  onRun: () => void
}

export function UploadPanel(props: UploadPanelProps) {
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      props.onUpload(file)
    }
  }

  const inputClass =
    'mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40'

  return (
    <section
      aria-labelledby="upload-heading"
      className="rounded-lg border border-slate-800 bg-slate-900 p-4 sm:p-6"
    >
      <h2 id="upload-heading" className="text-lg font-semibold">
        Analyze source code
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="filename" className="block text-sm text-slate-300">
            File name
          </label>
          <input
            id="filename"
            type="text"
            value={props.filename}
            onChange={(event) => props.onFilenameChange(event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="file" className="block text-sm text-slate-300">
            Upload file
          </label>
          <input
            id="file"
            type="file"
            onChange={handleFile}
            className="mt-1 block w-full text-sm text-slate-400 file:mr-3 file:rounded-md file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-slate-200"
          />
        </div>
      </div>
      <div className="mt-4">
        <label htmlFor="code" className="block text-sm text-slate-300">
          Source code
        </label>
        <textarea
          id="code"
          value={props.code}
          rows={10}
          spellCheck={false}
          onChange={(event) => props.onCodeChange(event.target.value)}
          className={`${inputClass} font-mono`}
        />
      </div>
      <div className="mt-4">
        <button
          type="button"
          onClick={props.onRun}
          disabled={props.disabled || props.code.trim().length === 0}
          className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Run analysis
        </button>
      </div>
    </section>
  )
}
