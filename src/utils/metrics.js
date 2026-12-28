// Only published page paths. Never send query strings, example selections, answers or saved progress.
export function pageView(event) {
  if (event.type !== 'pageview') return null
  try {
    const url = new URL(event.url)
    if (!['tenhurdles.com', 'www.tenhurdles.com'].includes(url.hostname)) return null
    if (url.pathname === '/' && url.hash === '#practice') url.pathname = '/practice'
    if (!/^\/(?:practice|hurdles\/[123]\/?)?$/.test(url.pathname)) return null
    url.search = ''
    url.hash = ''
    return { ...event, url: url.href }
  } catch { return null }
}
