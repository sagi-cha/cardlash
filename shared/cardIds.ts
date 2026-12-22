/**
 * Every card id in the game. This is the single source of the CardId union:
 * CARDS in cards.ts is typed as Record<CardId, CardDef>, so an id without a
 * definition (or a definition without an id) is a compile error.
 */
export const CARD_ID_LIST = [
  'strike', 'sunder', 'defend', 'sharpen', 'venom', 'regrowth',
  'cleave', 'executioner', 'flurry', 'lunge', 'bloodletting', 'venomstrike', 'doomstrike', 'sabotage', 'ruin',
  'bulwark', 'barricade', 'tonic', 'hearthfire', 'pilfer', 'mirrorward', 'rally', 'sap',
  'juggernaut', 'whetstone', 'frenzy',
  'embercurse', 'thornbond', 'warbanner', 'echo',
  'ricochet', 'hamstring', 'opportunist', 'finisher', 'shieldbash', 'barrage',
  'lifedrinker', 'gambit', 'plaguedart', 'wreckingball', 'riposte', 'hemorrhage',
  'phalanx', 'fortifyline', 'reinforce', 'cleanse', 'siphonward', 'spikedward', 'capacitor',
  'bloodpact', 'bulwarkdoctrine', 'glasscannon', 'ironskin',
  'wellspring', 'lingeringfog', 'huntersmark', 'rampartrite', 'sharedpyre', 'timebomb',
  'adrenaline', 'flashward', 'taunt', 'focus',
  'firearrow', 'vampiric', 'wardsong',
  'feint', 'recklessswing', 'knifetoss', 'serratededge', 'frostlance', 'arcanebolt', 'wardbreaker',
  'chainstrike', 'pommelstrike', 'hexbolt', 'momentum', 'twinfang', 'glaciersmash', 'runicstrike',
  'backstab', 'soulrend', 'pyrestrike', 'assassinsverdict', 'bloodfrenzy', 'colossuscleave',
  'perfectstrike', 'apocalypse', 'unbrokenonslaught', 'drainingslash', 'whirlofblades',
  'thornaura', 'soulharvest', 'bloodprice', 'sanctuary', 'battletrance', 'wardecho', 'regeneration',
  'bloodthirst', 'secondskin', 'deeppockets', 'cardsharp', 'livingwall', 'sanguinebond', 'packleader',
  'duelistspoise', 'arcaneward', 'vengefulecho',
  'brace', 'wardtoss', 'aegis', 'bloodward', 'perfectguard', 'rallyingcry', 'wardingflow', 'mend',
  'fielddressing', 'bloodbath', 'tacticalread', 'quickstudy', 'overclock', 'disarm', 'expose', 'purge',
  'shieldwall',
  'ignite', 'frostvial', 'hexmark', 'bloodmark', 'ironmark',
  'bloodlust', 'guardianangel', 'vengeance', 'study', 'battlerhythm', 'arcanecho',
  'readtheroom', 'hexsnap', 'smokestep', 'arcanespark', 'invigorate', 'cleansepulse', 'battlefocus',
  'dash', 'venomsnap', 'frostsnap', 'embersnap', 'frostward', 'soulspark', 'duelistsgambit', 'channel',
  // Class cards
  'shieldline', 'ironretort', 'stoneborn', 'wardensresolve', 'wardensoath', 'crushingwall', 'reprieve', 'unyielding',
  'cutthroat', 'exsanguinate', 'thousandcuts', 'shadowstep', 'markedfordeath', 'assassinspoise', 'deathmark', 'lethaltempo',
  'bloodoffering', 'recklesscharge', 'lastgasp', 'bloodrage', 'painengine', 'ragebound', 'crimsonsurge', 'undying',
  'sigilofpower', 'arcanemissile', 'runicbarrier', 'manaburn', 'spellweave', 'insight', 'arcanemark', 'counterspell',
  'foresight', 'hexweaver', 'eternalflame', 'omen', 'temporalecho', 'cursedveil', 'doomsight', 'fatesealer',
  'perfecttiming', 'bladedance', 'quickwits', 'perfectform', 'fencerspoise', 'counterplay', 'ripostecut', 'finalflourish',
  'bloodtithe', 'overwhelm', 'bloodhound', 'sacrificialshield', 'leyline', 'gather', 'wardingblade',
] as const;

export type CardId = (typeof CARD_ID_LIST)[number];
