const PORTFOLIO_URL = 'https://abdo-oraby.myftp.org'
const PORTFOLIO_LABEL = 'abdo-oraby.myftp.org'

/** Developer signature. English only, always LTR. Colors follow the app theme. */
export default function DevCredit({ dark }: { dark: boolean }) {
  const accent = dark ? '#34d399' : '#059669'
  const accent2 = dark ? '#a7f3d0' : '#34d399'
  const muted = dark ? '#94a3b8' : '#64748b'
  return (
    <div
      dir="ltr"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textAlign: 'center', marginTop: 32, color: muted, direction: 'ltr' }}
    >
      <span style={{ fontFamily: '"Inter", sans-serif', fontSize: 10.5, fontWeight: 500, letterSpacing: '0.32em', textTransform: 'uppercase' }}>
        Designed &amp; Developed by
      </span>
      <a
        className="dev-credit__link"
        href={PORTFOLIO_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Abdelrahman Oraby — portfolio"
        style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}
      >
        <span
          className="dev-credit__name"
          style={{
            fontFamily: '"Great Vibes", "Playfair Display", cursive',
            lineHeight: 1.1,
            paddingInline: 6,
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Abdelrahman Oraby
        </span>
        <span
          className="dev-credit__url"
          style={{
            fontFamily: '"Playfair Display", serif',
            fontStyle: 'italic',
            fontSize: 13,
            letterSpacing: '0.04em',
            borderBottom: `1px solid ${accent}`,
            paddingBottom: 1,
          }}
        >
          {PORTFOLIO_LABEL}
        </span>
      </a>
    </div>
  )
}
