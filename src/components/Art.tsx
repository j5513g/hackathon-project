// Original illustrations for "Cents & Sensibility": a cent coin, quill, ink and coins.

/** The coin logo, also used as the favicon (public/favicon.svg). */
export function CoinMark({ size = 32 }: { size?: number }) {
  return (
    <svg className="coin-mark" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" className="coin-face" />
      <circle cx="16" cy="16" r="11" className="coin-ring" />
      <path d="M20.2 12.2a5.2 5.2 0 1 0 0 7.6" className="coin-sign" />
      <path d="M16.8 8.6v14.8" className="coin-sign" />
    </svg>
  )
}

/** Hero: an inkwell and quill beside a stack of cent coins. */
export function HeroArt() {
  const coin = (y: number) => (
    <g key={y}>
      <path d={`M128 ${y}v11a38 10 0 0 0 76 0v-11`} className="art-coin-side" />
      <ellipse cx="166" cy={y} rx="38" ry="10" className="art-coin" />
    </g>
  )
  return (
    <svg className="hero-art" viewBox="0 0 240 210" aria-hidden="true">
      <path d="M10 196h220" className="art-line" />
      {[176, 162, 148, 134].map(coin)}
      <g className="art-cent">
        <path d="M172 129.5a8 4 0 1 0 0 9" />
        <path d="M167 126v16" />
      </g>
      <g className="art-float art-float-1">
        <circle cx="206" cy="58" r="13" className="art-coin" />
        <path d="M210.5 54a5 5 0 1 0 0 8" className="art-stroke" />
        <path d="M207 50v16" className="art-stroke" />
      </g>
      <g className="art-float art-float-2">
        <circle cx="150" cy="84" r="9" className="art-coin" />
        <path d="M153.2 81.2a3.5 3.5 0 1 0 0 5.6" className="art-stroke" />
        <path d="M150.8 78.4v11.2" className="art-stroke" />
      </g>
      <path d="M38 196v-34a10 10 0 0 1 10-10h34a10 10 0 0 1 10 10v34z" className="art-ink" />
      <path d="M52 152v-10h26v10" className="art-ink-neck" />
      <path d="M44 172h40" className="art-line" />
      <path d="M66 146 128 24" className="art-line" />
      <path d="M128 24c14 10 6 54-34 84 8-22 16-36 34-84z" className="art-feather" />
      <path d="M118 44l-12 4M112 58l-14 5M106 72l-14 6M100 86l-11 6" className="art-line art-barbs" />
    </svg>
  )
}
