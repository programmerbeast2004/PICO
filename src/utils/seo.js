const SITE_URL = 'https://pico.its-apoorv.me'

const ROUTE_SEO = {
  entry: {
    path: '/',
    title: 'PICO ✦ — Free Online Comic Café Photobooth & 4-Cut Strip Studio',
    description:
      'Snap 4-cut photobooth strips free in your browser. Features instant or timed countdown, front & back camera switching, comic filters, stickers, HD PNG export, and printable multi-strip cut sheets.',
  },
  booth: {
    path: '/booth',
    title: 'Camera Booth — PICO ✦ Online 4-Cut Photobooth',
    description:
      'Take up to 4 live photobooth shots with front or back camera, natural or vintage/manga filters, brightness & contrast sliders, instant or countdown timer, or upload your own photos.',
  },
  studio: {
    path: '/studio',
    title: 'Strip Studio & Custom Print — PICO ✦ Photobooth',
    description:
      'Customize your 4-cut strip or 2×2 card with frames, pastel backgrounds, stickers, and text. Download lossless 6× HD PNG or compose full A4, Letter, 4×6" & 5×7" print sheets with dashed cut guides.',
  },
  developer: {
    path: '/developer',
    title: 'Developer & Story — About PICO ✦ by Apoorv Mehrotra',
    description:
      'Read the story and idea behind PICO Photobooth Studio, built by Apoorv Mehrotra. Crafted for playful, private in-browser memories with zero sign-up.',
  },
}

function setMetaTag(attrName, attrVal, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrVal}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrVal)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonicalLink(href) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

export function applyRouteSEO(pageId) {
  const meta = ROUTE_SEO[pageId] || ROUTE_SEO.entry
  const canonicalUrl = `${SITE_URL}${meta.path}`

  document.title = meta.title
  setCanonicalLink(canonicalUrl)

  setMetaTag('name', 'description', meta.description)
  setMetaTag('property', 'og:url', canonicalUrl)
  setMetaTag('property', 'og:title', meta.title)
  setMetaTag('property', 'og:description', meta.description)
  setMetaTag('name', 'twitter:url', canonicalUrl)
  setMetaTag('name', 'twitter:title', meta.title)
  setMetaTag('name', 'twitter:description', meta.description)
}
