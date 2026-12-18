'use client'
// Blue Nile gift popup — same design and logic as the Aurelia site's popup, with DiamondCritics
// affiliate links (chan=Popup) and DiamondCritics fonts. Edit COPY / links / end date at the top.

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

// ---- Offer settings (edit here when Blue Nile changes the offer) -------
const DELAY_MS = 20_000 // slide in after 20 seconds on the page
const OFFER_ENDS = new Date('2027-02-14T23:59:59') // stops showing after Valentine's Day
const MAX_SHOWS = 2 // shown at most this many times per visitor, ever
const GAP_HOURS = 24 // wait at least this long before the 2nd showing
const LINK_EARRINGS = 'https://www.bluenile.com/jewelry?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=popup'
const LINK_GIFTS = 'https://www.bluenile.com/jewelry/todays-jewelry-deals?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=popup'

const COPY = {
  eyebrow: 'Holiday Gift Deal',
  headline1: 'Give a Diamond.',
  headline2: 'Get Diamonds Back.',
  offer: "Holiday, anniversary or Valentine's? Spend $1,500+ and get lab-grown diamond earrings free.*",
  cta: 'Claim my free earrings',
  link: 'Or shop gifts up to 50% off*',
  fine: '*Offer and terms by Blue Nile. Affiliate link: we may earn a commission.',
}

const STORAGE_KEY = 'dc_bn_popup_v1'
const HIDE_ON = ['/keystatic', '/contact', '/privacy-policy', '/affiliate-disclosure']

// Card needs this much screen. Smaller screens (tiny phones, phones turned
// sideways, short laptop windows) skip the popup instead of showing it cut off.
function screenFits(): boolean {
  const w = window.innerWidth
  const h = window.innerHeight
  if (w >= 640) return h >= 560 // desktop card is 600x437 + 96px from bottom
  return w >= 340 && h >= 620 // mobile card is up to 330x558
}
// ------------------------------------------------------------------------

declare global {
  interface Window { gtag?: (...args: unknown[]) => void }
}

function track(action: string) {
  window.gtag?.('event', action, { event_category: 'bluenile_popup' })
}

type PopState = { shows: number; last: number; clicked: boolean }

function readState(): PopState {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return { shows: Number(s.shows) || 0, last: Number(s.last) || 0, clicked: !!s.clicked }
  } catch { return { shows: 0, last: 0, clicked: false } }
}

function saveState(s: PopState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)) } catch {}
}

export default function BlueNilePopup() {
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    // ?bn_preview=1 shows it after 1s and ignores the show limit, for testing
    const preview = new URLSearchParams(window.location.search).has('bn_preview')
    if (!preview) {
      if (Date.now() > OFFER_ENDS.getTime()) return
      if (HIDE_ON.some(p => pathname.startsWith(p))) return
      const st = readState()
      if (st.clicked) return // already went to Blue Nile: never again
      if (st.shows >= MAX_SHOWS) return
      if (st.last && Date.now() - st.last < GAP_HOURS * 3_600_000) return
      try { if (sessionStorage.getItem(STORAGE_KEY)) return } catch {}
    }
    // Only show to someone who has interacted (scroll, tap, click, key).
    // Google stops measuring LCP at the first interaction, so the popup image
    // can never become the page's LCP element. It also skips idle tabs and bots.
    let interacted = false
    const markInteracted = () => { interacted = true }
    const evs = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const
    evs.forEach(ev => window.addEventListener(ev, markInteracted, { passive: true, once: true }))

    const t = setTimeout(() => {
      if (!preview && !interacted) return // idle visitor: do not show, not counted
      if (!preview && !screenFits()) return // checked at show time, not counted
      setOpen(true)
      track('popup_view')
      if (!preview) {
        const st = readState()
        saveState({ ...st, shows: st.shows + 1, last: Date.now() })
      }
      try { sessionStorage.setItem(STORAGE_KEY, '1') } catch {}
    }, preview ? 1000 : DELAY_MS)
    return () => {
      clearTimeout(t)
      evs.forEach(ev => window.removeEventListener(ev, markInteracted))
    }
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close('esc') }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function close(how: string) {
    track(`popup_close_${how}`)
    setLeaving(true)
    setTimeout(() => { setOpen(false); setLeaving(false) }, 350)
  }

  function clicked(which: string) {
    track(`popup_click_${which}`)
    if (!new URLSearchParams(window.location.search).has('bn_preview')) {
      saveState({ ...readState(), clicked: true })
    }
    setOpen(false)
  }

  if (!open) return null

  return (
    <div role="dialog" aria-labelledby="bn-pop-title" className={`bnp ${leaving ? 'bnp-out' : ''}`}>
      {/* Desktop only: soft dark fade on the left so text stays readable on the lighter lower half */}
      <div aria-hidden="true" className="bnp-fade" />

      <button onClick={() => close('x')} aria-label="Close offer" className="bnp-x">
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {/* Text block: centred over the empty top 58% on mobile, left column on desktop */}
      <div className="bnp-body">
        <p className="bnp-eye"><span aria-hidden="true" className="bnp-eye-line" />{COPY.eyebrow}</p>

        <h2 id="bn-pop-title" className="bnp-h">
          {COPY.headline1}
          <br />
          <span className="bnp-shine">{COPY.headline2}</span>
        </h2>

        <p className="bnp-offer">{COPY.offer}</p>

        <a href={LINK_EARRINGS} target="_blank" rel="sponsored nofollow noopener" onClick={() => clicked('earrings')} className="bnp-cta">
          {COPY.cta}
          <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>

        <a href={LINK_GIFTS} target="_blank" rel="sponsored nofollow noopener" onClick={() => clicked('gifts')} className="bnp-link">
          {COPY.link}
        </a>

        <p className="bnp-fine">{COPY.fine}</p>
      </div>

      {/* Self-contained styles (same measurements as the Aurelia popup). Plain classes, so the site's
          global reset and Tailwind version can't change the layout. */}
      <style>{`
        .bnp{position:fixed;z-index:9999;bottom:16px;left:50%;transform:translateX(-50%);width:min(86vw,330px);aspect-ratio:780/1319;overflow:hidden;border-radius:16px;
          box-shadow:0 24px 60px -12px rgba(0,0,0,.55),0 0 0 1px rgba(227,194,122,.25);background:#3d2608 url('/images/popup/bn-gift-mobile.jpg') center bottom/cover no-repeat;
          color:#fbf3e4;font-family:var(--body);animation:bnUp .55s cubic-bezier(.2,.8,.2,1) both}
        .bnp-out{animation:bnDown .35s ease-in both}
        .bnp-fade{display:none}
        .bnp-x{position:absolute;right:10px;top:10px;z-index:10;display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:9999px;background:transparent;color:#f0dfba;cursor:pointer}
        .bnp-x:hover{background:rgba(255,255,255,.1)}
        .bnp-x:focus-visible{outline:2px solid #e3c27a}
        .bnp-body{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:58%;padding:0 20px;text-align:center}
        .bnp-eye{display:flex;align-items:center;gap:8px;margin:0;font-size:10px;line-height:1.5;text-transform:uppercase;letter-spacing:.26em;color:#e3c27a}
        .bnp-eye-line{display:none;width:24px;height:1px;background:#e3c27a}
        .bnp-h{margin:10px 0 0;font-family:var(--heading);font-weight:300;font-size:27px;line-height:1.1;color:inherit}
        .bnp-shine{font-style:italic;background:linear-gradient(90deg,#e3c27a,#fff4d6,#e3c27a);-webkit-background-clip:text;background-clip:text;color:transparent}
        .bnp-offer{margin:10px 0 0;font-size:13px;line-height:1.375;color:#f0e4cc}
        .bnp-cta{margin-top:16px;display:inline-flex;width:100%;align-items:center;justify-content:center;gap:8px;padding:12px 20px;border-radius:9999px;font-size:14px;font-weight:500;line-height:1.4;color:#fbf3e4;text-decoration:none;
          background:linear-gradient(180deg,#a3122a,#7a0c1e);box-shadow:0 10px 24px -10px rgba(122,12,30,.9),inset 0 1px 0 rgba(255,255,255,.18);position:relative;overflow:hidden}
        .bnp-cta::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,240,200,.35) 50%,transparent 70%);transform:translateX(-120%);animation:bnSheen 1.1s ease-out 1.2s 2}
        .bnp-cta:hover{filter:brightness(1.12)}
        .bnp-cta:focus-visible{outline:2px solid #f3dc9b}
        .bnp-link{margin-top:10px;font-size:12.5px;line-height:1.4;color:#f0dfba;text-decoration:underline;text-decoration-color:rgba(227,194,122,.6);text-underline-offset:4px}
        .bnp-link:hover{color:#fff}
        .bnp-fine{margin:10px 0 0;font-size:9.5px;line-height:1.375;color:rgba(216,195,155,.85)}
        @media (min-width:640px){
          .bnp{left:auto;right:24px;bottom:96px;transform:none;width:600px;aspect-ratio:1329/969;background-image:url('/images/popup/bn-gift-desktop.jpg');background-position:center;animation-name:bnRight}
          .bnp-out{animation-name:bnRightOut}
          .bnp-fade{display:block;position:absolute;inset:0;background:linear-gradient(90deg,rgba(28,16,3,.55) 0%,rgba(28,16,3,.3) 38%,rgba(28,16,3,0) 58%)}
          .bnp-body{height:100%;align-items:flex-start;padding:0 32px;text-align:left}
          .bnp-eye{font-size:11px}
          .bnp-eye-line{display:inline-block}
          .bnp-h{margin-top:12px;font-size:36px;max-width:330px}
          .bnp-offer{margin-top:12px;max-width:225px;font-size:14px;line-height:1.625}
          .bnp-cta{margin-top:20px;width:auto}
          .bnp-link{font-size:13px}
          .bnp-fine{margin-top:16px;max-width:225px;font-size:10.5px}
        }
        @keyframes bnUp{from{opacity:0;transform:translate(-50%,40px)}to{opacity:1;transform:translate(-50%,0)}}
        @keyframes bnDown{to{opacity:0;transform:translate(-50%,40px)}}
        @keyframes bnRight{from{opacity:0;transform:translateX(110%)}to{opacity:1;transform:none}}
        @keyframes bnRightOut{to{opacity:0;transform:translateX(110%)}}
        @keyframes bnSheen{to{transform:translateX(120%)}}
        @media (prefers-reduced-motion:reduce){.bnp,.bnp-out,.bnp-cta::after{animation:none}}
      `}</style>
    </div>
  )
}
