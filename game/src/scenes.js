// Level catalogue for Double Take. Each scene is painted twice by paint.js:
// once as drawn (side A) and once with every difference applied (side B).
// A difference is a fair, visible change — a colour, a missing object, a moved
// hand, a changed count — never a single pixel. Coordinates are in panel space
// (560 x 500); r is the generous click radius around the change.

export const PANEL_W = 560;
export const PANEL_H = 500;

export const LEVELS = [
  {
    id: 'bakery',
    title: 'The Dawn Bakery',
    subtitle: 'Warm bread, one sleepy cat',
    time: 120,
    hints: 3,
    accent: '#e4572e',
    diffs: [
      { id: 'bunting-flag', x: 225, y: 64, r: 34, label: 'A bunting flag changed colour' },
      { id: 'clock-hands', x: 480, y: 110, r: 40, label: 'The wall clock tells a different time' },
      { id: 'jam-jar', x: 325, y: 184, r: 34, label: 'The middle jam jar changed flavour' },
      { id: 'cake-cherries', x: 392, y: 290, r: 38, label: 'Cherries went missing from the cake' },
      { id: 'cat-bow', x: 118, y: 392, r: 36, label: 'The cat lost its bow' },
    ],
  },
  {
    id: 'harbor',
    title: 'Harbor at Dusk',
    subtitle: 'Last light over the boats',
    time: 115,
    hints: 3,
    accent: '#1d7874',
    diffs: [
      { id: 'sail-colour', x: 172, y: 278, r: 42, label: 'The little boat changed its sail' },
      { id: 'lighthouse-stripe', x: 475, y: 196, r: 40, label: 'A lighthouse stripe changed colour' },
      { id: 'missing-gull', x: 302, y: 92, r: 36, label: 'One gull flew away' },
      { id: 'buoy-colour', x: 502, y: 396, r: 34, label: 'The buoy was repainted' },
      { id: 'boat-flag', x: 346, y: 230, r: 32, label: 'The pennant changed shape' },
      { id: 'dock-barrel', x: 96, y: 444, r: 36, label: 'A barrel rolled off the dock' },
    ],
  },
  {
    id: 'market',
    title: 'The Lantern Market',
    subtitle: 'Night stalls and paper moons',
    time: 110,
    hints: 3,
    accent: '#c73e54',
    diffs: [
      { id: 'moon-phase', x: 72, y: 66, r: 38, label: 'The moon changed its phase' },
      { id: 'lantern-colour', x: 292, y: 86, r: 36, label: 'One lantern burns a different colour' },
      { id: 'awning-stripe', x: 278, y: 162, r: 40, label: 'The middle awning was re-striped' },
      { id: 'fruit-pile', x: 112, y: 322, r: 42, label: 'The fruit pile changed fruit' },
      { id: 'stall-sign', x: 462, y: 240, r: 36, label: 'The hanging sign changed its mark' },
      { id: 'hanging-fish', x: 336, y: 286, r: 34, label: 'A hanging fish vanished' },
      { id: 'apple-crate', x: 462, y: 400, r: 40, label: 'Apples went missing from the crate' },
    ],
  },
  {
    id: 'glasshouse',
    title: 'The Glasshouse',
    subtitle: 'Ferns, blooms and one butterfly',
    time: 105,
    hints: 3,
    accent: '#4c956c',
    diffs: [
      { id: 'butterfly-colour', x: 400, y: 128, r: 36, label: 'The butterfly changed its wings' },
      { id: 'hanging-bloom', x: 140, y: 112, r: 38, label: 'The hanging blooms changed colour' },
      { id: 'watering-can', x: 452, y: 424, r: 38, label: 'The watering can was repainted' },
      { id: 'bench-cushion', x: 280, y: 388, r: 42, label: 'The bench cushion changed colour' },
      { id: 'tall-flower', x: 494, y: 248, r: 36, label: 'The tall flower lost its head' },
      { id: 'branch-bird', x: 214, y: 176, r: 36, label: 'The bird left its branch' },
      { id: 'pot-stripe', x: 96, y: 434, r: 36, label: 'A plant pot lost its stripe' },
      { id: 'round-window', x: 472, y: 82, r: 38, label: 'The round window changed its glow' },
    ],
  },
  {
    id: 'observatory',
    title: 'The Mountain Observatory',
    subtitle: 'Cold air, bright stars',
    time: 100,
    hints: 3,
    accent: '#5e60ce',
    diffs: [
      { id: 'moon-phase', x: 88, y: 80, r: 40, label: 'The moon changed its phase' },
      { id: 'comet', x: 332, y: 72, r: 40, label: 'The comet streaked away' },
      { id: 'dome-window', x: 462, y: 240, r: 34, label: 'A dome window went dark' },
      { id: 'telescope-band', x: 240, y: 318, r: 40, label: 'The telescope band changed colour' },
      { id: 'cabin-window', x: 98, y: 354, r: 36, label: 'The cabin window went dark' },
      { id: 'small-pine', x: 394, y: 400, r: 36, label: 'A small pine vanished' },
      { id: 'snowman-scarf', x: 170, y: 430, r: 38, label: 'The snowman changed its scarf' },
      { id: 'bright-star', x: 520, y: 124, r: 32, label: 'A bright star appeared' },
      { id: 'peak-flag', x: 314, y: 226, r: 32, label: 'The peak flag changed colour' },
    ],
  },
  {
    id: 'clockmaker',
    title: "The Clockmaker's Study",
    subtitle: 'Ten small changes, ticking',
    time: 95,
    hints: 3,
    accent: '#9a6b2f',
    diffs: [
      { id: 'big-clock-hands', x: 172, y: 152, r: 46, label: 'The great clock tells a different time' },
      { id: 'brass-gear', x: 394, y: 130, r: 38, label: 'A gear changed its metal' },
      { id: 'hourglass-sand', x: 472, y: 332, r: 36, label: 'The hourglass ran further down' },
      { id: 'lamp-shade', x: 98, y: 332, r: 40, label: 'The lamp shade changed colour' },
      { id: 'book-spine', x: 332, y: 240, r: 34, label: 'One book changed its binding' },
      { id: 'framed-picture', x: 512, y: 122, r: 40, label: 'The framed picture changed scene' },
      { id: 'candle-flame', x: 252, y: 354, r: 32, label: 'A candle went out' },
      { id: 'study-cat-bow', x: 416, y: 417, r: 36, label: 'The study cat lost its bow' },
      { id: 'pendulum-bob', x: 172, y: 302, r: 36, label: 'The pendulum bob changed colour' },
      { id: 'missing-teacup', x: 302, y: 430, r: 34, label: 'A teacup vanished from the desk' },
    ],
  },
];

export function levelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
