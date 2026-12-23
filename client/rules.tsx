/** The game's rules, in the order a new player meets them. Shared by the Library and the help modal. */
export function RulesBlock() {
  return (
    <div className="cards-lib__rules">
      <span><b>Energy</b> refills to 4 each turn; bonus energy stacks above the cap.</span>
      <span><b>Wards</b> are cards with <b>Block</b>. Damage hits your oldest ward first, the ward keeps whatever Block it has left, and wards stay until destroyed.</span>
      <span><b>Shatter</b> destroys a ward outright, Block and all. <b>Reinforce</b> adds Block to a ward you already have.</span>
      <span><b>Queue</b> cards on the mat, then End Turn to resolve them left to right.</span>
      <span><b>Instants</b> resolve immediately when played.</span>
      <span><b>Round 1</b> is simultaneous: both players lock in, then cards resolve alternating from seat 0.</span>
      <span><b>Asides</b> sit beside a player and tick at the start of their turn for the listed rounds.</span>
      <span><b>Powers</b> stay in play and trigger whenever their text says so, at most twice a turn each and four times a turn in total.</span>
      <span><b>Marks</b> are tags left on a seat. Playing a card with a matching tag consumes the mark and fires a combo.</span>
      <span><b>Combos</b> are named after their pair, e.g. <b>Fire + Poison</b>; hover the chip on the table for the effect.</span>
      <span><b>Poison</b> deals its damage at the victim’s turn start, ignoring wards.</span>
      <span><b>Strength</b> adds +1 damage per hit per stack; <b>Vulnerable</b> takes 50% more, <b>Weak</b> deals 50% less. Each fades by 1 per round.</span>
      <span><b>Bleed</b>: lose HP equal to stacks at your turn end, then lose 1 stack.</span>
      <span><b>Lose HP</b> is never stopped by wards. <b>Damage</b> is: it hits wards first.</span>
      <span><b>Tags</b> are a card’s hidden flavour labels (fire, frost, poison, steel, arcane, ward, heal, draw, energy). They change no numbers; they decide which combos fire.</span>
      <span><b>Arena collapse</b>: from round 16 both duelists lose 2 HP per round more than the last, so stalemates cannot last forever.</span>
    </div>
  );
}

/** Rules shown in a modal, for the lobby and the match HUD. */
export function RulesPanel() {
  return (
    <div className="rules-panel">
      <h2 className="rules-panel__title">How Cardlash works</h2>
      <p className="rules-panel__lead">
        You and your opponent each build a deck, then trade turns placing cards on the table. Bring the
        opponent to 0 HP.
      </p>
      <RulesBlock />
    </div>
  );
}
