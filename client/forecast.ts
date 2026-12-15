import type { CardId } from '../shared/types';

/**
 * UI-only forecast: simulate resolving my queued cards against public information
 * (my Strength, the opponent's Vulnerable and ward HP) to preview HP loss.
 * The server remains authoritative; this never feeds back into game state.
 */
export interface Forecast {
  /** HP the opponent would actually lose (after ward absorption), clamped to their HP. */
  hpLoss: number;
  /** Ward HP absorbed along the way. */
  absorbed: number;
  lethal: boolean;
}

export function forecastDamage(
  queued: readonly CardId[],
  myStrength: number,
  foeHp: number,
  foeVuln: number,
  foeWardHps: readonly number[],
): Forecast {
  let strength = myStrength;
  let vuln = foeVuln;
  const wards = foeWardHps.slice();
  let hpLoss = 0;
  let absorbed = 0;

  const deal = (base: number): void => {
    const raw = base + strength;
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
      case 'strike':
        deal(6);
        break;
      case 'sunder':
        deal(8);
        if (hpLoss < foeHp) vuln += 2;
        break;
      case 'sharpen':
        strength += 2;
        break;
      default:
        // Defend (ward), Venom (future poison) and Regrowth deal no immediate damage.
        break;
    }
  }

  return { hpLoss: Math.min(hpLoss, foeHp), absorbed, lethal: hpLoss >= foeHp };
}
