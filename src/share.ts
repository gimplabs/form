export async function shareLink(
  path: string,
  toast: (message: string) => void,
) {
  const url = `${window.location.origin}${path}`
  try {
    await navigator.clipboard.writeText(url)
    toast('Link copied to clipboard.')
  } catch {
    toast(`Share this link: ${url}`)
  }
}
