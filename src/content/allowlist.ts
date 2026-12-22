// Which sites may go in the assistant's library (content/knowledge-sources.yaml
// and article sources). Enforced when the library is built.
export const allowlist = ['.gov', '.edu', 'consumerfinance.gov', 'studentaid.gov', 'investor.gov']

export function isAllowedUrl(value: string) {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false
  const host = url.hostname.toLowerCase()
  return allowlist.some((entry) =>
    entry.startsWith('.') ? host.endsWith(entry) : host === entry || host.endsWith(`.${entry}`),
  )
}
