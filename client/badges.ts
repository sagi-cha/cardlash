import type { SeasonBadge } from '../shared/competitive';

/** Most recently awarded season badge, or null when the player has none. */
export function latestBadge(badges: SeasonBadge[]): SeasonBadge | null {
  return badges.reduce<SeasonBadge | null>(
    (latest, badge) => (!latest || badge.awardedAt > latest.awardedAt ? badge : latest),
    null,
  );
}
