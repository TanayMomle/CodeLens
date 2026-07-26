// Isolates the browser print side-effect: renders the self-contained report HTML
// in a hidden iframe and opens the print dialog. React components delegate here
// instead of calling window.print directly.
export function printReport(html: string): void {
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.position = 'fixed'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.srcdoc = html
  iframe.onload = () => {
    const frameWindow = iframe.contentWindow
    if (frameWindow) {
      frameWindow.focus()
      frameWindow.print()
    }
    setTimeout(() => {
      iframe.remove()
    }, 500)
  }
  document.body.appendChild(iframe)
}
