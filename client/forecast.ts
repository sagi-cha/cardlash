import type { CardId } from '../shared/types';

/**
 * UI-only forecast: simulate resolving queued cards against public information.
 * Mirrors engine damage rules for the attack cards in the pool.
 * The server remains authoritative; this never feeds back into game state.
 */
export interface Forecast {
  hpLoss: number;
  absorbed: number;
  lethal: boolean;
}

/** [base damage per hit, hit count] for forecastable attacks. */
const HITS: Partial<Record<CardId, readonly [number, number]>> = {
  strike: [6, 1],
  sunder: [8, 1],
  cleave: [4, 1],
  flurry: [2, 3],
  lunge: [9, 1],
  venomstrike: [5, 1],
  doomstrike: [4, 1],
  sabotage: [3, 1],
  ruin: [5, 1],
};

export function forecastDamage(
  queued: readonly CardId[],
  myStrength: number,
  foeHp: number,
  foeVuln: number,
  foeWardHps: readonly number[],
  myWeak = 0,
): Forecast {
  let strength = myStrength;
  let vuln = foeVuln;
  let weak = myWeak;
  const wards = foeWardHps.slice();
  let hpLoss = 0;
  let absorbed = 0;

  const dealOne = (base: number): void => {
    let raw = base + strength;
    if (weak > 0 && raw > 0) raw = Math.floor(raw / 2);
    let amount = vuln > 0 ? Math.floor(raw * 1.5) : raw;
    while (wards.length > 0 && amount > 0) {
      const take = Math.min(wards[0]!, amount);
      amount -= take;
      absorbed += take;
      if (take >= wards[0]!) wards.shift();
      else wards[0] = wards[0]! - take;
    }
    hpLoss += amount;
  };

  for (const cardId of queued) {
    if (hpLoss >= foeHp) break;
    switch (cardId) {
      case 'executioner': {
        const base = vuln > 0 ? 24 : 14;
        dealOne(base);
        break;
      }
      case 'sunder': {
        dealOne(8);
        if (hpLoss < foeHp) vuln += 2;
        break;
      }
      case 'sabotage': {
        dealOne(3);
        if (hpLoss < foeHp) vuln += 1;
        break;
      }
      case 'cleave': {
        dealOne(4);
        if (wards.length > 0) wards.shift();
        break;
      }
      case 'ruin': {
        dealOne(5);
        wards.length = 0;
        break;
      }
      case 'sharpen': strength += 2; break;
      case 'juggernaut': strength += 3; break;
      case 'whetstone': strength += 1; break;
      case 'frenzy': strength += 2; break;
      case 'rally': strength += 1; break;
      default: {
        const hit = HITS[cardId];
        if (hit) {
          for (let i = 0; i < hit[1]; i++) {
            if (hpLoss >= foeHp) break;
            // Lunge self-vuln does not affect this forecast (it hurts the caster).
            dealOne(hit[0]);
          }
        }
        break;
      }
    }
  }

  return { hpLoss: Math.min(hpLoss, foeHp), absorbed, lethal: hpLoss >= foeHp };
}
