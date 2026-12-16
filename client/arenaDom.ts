/** Mutable handles to the stage DOM, filled by ArenaStage's ref callbacks and read by the FX runner. */
export interface ArenaDom {
  stage: HTMLDivElement | null;
  fx: HTMLDivElement | null;
  fly: HTMLDivElement | null;
  flash: HTMLDivElement | null;
  selfHud: HTMLDivElement | null;
  foeHud: HTMLDivElement | null;
  selfHpTrack: HTMLDivElement | null;
  foeHpTrack: HTMLDivElement | null;
  selfMana: HTMLDivElement | null;
  foeMana: HTMLDivElement | null;
  selfShield: HTMLDivElement | null;
  foeShield: HTMLDivElement | null;
  selfWards: HTMLDivElement | null;
  foeWards: HTMLDivElement | null;
  field: HTMLDivElement | null;
  fieldHint: HTMLDivElement | null;
  queueRow: HTMLDivElement | null;
  selfRow: HTMLDivElement | null;
  foeRow: HTMLDivElement | null;
  selfAsides: HTMLDivElement | null;
  foeAsides: HTMLDivElement | null;
  logItems: HTMLDivElement | null;
  playerHand: HTMLDivElement | null;
  oppCards: HTMLDivElement | null;
  timerWrap: HTMLDivElement | null;
  timerText: HTMLSpanElement | null;
  deckLabel: HTMLSpanElement | null;
  discardLabel: HTMLSpanElement | null;
}

export function createArenaDom(): ArenaDom {
  return {
    stage: null,
    fx: null,
    fly: null,
    flash: null,
    selfHud: null,
    foeHud: null,
    selfHpTrack: null,
    foeHpTrack: null,
    selfMana: null,
    foeMana: null,
    selfShield: null,
    foeShield: null,
    selfWards: null,
    foeWards: null,
    field: null,
    fieldHint: null,
    queueRow: null,
    selfRow: null,
    foeRow: null,
    selfAsides: null,
    foeAsides: null,
    logItems: null,
    playerHand: null,
    oppCards: null,
    timerWrap: null,
    timerText: null,
    deckLabel: null,
    discardLabel: null,
  };
}
