import { useState } from 'react';
import type { CSSProperties, FocusEvent, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { CARDS } from '../shared/cards';
import type { CardId } from '../shared/types';
import { CRACK_SVG, PILL_ICON_SVG, cardArtFor, cardDescHtmlFor, pillInfoFor } from './cardArt';
import { CardBackContent } from './cardFlip';

interface CardViewProps {
  cardId: CardId;
  className?: string;
  /** Overrides the pill number (used by wards to show remaining Block HP). */
  pillValue?: number;
  /** Cracks overlay opacity, 0..1. Omit for no inline style. */
  cracks?: number;
  uid?: string;
  wardUid?: string;
  style?: CSSProperties;
  label?: string;
  /** Give the card a flippable back (off for wards, asides and tiny decorative copies). */
  back?: boolean;
  /** Pin the card on its back, as the Library's Details toggle does. */
  flipped?: boolean;
  onClick?: (event: MouseEvent<HTMLDivElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  onPointerDown?: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerEnter?: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLDivElement>) => void;
  onFocus?: (event: FocusEvent<HTMLDivElement>) => void;
  onBlur?: (event: FocusEvent<HTMLDivElement>) => void;
}

/** React-rendered card. Dynamic bits (pill number / cracks opacity) update in place. */
export function CardView({
  cardId,
  className,
  pillValue,
  cracks,
  uid,
  wardUid,
  style,
  label,
  back = true,
  flipped = false,
  onClick,
  onKeyDown,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
}: CardViewProps) {
  const def = CARDS[cardId];
  const pill = pillInfoFor(cardId);
  const pillShown = pillValue ?? pill.value;
  /** Tapping the corner button pins the back — the only route to it on a touch screen. */
  const [pinned, setPinned] = useState(false);
  const classes = `card card--${def.type}${back ? ' card--flippable' : ''}${flipped || pinned ? ' is-flipped' : ''}${className ? ` ${className}` : ''}`;
  const interactive = onClick != null;
  const face = (
    <>
      <div className="card__cost">{def.cost}</div>
      <div className="card__type" title={`Card type: ${def.type}`}>{def.type}</div>
      <div className="card__frame">
        <div className="card__art" dangerouslySetInnerHTML={{ __html: cardArtFor(cardId) }} />
        <div className="card__title">{def.name}</div>
        <div className="card__desc">
          <span dangerouslySetInnerHTML={{ __html: cardDescHtmlFor(cardId) }} />
        </div>
      </div>
      {pillShown != null && (
        <div className="card__pill" title={pillValue != null ? 'Block left' : `${pill.label} ${pillShown ?? ''}`.trim()}>
          <span className="card__pill-icon" dangerouslySetInnerHTML={{ __html: PILL_ICON_SVG[pill.icon] }} />
          <span className="card__pill-value">{pillShown}</span>
        </div>
      )}
      <div
        className="card__cracks"
        style={cracks != null ? { opacity: cracks } : undefined}
        dangerouslySetInnerHTML={{ __html: CRACK_SVG }}
      />
      <div className="card__flash" />
    </>
  );
  return (
    <div
      className={classes}
      data-card={cardId}
      data-uid={uid}
      data-ward={wardUid}
      style={style}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {back ? (
        <div className="card__flipper">
          <div className="card__face card__face--front">{face}</div>
          <div className="card__face card__face--back" aria-hidden="true">
            <div className="card__back">
              <CardBackContent cardId={cardId} />
            </div>
          </div>
        </div>
      ) : (
        face
      )}
      {back && (
        <button
          type="button"
          className="card__flipbtn"
          aria-label={pinned ? `Show the face of ${def.name}` : `Show the details on ${def.name}`}
          aria-pressed={pinned}
          onClick={event => {
            event.stopPropagation();
            setPinned(value => !value);
          }}
          onPointerDown={event => event.stopPropagation()}
          onPointerEnter={event => event.stopPropagation()}
          onKeyDown={event => event.stopPropagation()}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M11.5 2.5 14 5l-2.5 2.5M14 5H5.5A2.5 2.5 0 0 0 3 7.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.5 13.5 2 11l2.5-2.5M2 11h8.5A2.5 2.5 0 0 0 13 8.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** Shared SVG gradients/symbols referenced by <use href="#..."> across the match stage. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="purpleGem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0c4ff" />
          <stop offset="48%" stopColor="#9e4df0" />
          <stop offset="100%" stopColor="#4e1a8a" />
        </linearGradient>
        <linearGradient id="blueGem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b8f7ff" />
          <stop offset="48%" stopColor="#2bb4f6" />
          <stop offset="100%" stopColor="#115187" />
        </linearGradient>
        <linearGradient id="emptyGem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#434b70" />
          <stop offset="100%" stopColor="#1f233b" />
        </linearGradient>
        <g id="gem-purple">
          <polygon points="10,1 18,7 15,17 5,17 2,7" fill="url(#purpleGem)" stroke="#ebcbff" strokeWidth="1" />
          <polygon points="10,1 18,7 10,9 2,7" fill="rgba(255,255,255,0.32)" />
          <polygon points="10,9 18,7 15,17 10,17" fill="rgba(20,0,50,0.22)" />
        </g>
        <g id="gem-blue">
          <polygon points="10,1 18,7 15,17 5,17 2,7" fill="url(#blueGem)" stroke="#ccf9ff" strokeWidth="1" />
          <polygon points="10,1 18,7 10,9 2,7" fill="rgba(255,255,255,0.38)" />
          <polygon points="10,9 18,7 15,17 10,17" fill="rgba(0,30,70,0.2)" />
        </g>
        <g id="gem-empty">
          <polygon points="10,1 18,7 15,17 5,17 2,7" fill="url(#emptyGem)" stroke="#555e87" strokeWidth="1" />
          <polygon points="10,1 18,7 10,9 2,7" fill="rgba(255,255,255,0.08)" />
        </g>
        <linearGradient id="redGem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff6b6b" />
          <stop offset="100%" stopColor="#8f1414" />
        </linearGradient>
        <g id="gem-red">
          <polygon points="10,1 18,7 15,17 5,17 2,7" fill="url(#redGem)" stroke="#ffb3b3" strokeWidth="1" />
          <polygon points="10,1 18,7 10,9 2,7" fill="rgba(255,255,255,0.34)" />
          <polygon points="10,9 18,7 15,17 10,17" fill="rgba(80,0,0,0.28)" />
        </g>
        <linearGradient id="heartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff6b6e" />
          <stop offset="100%" stopColor="#b81f26" />
        </linearGradient>
        <g id="heart-icon">
          <path
            d="M13 22.5s-8.5-5.3-10.8-10.2C.4 8.3 3 4 7.2 4c2.4 0 4.4 1.3 5.8 3.2C14.4 5.3 16.4 4 18.8 4 23 4 25.6 8.3 23.8 12.3 21.5 17.2 13 22.5 13 22.5z"
            fill="url(#heartGrad)"
            stroke="#ffc4c6"
            strokeWidth="1.2"
          />
        </g>
        <g id="sword-mini">
          <path
            d="M12.2 1.8l1 1-7.4 7.4 1.4 1.4-1.1 1.1-1.7-1.7-2 2-1.1-1.1 2-2-1.7-1.7 1.1-1.1 1.4 1.4 7.4-7.4z"
            fill="#f0f5ff"
          />
        </g>
        <linearGradient id="shieldBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#363f5c" />
          <stop offset="100%" stopColor="#1d2236" />
        </linearGradient>
        <linearGradient id="topPanelFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#191b33" />
          <stop offset="100%" stopColor="#14162b" />
        </linearGradient>
        <linearGradient id="goldStrokeTop" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9e7b36" />
          <stop offset="18%" stopColor="#d8b460" />
          <stop offset="50%" stopColor="#f0cd78" />
          <stop offset="82%" stopColor="#d8b460" />
          <stop offset="100%" stopColor="#9e7b36" />
        </linearGradient>
        <linearGradient id="botPanelFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#191c34" />
          <stop offset="100%" stopColor="#111324" />
        </linearGradient>
        <linearGradient id="goldStrokeBot" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9e7b36" />
          <stop offset="18%" stopColor="#d8b460" />
          <stop offset="50%" stopColor="#f0cd78" />
          <stop offset="82%" stopColor="#d8b460" />
          <stop offset="100%" stopColor="#9e7b36" />
        </linearGradient>
        <linearGradient id="matSurface" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#171a21" />
          <stop offset="48%" stopColor="#1e222a" />
          <stop offset="100%" stopColor="#14171e" />
        </linearGradient>
        <radialGradient id="matSpotlight" cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="rgba(212, 162, 76, 0.07)" />
          <stop offset="100%" stopColor="rgba(20, 23, 30, 0)" />
        </radialGradient>
        <linearGradient id="matRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#23262e" />
          <stop offset="100%" stopColor="#12141a" />
        </linearGradient>
        <radialGradient id="matVignette" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor="rgba(10, 12, 28, 0)" />
          <stop offset="78%" stopColor="rgba(10, 12, 28, 0)" />
          <stop offset="100%" stopColor="rgba(8, 9, 22, 0.55)" />
        </radialGradient>
      </defs>
    </svg>
  );
}
