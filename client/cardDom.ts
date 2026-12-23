import { CARDS } from '../shared/cards';
import type { CardId } from '../shared/types';
import { CRACK_SVG, PILL_ICON_SVG, cardArtFor, cardDescHtmlFor, pillInfoFor } from './cardArt';

/** Build a card element imperatively for fly / ghost effects (never React-managed). */
export function buildCardEl(
  cardId: CardId,
  opts: { pillValue?: number; cracks?: number; className?: string } = {},
): HTMLDivElement {
  const def = CARDS[cardId];
  const pill = pillInfoFor(cardId);
  const pillShown = opts.pillValue ?? pill.value;
  const el = document.createElement('div');
  el.className = `card card--${def.type}${opts.className ? ` ${opts.className}` : ''}`;
  el.dataset.card = cardId;
  const cracksStyle = opts.cracks != null ? ` style="opacity:${opts.cracks}"` : '';
  el.innerHTML = `
    <div class="card__cost">${def.cost}</div>
    <div class="card__type">${def.type}</div>
    <div class="card__frame">
      <div class="card__art">${cardArtFor(cardId)}</div>
      <div class="card__title">${def.name}</div>
      <div class="card__desc"><span>${cardDescHtmlFor(cardId)}</span></div>
    </div>
    ${pillShown != null ? `<div class="card__pill" title="${pill.label} ${pillShown}"><span class="card__pill-icon">${PILL_ICON_SVG[pill.icon]}</span><span class="card__pill-value">${pillShown}</span></div>` : ''}
    <div class="card__cracks"${cracksStyle}>${CRACK_SVG}</div>
    <div class="card__flash"></div>`;
  return el;
}
