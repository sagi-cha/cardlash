export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '0.15.0',
    date: '2026-12-23',
    changes: [
      'Card readability pass: every card face now says what the card does in plain words — totals instead of deltas, named targets, explicit timing ("before the hit", "left in your hand", "last round"), "for N rounds: at your turn start" on every aside, and poison that admits it ignores wards.',
      'Card text is now written once in shared/cards.ts; the second hand-formatted copy on the client is gone, so descriptions can no longer drift from the rules.',
      'Card faces print their type (Attack, Skill, Power, Aside, Instant) and a pill badge with a tooltip, and titles wrap instead of truncating.',
      'Thirty trigger-label card titles replaced with real names (Draw on Hit is Blood Price, Ward at Turn Start is Iron Skin, Thorns is Thorns, Ward on Ward is Ward Echo, and so on) to end the duplicate titles.',
      'Fixed rules bugs the audit surfaced: "N rounds: at your turn start" asides fired one round short, Mana Tide and Fencer’s Poise did nothing (the turn-start energy and draw were overwritten by the refill and the hand top-up), Finisher counted Strength and Vulnerable twice, "next 2 Instants/Attacks/Powers" asides spent their triggers on unrelated cards, Ward Toss was a Skill while dealing damage, and "whenever the enemy damages you" ignored hits a ward absorbed.',
      'Simplified cards that paid energy to give it straight back: Capacitor is 0 energy for 2 next turn, Sacrificial Shield 0 for 1, Overclock 0 with the energy line gone. Guardian Angel, Soul Harvest, Second Skin, Arcane Echo, Cleanse and Ragebound cost less, Ward Echo always fires, Shield Line and Iron Retort cost 1, Barrage and the two-cost attack tier hit harder, Gambit costs 2, Mana Burn has its own effect, and Cleanse, Mend, Smoulder and Smoke Step no longer sit strictly behind a neighbour.',
      'New "How to play" panel with the rules legend, reachable from the lobby footer and a help button in the match HUD; the same legend sits on the Library page and now defines Block, Shatter, Reinforce, "lose HP" and the arena collapse.',
      'Class pickers show each class’s real numbers (+6 HP, −6 HP, hand size 7 …) in the lobby, the match popover and the Library, and the mode chips render their descriptions instead of hiding them.',
      'HUD and log clarity: Battle Focus and the arena collapse now have status chips, every status tooltip states the real decay and rounding, the combat log keeps 40 lines instead of 4, names its target, reports damage caught by wards, and the HP shield tag explains what the Block next to your health is.',
      'Mulligan renamed to Redraw, and the draft header spells out how many picks each round takes.',
      'Cards flip over in 3D: hover, focus or tap the corner button on a card in a match, the draft or the Library and the whole card turns to its back, which carries the long explanation and a chip for each rules word the card uses (Bleed, Vulnerable, Mark …), with the definition on hover or a tap, and the corner button pins the back open on a touch screen.',
      'New Synergies section in the Library lists every combo by the pair that fires it, what has to be sitting on the enemy for it to go off, and what it does — so combos are documented once there instead of printed on every card face.',
      'Card effects were brought in line with the new faces wherever the rewrite changed a number (Capacitor, Sacrificial Shield, Overclock, Barrage, Shared Pyre, Cleave, Doomstrike, Knife Toss, Twin Fang, Glacier Smash, Backstab, Vengeful Echo, Brace, Mend, Blood Toll, Guardian Angel, Smoke Step, Frost Snap, Frost Ward, Channel, Iron Retort, Reckless Charge, Crimson Surge, Overwhelm, Gather, Glass Cannon, Ward Echo), so no card advertises a number it does not deliver.',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-12-23',
    changes: [
      'One name per effect: Curse is now Poison everywhere (Doomstrike, Hemorrhage), Venom is called Poison, Regrowth is Regeneration, and Ember Curse is Ember Pact.',
      'Opaque card names now say what they do, e.g. Ley Line is Ward on Aside, Killer Instinct is Strength on Attack, Soul Harvest is Draw on Damage, and the three Poise cards are named after their effects.',
      'Combo chips are named after the pair that triggers them (Fire + Poison, Frost + Vulnerable...) and show their effect on hover.',
      'The Physical tag is now Steel, so mark cards read as Fire Mark, Frost Mark, Arcane Mark, Bleed Mark and Steel Mark.',
      'Status chips spell out their numbers: Strength adds +1 damage per hit per stack, Vulnerable takes 50% more, Weak deals 50% less, Bleed loses HP equal to stacks.',
      'The card library has a glossary for wards, asides, powers, marks, combos, poison, Strength, Vulnerable, Weak and Bleed.',
      'Pain Engine costs 1 and no longer gains Energy, so it never silently banks energy for next turn.',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-12-23',
    changes: [
      'Card library: every section - card types, class cards and each class - collapses from its heading.',
      'Card library: a sticky Overview sidebar with counts jumps to any category and expands it when collapsed.',
    ],
  },
  {
    version: '0.12.3',
    date: '2026-12-23',
    changes: [
      'The sign-in dialog and the bot difficulty picker are proper centered overlays again instead of cards flowing inline into the page.',
      'The bot picker is laid out as a dialog: header with its close button on the right, and the two difficulty options side by side.',
    ],
  },
  {
    version: '0.12.2',
    date: '2026-12-23',
    changes: ['Settings: the sign-in panel is spaced from the theme picker instead of sitting flush against it.'],
  },
  {
    version: '0.12.1',
    date: '2026-12-23',
    changes: [
      'Deck editor: the Class field is vertically aligned with the Deck name field, and the workshop header no longer stretches on mobile.',
      'The in-queue popup is a compact chip pinned to the screen corner instead of a large card.',
      'The "Proof of concept" note is gone; the bug reporter is a small icon in the home header, the match top bar, the draft header and the replay header, and its dialog is a proper full-window dialog.',
      'Account export now also includes session details (IP address and browser user agent, never the token) and your match history with rating changes.',
      'Survey consent can be withdrawn from Settings: "Withdraw survey consent" deletes your saved survey response.',
      'Expired sessions, verification rows and stale rate-limit rows are pruned continuously instead of only at startup.',
      'Terms, Privacy and Cookie policy corrections: no more references to removed private room-code duels or a reconnect token, consistent age rule, and match logs described as pseudonymous.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-12-23',
    changes: [
      'Replay board redesign: each player gets its own seat panel with a separate face-up hand, wards, asides, energy and HP, so you can always tell whose cards are whose.',
      'Every replay effect is labeled as it happens: damage, heals, wards raised, absorbed or shattered, asides placed, ticking or expired, status changes, draws and energy, plus an effect line on each played card.',
      'Deck meta fields line up, and the remaining colored left-border accents are gone from match rows, replay events, log pills and analytics insights.',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-12-23',
    changes: [
      'Private room-code duels are removed: matchmaking queues, bot practice and account-based rejoin are the ways to play.',
      'Homepage polish: the practice toggle is right-aligned on the mode row, the player card shows your career record and recent form, the deck pill is labeled (power and saved slots), and the queue popup is aligned to the page grid with a cleaner border.',
      'Match HUD: class shown as an emblem badge on your avatar with details on hover or tap, panels hug the screen edges again, and the internal proc limit is no longer displayed.',
      'Deck editor: add or remove copies directly from each card with a [ - n/2 + ] control, filter the pool to cards in (or not in) your deck, and a cleaner saved-deck selection.',
      'Replay viewer: animated card plays and effects, a played-this-round strip, click-to-inspect card details in the sidebar, and reduced-motion support.',
      'Mobile: the fixed side labels no longer overlap content.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-12-22',
    changes: [
      'One standard ruleset: the former experimental rules - six classes, procs and the 150-card pool - are now the only rules. The ruleset toggle, classic pool and split stats are gone.',
      'Ranked mode with true Elo ratings, seasons (Winter Jan-Mar, Spring Apr-Jun, Summer Jul-Sep, Fall Oct-Dec), soft resets between seasons, a hard reset on New Year and season badges - a crown with your exact placement for the top 1%.',
      'Chess clocks: Timed mode with a 5 minute, 15 minute or 24 hour clock, Ranked fixed at 30 minutes. The clock runs only on your turn, keeps running while you are away, and running out loses the match.',
      'Multi-queue: wait on several unranked modes at once, with a widening search and a floating queue popup while you browse the site.',
      'Custom decks: exactly 40 cards (36 from the pool plus 4 of your class), max 2 copies, a power ceiling of 52, 10 slots, public/private visibility and deck codes. Used by Timed and Ranked.',
      'Players tab: search players and open public profiles with overview, statistics (win rate and per-mode records), public decks and match history.',
      'Daily challenge: one shared seeded match per day against the hard bot with a rotating class pair, unlimited attempts and a leaderboard of the best attempt per account.',
      'Replays: every finished match keeps an anonymous action log with a step-through viewer and share links, driven by the same rules engine as the live game.',
      'Live matches are stored in the database: a server restart no longer drops them, and you can rejoin or resign an active match from any device.',
      'Bots are practice only: bot matches no longer count for stats and bots are gone from every leaderboard.',
      'Reworked homepage (profile, class and deck, daily card, play panel) and leaderboards with Rating, Wins and Daily tabs.',
      'Unique display names, and account deletion now ends your live matches and removes every trace of your account.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-12-22',
    changes: [
      'Six arena classes with signature cards: Warden, Assassin, Berserker, Arcanist, Oracle and Duelist, each with its own passive and 8 class cards.',
      'Two-layer proc system: tag reactions (Explosion, Cauterize, Melt, Overcharge…) with capped chains, and listener cards such as “whenever you deal damage, heal 1”.',
      'A 150-card experimental pool plus 48 class cards, with the original 63-card pool and starter deck frozen for classic.',
      'Admin ruleset toggle: switch between Classic and Experimental live. Games in progress keep the ruleset they started with; new games use the selected one.',
      'Stats and leaderboards are kept separate per ruleset, both visible with Experimental badged; the profile adds a per-class wins/losses/win-rate widget.',
      'Experimental draft: 10 rounds of 3-of-15 picks plus an 11th class round (pick 4 of your 8 class cards) for a 34-card deck.',
      'Arena Collapse ends experimental stalemates after round 15, and the first seat is rolled from the match seed.',
      'Repeat pairings alternate the opening seat, remembered per account pair, so rematches and later games even out the first-turn edge.',
      'Every match now needs an account (private room-code duels included); the chosen class is saved on the account and follows you across devices.',
      'Hand-crafted art for all 206 cards: the classic set was redrawn and every new card has its own icon, plus an emblem per class.',
      'The card library groups class cards by class, and selecting a card previews its immediate tag combos while the HP forecast counts their damage.',
    ],
  },
  {
    version: '0.8.2',
    date: '2026-12-22',
    changes: [
      'Codebase audit fixes across the rules engine: simultaneous death, Wrecking Ball ward absorption, Spiked Ward chains and cleanup of generated wards and asides.',
      'Security: state-changing requests require a matching Origin, browser WebSocket upgrades are origin-checked, forwarded IPs are trusted only through TRUSTED_PROXIES, and rate limits are bounded per account.',
      'Card idea authors are no longer exposed in the gallery, icon uploads are validated as real PNGs, and a completed survey cannot be resubmitted.',
      'Rooms: one account per room across tabs, draft reconnects resume cleanly, draft forfeits count as normal matches, the bot waits while its opponent reconnects, and finished rooms are cleaned up.',
      'Admin analytics: real event timestamps, draft-only win baselines, bot matches excluded from seat advantage, capped exports, and corrupt rows no longer break the page.',
      'Leaderboard ranks are consistent for ties, and the leaderboard opens on Duels to match the API default.',
      'README, AGENTS.md and legal text updated for the current modes, deck sizes, analytics, rate-limit retention and trusted proxies.',
    ],
  },
  {
    version: '0.8.1',
    date: '2026-12-21',
    changes: [
      'PR template now prompts for README, AGENTS.md, changelog, legal copy, GDPR and deployment documentation updates.',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-12-20',
    changes: [
      'Profile is now Settings: appearance, career stats, account and data in one page.',
      'Color themes: Dark, Light, Catppuccin, Tokyo Night, Nord and Gruvbox. The choice is saved in the browser.',
      'New card-fan favicon, with an SVG icon and a PNG fallback.',
    ],
  },
  {
    version: '0.7.8',
    date: '2026-12-20',
    changes: [
      'New ink and brass design across the lobby, tabs, modals, draft, waiting room and admin.',
      'Sign-in is now a modal. Guests see matchmaking locked behind a "Log in first" prompt.',
      'Arena HUD redrawn with molded full-bleed panels, and the stage now fills the viewport instead of letterboxing.',
      'Fixes: idea form styling, gallery button contrast, Admin badge alignment, HUD padding, hand and discard bar placement.',
    ],
  },
  {
    version: '0.7.7',
    date: '2026-12-18',
    changes: [
      'Admin → Analytics: anonymous match analytics (cards, drafts, match length, outcomes, status effects) with charts, tables, mode/version/time filters, balance flags and a match inspector timeline.',
      'Privacy Policy, Cookie Policy and Terms updated for anonymous gameplay analytics (no account IDs, names, emails or IPs).',
      'The VS match intro screen now dismisses after 2.5 seconds instead of 4.',
    ],
  },
  {
    version: '0.7.6',
    date: '2026-12-18',
    changes: [
      'All 63 cards now use the redesigned card art, dedicated pill icons and clearer descriptions.',
      'Status effects (Strength, Vulnerable, Weak) now lose 1 level per round, starting one full round after they were applied.',
      'Cleanse costs 2 energy (was 3).',
    ],
  },
  {
    version: '0.7.5',
    date: '2026-12-18',
    changes: [
      'Duels (full-deck mode): both players now start with 100 HP (Quick play and Drafts stay at 80).',
      'Attack-card asides (Plague Dart, Venomstrike, Doomstrike, Hemorrhage) are no longer greyed out — they count as the played card; only cards actually spawned by another card are greyed.',
    ],
  },
  {
    version: '0.7.4',
    date: '2026-12-18',
    changes: [
      'Drafts: each player now advances to their next offer immediately after picking — you no longer wait for your opponent between rounds.',
      'Drafts: the match starts once both players have picked all 28 cards.',
      'Drafts: removed the drafting time limit.',
      'Cards spawned by other cards (Mirror Ward copies, ward cards from Iron Skin / Rampart Rite / Phalanx, Echo asides) are now greyed out so they are easy to tell apart from played cards.',
    ],
  },
  {
    version: '0.7.3',
    date: '2026-12-18',
    changes: [
      'Quick play: rebalanced the 32-card deck to be attack-heavy (16 attacks, 6 skills, 4 asides, 3 powers, 3 instants) so games have enough damage cards.',
      'Mobile: the Drafts screen now scrolls when taller than the phone display, and the match overlays (surrender/end screens) now fit and scroll on small screens.',
    ],
  },
  {
    version: '0.7.2',
    date: '2026-12-17',
    changes: [
      'Drafts: fixed a player who had already locked in a round receiving extra cards when the draft clock ran out.',
      'Drafts: leaving a draft now counts as a forfeit so the opponent gets the win instead of a dead room.',
      'Drafts: the drafted-deck list now shows card names instead of ids.',
    ],
  },
  {
    version: '0.7.1',
    date: '2026-12-17',
    changes: [
      'Drafts: fixed being unable to pick cards after the first round, and offers no longer repeat a card more often than it appears in the full deck.',
      'Cards: fixed missing sword icons and made all effect icons fill the pill consistently (including a proper flame icon).',
      'Profile: added spacing between the per-mode stat cards.',
    ],
  },
  {
    version: '0.7.0',
    date: '2026-12-17',
    changes: [
      'Added two new game modes with separate matchmaking and leaderboards: Quick play and Drafts. The original mode is now called Duels.',
      'Quick play: each game uses a random 32-card deck balanced across card types, with a 90-second turn timer.',
      'Drafts: both players draft 4 cards from 9 offers over 7 rounds (28 cards) within 5 minutes, then play a match with their drafted deck.',
      'The lobby now shows a card per mode with its description, queue button, live queue count and a bot button (Easy/Hard).',
      'Each mode has its own wins leaderboard; other leaderboard metrics were removed.',
      'Drafts cards are now uniform in size with shortened descriptions, matching the cards in hand during gameplay.',
    ],
  },
  {
    version: '0.6.2',
    date: '2026-12-17',
    changes: [
      'Strength, Vulnerable and Weak now appear on the HUD as soon as you queue cards that apply them.',
      'The damage preview now matches End Turn: it includes the opponent’s turn-start poison, curse and regrowth ticks.',
      'The damage preview is hidden during round 1 selection, where the opponent’s queued cards are secret.',
    ],
  },
  {
    version: '0.6.1',
    date: '2026-12-17',
    changes: [
      'Queued wards and asides now stay in the middle queue row until End Turn, so every card can be reordered.',
      'Fixed drag reordering in the first simultaneous round.',
      'Fixed a drag side effect where the next card click could be ignored.',
    ],
  },
  {
    version: '0.6.0',
    date: '2026-12-17',
    changes: [
      'Added bug reports: a bug button is always visible; signed-in players can send reports and follow their status, and admins triage them in a new Reports tab.',
      'The admin panel is now split into Survey, Users and Reports tabs.',
      'Admins can see player emails in the Users and bug reports tabs, and can delete bug reports.',
      'Added an easy bot: choose “Play easy bot” or “Play hard bot” in the lobby. Each bot has its own leaderboard identity.',
      'Bot matches can now be paused and resumed; the turn timer and the bot freeze while paused.',
      'Resolved wards and asides now appear on the board during resolution, and your queued defense cards show as pending wards.',
      'HP bars and numbers now update live during damage and heal animations.',
      'The discard button has its own style and the discard confirmation no longer sits under hand cards.',
      'Added spacing under the quick-match player count.',
      'Terms of Service and Privacy Policy updated to cover bug reports, including export and account deletion.',
    ],
  },
  {
    version: '0.5.5',
    date: '2026-12-17',
    changes: [
      'Email addresses are private: they are never shown to other players or in survey exports.',
      'Your profile now shows your own email and lets you change your display name, email and password.',
      'The match screen keeps the device awake, and leaving a duel now exits fullscreen automatically.',
      'Privacy Policy updated.',
    ],
  },
  {
    version: '0.5.4',
    date: '2026-12-17',
    changes: ['Added a fullscreen toggle to the match screen.'],
  },
  {
    version: '0.5.3',
    date: '2026-12-17',
    changes: [
      'The Quick match card now shows how many players are waiting in the queue.',
    ],
  },
  {
    version: '0.5.2',
    date: '2026-12-17',
    changes: [
      'Added a delete button to the Ideas gallery: admins and the player who submitted an idea can remove it (votes are removed too).',
    ],
  },
  {
    version: '0.5.1',
    date: '2026-12-17',
    changes: [
      'Disabled email verification: new accounts are signed in immediately after sign-up; no mail/SMTP setup is needed.',
      'Privacy Policy updated: email is used only to sign in and identify your account.',
    ],
  },
  {
    version: '0.5.0',
    date: '2026-12-17',
    changes: [
      'Added the Ideas tab: a community gallery of player-submitted card ideas with up/down voting.',
      'Signed-in players can submit ideas with optional name, type, cost and description plus a drawable icon (pen, eraser, colors, undo/redo); functionality is required (max 150 characters).',
      'Gallery cards use the full card layout and auto-scale body text to fit.',
      'Admins can copy idea JSON and mark ideas as added or rejected from the gallery.',
      'Voting and idea submissions require a signed-in account.',
      'Account export and deletion now include card ideas and votes; Terms and Privacy Policy updated.',
    ],
  },
  {
    version: '0.4.2',
    date: '2026-12-16',
    changes: [
      'Security: redirect plain HTTP to HTTPS and send HSTS.',
      'Security: require email verification for new accounts and rate-limit sign-up per IP.',
      'Security: rate-limit WebSocket messages and disconnect after repeated failed room joins.',
      'Added a VS intro screen with avatars, names and wins-leaderboard placement.',
      'First-round cards now sit in two rows on the mat and resolve from the correct row.',
      'End-of-match buttons now include RE-QUEUE and LOBBY.',
      'Added a proof-of-concept notice.',
    ],
  },
  {
    version: '0.4.1',
    date: '2026-12-16',
    changes: [
      'Redesigned the admin survey dashboard with KPI overview, rating distribution charts, by-question/by-respondent views, filters and search.',
    ],
  },
  {
    version: '0.4.0',
    date: '2026-12-16',
    changes: [
      'First registered account becomes admin automatically.',
      'Added an admin panel with survey statistics, answers grouped by question, user management, avatar clearing and account deletion.',
    ],
  },
  {
    version: '0.3.0',
    date: '2026-12-16',
    changes: [
      'Added a simple greedy bot you can play against from the lobby.',
      'Bot matches count for leaderboards, and the bot appears on the leaderboard.',
    ],
  },
  {
    version: '0.2.0',
    date: '2026-12-16',
    changes: [
      'Accounts, lobby hub, quick-match queue, leaderboards, avatars and player survey.',
      'EU legal pages, cookie notice and GDPR account export/delete.',
      'Instant cards: draw effects resolve immediately.',
      'First round is now simultaneous selection with alternating resolution.',
      'Fixed the turn timer, bonus energy stacking and damaged-card overlay on hover.',
      'Added live online/registered player counts and version/changelog.',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-12-15',
    changes: [
      'Initial 1v1 room-code duels with 30 cards, wards, asides, reconnect and rematch.',
    ],
  },
];
