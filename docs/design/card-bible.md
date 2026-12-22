# Card Bible

Living design reference for the "future" experiment: the 150-card global pool, the 48 class
cards, reaction tags and balance bands. Code is the source of truth for exact numbers once cards
ship; this file records intent and the reasoning behind each card so the list stays coherent.

## Composition

| Pool | Cards | Notes |
| --- | --- | --- |
| Global | 150 | Every card is unique. No rarity tiers. |
| Class | 48 | 8 per class, outside the 150. |
| Duels deck | 150 + 4 class + repeats | Repeats only for balance; tuned by simulation. |
| Quick play deck | 32 | 4 random class cards + 28 from the global pool inside the type quotas. |
| Draft | 34 | 10 rounds x 15 offers x 3 picks (30) + class round (8 offered, pick 4). |

Global type target (tuned as the list is written): attack 44, skill 28, power 24, aside 38,
instant 16. Class cards per class: 8 spanning the types, weighted toward the class affinity.

## Card anatomy

Every card has an id, name, cost 0-4, type, plain rules text and a small effect function. Optional
fields:

- `tags`: reaction labels (see below). Tags never change numbers by themselves.
- `listener`: a "whenever X, do Y" rider. Powers register it permanently; asides carry it while
  they last. Powers and asides are the only listener carriers; no new card type.

Single target only: every card resolves against one HP + ward pool. No AoE, no second target.

## Tags

Element tags: `fire`, `poison`, `bleed`, `frost`, `arcane`, `physical`.
Utility tags: `ward`, `heal`, `draw`, `energy`.

A card may carry several tags. A tag is a promise: something in the reaction table or a class
synergy reads it. Cards with no tag are still valid; they just do not start reactions.

## Reaction matrix

A reaction fires when a resolving card carries the trigger tag and the opposing player holds the
required mark. The mark is consumed, the reaction's effect runs with `amount` equal to the mark's
magnitude, and the reaction may carry a tag that allows exactly one follow-up reaction.

| # | Reaction | Trigger | Mark | Effect |
| --- | --- | --- | --- | --- |
| 1 | Explosion | fire | poison aside | Deal 3 + 2 per poison. Produces fire. |
| 2 | Cauterize | fire | Bleed | Deal Bleed as damage, heal 2. |
| 3 | Melt | fire | frost aside | Apply 2 Vulnerable. |
| 4 | Combust | fire | fire aside | Deal 2 + amount. Produces fire. |
| 5 | Overcharge | arcane | ward | Shatter the ward, deal its Block. |
| 6 | Shatter Hex | arcane | Weak | Apply 2 Vulnerable. |
| 7 | Static | arcane | Bleed | Deal 2, draw 1. |
| 8 | Brittle | frost | poison aside | Apply 2 Weak. |
| 9 | Frostbite | frost | Vulnerable | Deal 2, apply 1 Weak. |
| 10 | Blood Boil | bleed | poison aside | Deal 2 + amount. |
| 11 | Leech | poison | Bleed | Heal the consumed Bleed. |
| 12 | Rend | physical | Vulnerable | Deal 4. |
| 13 | Fissure | physical | ward | Shatter the ward, deal 2. |
| 14 | Smite | heal | Vulnerable | Deal 3. |
| 15 | Ember Ward | ward | fire aside | Gain 2 Block. |

Reserved for cards that need them (add when the matching marks exist): frost + ward, arcane + poison,
poison + ward, bleed + Vulnerable, physical + Weak.

## Design rules

1. **No numeric re-skins.** Two cards may share a cost and type only if their play pattern differs:
   a different rider, condition, scaling, resource, or combo hook. A bigger version of the same
   effect must earn its slot with a new decision, not just a bigger number.
2. **Every card asks a question.** It should be better in some board states and worse in others.
   Vanilla cards are allowed only as the deliberate baseline (Strike).
3. **Strong hands, not decided matches.** A single opening hand may be great, never unbeatable;
   the simulation gates check this. No card alone wins a match.
4. **Readable at a glance.** Rules text stays short: one or two sentences, no nested conditions.
5. **Arena theme.** Names and flavour come from duelling, arenas, wards, blood sports, embers,
   frost, poison, and arcana. No sci-fi or meme names.
6. **Tags are load-bearing.** A tag without a reaction or class payoff is removed.
7. **Costs follow impact.** 0-cost cards carry a real cost or restriction; 3+ cost cards end
   turns or swing HP by double digits.

## The original 63

Keep a card when it holds a distinct identity; cut or rewrite when it is a numeric variant.

- **Keep as-is (identity intact):** Strike, Sunder, Cleave, Executioner, Lunge, Gambit, Lifedrinker,
  Riposte, Opportunist, Finisher, Barrage, Wrecking Ball, Shield Bash, Ruin, Defend, Pilfer, Mirror
  Ward, Rally, Phalanx, Reinforce, Cleanse, Siphon Ward, Spiked Ward, Capacitor, Blood Pact, Bulwark
  Doctrine, Iron Skin, Thornbond, War Banner, Echo, Time Bomb, Wellspring, Hunter's Mark, Rampart
  Rite, Shared Pyre, Adrenaline, Flash Ward, Taunt, Focus.
- **Rewrite with a new identity:** Flurry (multi-hit + bleed hook), Venomstrike (poison payoff),
  Doomstrike (curse payoff), Hamstring (keep Weak rider, retune), Ricochet (ward-count payoff),
  Ember Curse (fire mark synergy), Lingering Fog (frost mark identity), Bloodletting (HP-as-resource).
- **Cut (numeric variants or strictly worse):** Juggernaut (worse Sharpen), Frenzy (same trade as
  Glass Cannon at 1x), Plague Dart (same poison rider as Venomstrike), Hemorrhage (same curse
  rider as Doomstrike), Tonic (Hearthfire heals less for less), Barricade or Bulwark (ward ladder),
  Whetstone (Sharpen at 0 cost with draw), Sap (Taunt is the same rider with Vulnerable).

## Open batches

The card list is written in batches by type and recorded below as each batch is locked.

- [x] Attacks (44)
- [x] Skills (28)
- [x] Powers (24)
- [ ] Asides
- [ ] Instants
- [ ] Class cards (6 x 8)

## Attacks (44)

K = kept from the original set, R = rewritten with a new identity, N = new.

| # | Card | Cost | Effect | Tags | Origin |
| --- | --- | --- | --- | --- | --- |
| 1 | Strike | 1 | Deal 6 damage. | physical | K |
| 2 | Sunder | 2 | Deal 7 damage. Apply 1 Vulnerable. | | K |
| 3 | Cleave | 1 | Deal 2 damage. Shatter the enemy's oldest ward. | physical | K |
| 4 | Executioner | 3 | Deal 11 damage, 18 if the enemy is Vulnerable. | physical | K |
| 5 | Lunge | 1 | Deal 7 damage. Apply 2 Vulnerable to yourself. | | K |
| 6 | Gambit | 1 | Deal 10 damage. Lose 4 HP. | | K |
| 7 | Lifedrinker | 1 | Deal 3 damage. Heal half the HP damage dealt. | | K |
| 8 | Riposte | 1 | Deal 3 damage, 5 if the enemy hit you last turn. | | K |
| 9 | Opportunist | 1 | Deal 4 damage, 8 if the enemy is Weak. | | K |
| 10 | Finisher | 2 | Deal 7 damage. +5 if the enemy has 10 HP or less. | | K |
| 11 | Barrage | 2 | Deal 2 damage 3 times. | | K |
| 12 | Wrecking Ball | 2 | Deal 4 damage. Deals double damage to wards. | physical | K |
| 13 | Shield Bash | 1 | Deal damage equal to your oldest ward's Block (max 6). The ward stays. | physical | K |
| 14 | Ruin | 1 | Deal 4 damage. Shatter all enemy wards. | | K |
| 15 | Flurry | 1 | Deal 2 damage twice. If the enemy is Bleeding, one extra hit. | bleed | R |
| 16 | Venomstrike | 2 | Deal 4 damage. Poison 2 rounds: 2 damage at enemy turn start. +3 damage if the enemy is already Poisoned. | poison | R |
| 17 | Doomstrike | 2 | Deal 3 damage. Curse 2 rounds: 2 damage at enemy turn start. +3 damage if the enemy is already Cursed. | arcane | R |
| 18 | Hamstring | 1 | Deal 4 damage. Apply 1 Weak. | | K |
| 19 | Ricochet | 1 | Deal 2 damage. +2 per ward you have (max +6). | | R |
| 20 | Feint | 0 | Deal 2 damage. Draw a card. | physical, draw | N |
| 21 | Reckless Swing | 0 | Deal 4 damage. Lose 2 HP. | physical | N |
| 22 | Knife Toss | 0 | Deal 1 damage. Draw a card if you hold another attack. | physical, draw | N |
| 23 | Serrated Edge | 1 | Deal 3 damage. Apply 1 Bleed. | bleed | N |
| 24 | Frost Lance | 1 | Deal 3 damage. Apply 1 Weak. | frost | N |
| 25 | Arcane Bolt | 1 | Deal 4 damage. +2 if you have a ward. | arcane | N |
| 26 | Ward Breaker | 1 | Deal 3 damage. Shatter the enemy's newest ward. | | N |
| 27 | Chain Strike | 1 | Deal 2 damage. +1 per card already queued this turn. | | N |
| 28 | Pommel Strike | 1 | Deal 4 damage. Draw a card if this is your only queued card. | physical, draw | N |
| 29 | Hex Bolt | 1 | Deal 3 damage. +3 if the enemy has no wards. | arcane | N |
| 30 | Momentum | 1 | Deal 2 damage. +2 per card you played this turn. | | N |
| 31 | Twin Fang | 2 | Deal 3 damage twice. If the enemy is Bleeding, apply 2 Bleed. | bleed | N |
| 32 | Glacier Smash | 2 | Deal 6 damage. If the enemy is Vulnerable, apply 2 Weak. | frost | N |
| 33 | Runic Strike | 2 | Deal 5 damage. +5 if you have a Power in play. | arcane | N |
| 34 | Backstab | 2 | Deal 8 damage if the enemy has no wards, otherwise 4. | | N |
| 35 | Soul Rend | 2 | Deal 4 damage. Heal 2. Apply 1 Weak. | arcane | N |
| 36 | Pyre Strike | 2 | Deal 5 damage. +5 if the enemy carries a Fire mark. | fire | N |
| 37 | Assassin's Verdict | 3 | Deal 8 damage, 16 if the enemy is below half HP. | | N |
| 38 | Blood Frenzy | 3 | Deal 4 damage 3 times. Lose 1 HP per hit. | bleed | N |
| 39 | Colossus Cleave | 3 | Deal 10 damage. Shatter the enemy's oldest ward. | physical | N |
| 40 | Perfect Strike | 3 | Deal 12 damage. +6 if the enemy is Vulnerable. | | N |
| 41 | Apocalypse | 4 | Deal 24 damage. Lose 8 HP. | fire | N |
| 42 | Unbroken Onslaught | 4 | Deal 5 damage. +5 per ward you have. | | N |
| 43 | Draining Slash | 1 | Deal 2 damage. Gain 1 Energy if the enemy is Poisoned. | poison | N |
| 44 | Whirl of Blades | 2 | Deal 1 damage per card in your hand. | | N |

New engine verbs this batch needs: `applyBleed`, `targetWardCount`, `handCount`, `queuedCount`,
`cardsPlayedThisTurn`, `powerCount`, `targetMarkTags`.

## Skills (28)

| # | Card | Cost | Effect | Tags | Origin |
| --- | --- | --- | --- | --- | --- |
| 1 | Defend | 1 | Leave a 5 Block ward. | ward | K |
| 2 | Rally | 1 | Gain 1 Strength. Leave a 3 Block ward. | ward | K |
| 3 | Pilfer | 1 | Steal the enemy's oldest ward. | | K |
| 4 | Mirror Ward | 1 | Duplicate your newest ward. | | K |
| 5 | Reinforce | 1 | Add 4 Block to your oldest ward. | | K |
| 6 | Phalanx | 2 | Leave two 4 Block wards. | ward | K |
| 7 | Spiked Ward | 1 | Leave a 4 Block ward with Spike 4. | ward | K |
| 8 | Siphon Ward | 1 | Shatter the enemy's newest ward. Heal 3. | | K |
| 9 | Cleanse | 2 | Remove your Weak and Vulnerable. Leave a 3 Block ward. | ward | K |
| 10 | Capacitor | 1 | Next turn, gain 3 bonus Energy. | energy | K |
| 11 | Hearthfire | 1 | Heal 3 HP. Leave a 4 Block ward. | ward, heal | K |
| 12 | Brace | 1 | Leave a 4 Block ward. +2 Block if you already have a ward. | ward | N |
| 13 | Ward Toss | 1 | Shatter your oldest ward. Deal its Block as damage. | physical | N |
| 14 | Aegis | 2 | Leave an 8 Block ward with Spike 2. | ward | N |
| 15 | Blood Ward | 1 | Lose 3 HP. Leave a 7 Block ward. | ward | N |
| 16 | Perfect Guard | 2 | Leave a 5 Block ward. +7 if your hand is empty. | ward | N |
| 17 | War Cry | 1 | Gain 2 Strength. Apply 1 Weak to yourself. | | N |
| 18 | Warding Flow | 1 | Leave a 3 Block ward. Draw a card. | ward, draw | N |
| 19 | Mend | 1 | Heal 4 HP. | heal | N |
| 20 | Field Dressing | 0 | Heal 2 HP, or 4 if you are below half HP. | heal | N |
| 21 | Bloodbath | 1 | Heal 3 HP. If you are Bleeding, heal 6 instead and remove 1 Bleed. | heal | N |
| 22 | Tactical Read | 1 | Draw 2 cards. | draw | N |
| 23 | Quick Study | 0 | Draw a card. Draw another if you played another card this turn. | draw | N |
| 24 | Overclock | 1 | Gain 2 Energy. Apply 1 Weak to yourself. | energy | N |
| 25 | Disarm | 1 | Apply 2 Weak. | | N |
| 26 | Expose | 1 | Apply 2 Vulnerable. | | N |
| 27 | Purge | 2 | Remove your Weak, Vulnerable and Bleed. Heal 2. | heal | N |
| 28 | Shield Wall | 2 | Leave a 3 Block ward. +1 Block per card in hand. | ward | N |

New engine verbs this batch needs: `shatterSelfOldestWard`, `removeBleed`, `handCount`,
`belowHalfHp`, `cardsPlayedThisTurn`.

## Powers (24)

| # | Card | Cost | Effect | Origin |
| --- | --- | --- | --- | --- |
| 1 | Sharpen | 1 | Gain 2 Strength. | K |
| 2 | Glass Cannon | 1 | Gain 2 Strength. Apply 2 Vulnerable to yourself. | K |
| 3 | Blood Pact | 2 | At your turn start: lose 2 HP, gain 1 Strength. | K |
| 4 | Bulwark Doctrine | 2 | Every ward you leave has +1 Block. | K |
| 5 | Iron Skin | 2 | At your turn start, leave a 2 Block ward. | K |
| 6 | Vampiric Edge | 1 | Whenever you deal damage, heal 1 HP. | N |
| 7 | Ward Song | 2 | Whenever you heal, 25% chance to leave a 1 Block ward. | N |
| 8 | Thorn Aura | 1 | Whenever you lose HP, deal 1 damage to the enemy. | N |
| 9 | Soul Harvest | 2 | Whenever you deal damage, draw a card. | N |
| 10 | Blood Price | 1 | Whenever you lose HP, draw a card. | N |
| 11 | Sanctuary | 2 | Whenever you create a ward, heal 1 HP. | N |
| 12 | Battle Trance | 2 | Whenever you play a card, leave a 1 Block ward. | N |
| 13 | Ward Echo | 2 | Whenever you create a ward, 50% chance to leave a 1 Block ward. | N |
| 14 | Regeneration | 2 | At your turn start, heal 2 HP. | N |
| 15 | Bloodthirst | 2 | At your turn start, if below half HP, gain 2 Strength. | N |
| 16 | Second Skin | 2 | Gain 5 max HP and heal 5. | N |
| 17 | Deep Pockets | 3 | Gain 1 max Energy. | N |
| 18 | Card Sharp | 2 | Draw one extra card each turn. | N |
| 19 | Living Wall | 2 | At your turn start, add 2 Block to your oldest ward. | N |
| 20 | Sanguine Bond | 2 | Whenever you heal, deal 2 damage to the enemy. | N |
| 21 | Pack Leader | 2 | Whenever you play an Attack, gain 1 Strength. | N |
| 22 | Duelist's Poise | 2 | Whenever you play an Instant, gain 1 Energy. | N |
| 23 | Arcane Ward | 2 | Whenever you play a Power, leave a 3 Block ward. | N |
| 24 | Vengeful Echo | 2 | Whenever you lose HP, apply 1 Vulnerable to the enemy. | N |

Listener rules that keep this bounded: a listener's own effect never triggers further
listeners, each listener fires at most twice per turn, and at most four listener triggers happen
per turn. Turn-start listeners fire for the player whose turn begins. Powers register their
listener permanently; asides carry theirs while they last.

## Post-review revisions

An impartial review of the whole set flagged redundant pairs, outliers and misleading text. The
count stays at 150; the weaker card of each pair was differentiated instead of cut. Card ids are
stable.

- Differentiated: Perfect Strike (scales with hand size), Spellweave (draws on Power instead of
  warding), Guardian Angel (ward when damaged, no longer a lesser Sanctuary), Bloodlust (damage
  when healing), Arcane Mark (energy at turn start), Blood Tithe (drain at turn start), Mend
  (heal 5), Cursed Veil (2 Weak), Blood Offering (3 energy), Crimson Surge (Strength plus a
  smaller next-attack bonus), Shadowstep (energy against wards), Foresight (scales with asides),
  Frost Lance (draws against wards), Hex Weaver (Vulnerable against wardless foes), Twin Fang (2
  damage twice), Arcane Missile (scales with Powers), Ward Breaker (shatters first, then deals the
  ward's Block), Runic Barrier (extra ward after a Power).
- Tuned: Unbroken Onslaught capped at +20, Momentum +1 per prior card, Feint 1 damage, Soul
  Harvest and Duelist's Poise 3 energy, Regeneration 3, Living Wall 1 energy, Unyielding 3 per
  ward, Lethal Tempo 3/5, Ward Song 50%.
- Renamed: Overclock -> Frenzied Cast, Invigorate -> Blood Rush, Pack Leader -> Killer Instinct,
  Read the Room -> Take the Measure, Counterplay -> Parry, Lethal Tempo -> Killing Rhythm,
  Study -> Contingency, Dash -> Footwork.
