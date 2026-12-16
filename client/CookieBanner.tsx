export function CookieBanner({ onAccept, onOpenPolicy }: { onAccept: () => void; onOpenPolicy: () => void }) {
  return (
    <div className="cookie-banner" role="region" aria-label="Cookie notice">
      <div className="cookie-banner__text">
        Cardlash uses only essential cookies to keep you signed in. No tracking or advertising cookies.
      </div>
      <div className="cookie-banner__actions">
        <button className="ghost-btn ghost-btn--sm" type="button" onClick={onOpenPolicy}>
          Cookie Policy
        </button>
        <button className="gold-btn cookie-banner__accept" type="button" onClick={onAccept}>
          Accept
        </button>
      </div>
    </div>
  );
}
