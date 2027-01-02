/**
 * Profile pictures: folded paper animals, each with a star, drawn on a 100×100 square.
 * Only the left half is described. The right half is its mirror image, a little darker, like paper folded down the middle.
 */
type Point = [x: number, y: number];
type Side = [fill: string, shade: number, ...points: Point[]];
type Animal = { sides: Side[]; eye?: Point; /** White rings around the eyes. */ big?: boolean; nose?: string; light?: boolean; star?: Point };

const INK = '#3d1c35';
const shape = (points: Point[]) => `M${points.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
const flip = ([x, y]: Point): Point => [100 - x, y];
const nose = (fill: string, y = 66) => `<path d="M45 ${y}h10l-5 6Z" fill="${fill}" stroke="${fill}" stroke-width="2" stroke-linejoin="round"/>`;
const round = (x: number, y: number, r: number): Point[] =>
  Array.from({ length: 8 }, (_, k): Point => {
    const a = ((k + 0.5) * Math.PI) / 4;
    return [+(x + r * Math.cos(a)).toFixed(1), +(y + r * Math.sin(a)).toFixed(1)];
  });

/** The usual head: a forehead and a cheek, which catch the light differently. */
const head = (fill: string, cheek = fill): Side[] => [
  [fill, 0, [50, 30], [36, 31], [20, 44], [18, 60], [50, 60]],
  [cheek, 0.08, [18, 60], [50, 52], [50, 85], [34, 81]],
];

const ANIMALS: Record<string, Animal> = {
  cat: {
    sides: [
      ['#b9a0ee', 0.1, [22, 13], [46, 33], [18, 50]],
      ['#ffc4da', 0, [26, 23], [39, 33], [24, 43]],
      ...head('#c9b4f5'),
      ['#fff', 0, [50, 60], [36, 69], [42, 79], [50, 81]],
    ],
    nose: nose('#e0669a', 64),
  },
  fox: {
    sides: [
      ['#ef8a52', 0.08, [18, 12], [45, 33], [16, 50]],
      ['#5b2c45', 0, [22, 22], [36, 33], [20, 43]],
      ['#f79c62', 0, [50, 30], [38, 31], [14, 50], [50, 72]],
      ['#fff3ea', 0, [14, 50], [40, 58], [50, 86], [26, 70]],
    ],
    eye: [35, 54],
    nose: nose(INK, 79),
  },
  bunny: {
    sides: [
      ['#fbe3ee', 0.06, [32, 2], [45, 14], [46, 36], [30, 38], [25, 14]],
      ['#f7a8c8', 0, [33, 10], [40, 17], [41, 33], [33, 34], [30, 16]],
      ...head('#fff3f8', '#fbe3ee'),
    ],
    nose: nose('#e0669a', 64),
  },
  bear: {
    sides: [
      ['#a9745a', 0.1, ...round(25, 30, 13)],
      ['#f0c5a8', 0, ...round(25, 30, 7)],
      ...head('#c08a6c'),
      ['#f6dcc8', 0, [50, 58], [37, 64], [37, 76], [50, 82]],
    ],
    nose: nose(INK, 62),
  },
  panda: {
    sides: [['#4a2f4e', 0, ...round(24, 29, 12)], ...head('#fff', '#f6eef6'), ['#4a2f4e', 0, [40, 46], [44, 55], [34, 65], [26, 60], [29, 49]]],
    eye: [36, 55],
    light: true,
    nose: nose(INK, 66),
  },
  koala: {
    sides: [['#9fa9c9', 0.06, ...round(19, 40, 17)], ['#ffd3e3', 0, ...round(20, 41, 10)], ...head('#b7c0db')],
    nose: `<path d="M50 54l7 5v12l-7 5-7-5V59Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  },
  owl: {
    sides: [
      ['#8f74d6', 0.1, [20, 16], [48, 32], [18, 48]],
      ['#a98fe6', 0, [50, 28], [34, 30], [18, 46], [18, 66], [34, 84], [50, 88]],
      ['#cbb9f4', 0, [50, 70], [36, 74], [38, 84], [50, 88]],
      ['#fff6df', 0, ...round(35, 54, 16)],
    ],
    eye: [36, 54],
    big: true,
    nose: '<path d="M44 60h12l-6 11Z" fill="#f5b53f" stroke="#f5b53f" stroke-width="2" stroke-linejoin="round"/>',
  },
  deer: {
    sides: [
      ['#8a5a48', 0, [40, 34], [29, 20], [15, 17], [25, 14], [24, 3], [32, 15], [44, 30]],
      ['#c98f66', 0.1, [34, 38], [10, 34], [16, 48], [30, 52]],
      ['#ffd3e3', 0, [29, 41], [15, 38], [20, 46]],
      ['#dba67c', 0, [50, 32], [37, 33], [26, 46], [30, 62], [50, 64]],
      ['#f8e3d0', 0, [30, 62], [50, 56], [50, 88], [40, 84]],
    ],
    eye: [37, 54],
    nose: nose(INK, 74),
  },
  penguin: {
    sides: [
      ['#4b5b9a', 0, [50, 16], [32, 21], [18, 40], [17, 66], [32, 84], [50, 88]],
      ['#fff', 0, [50, 42], [38, 35], [26, 46], [26, 66], [38, 82], [50, 86]],
      ['#ffc4da', 0, [26, 62], [34, 64], [32, 70], [28, 69]],
    ],
    eye: [37, 54],
    star: [50, 28],
    nose: '<path d="M42 60h16l-8 10Z" fill="#f5b53f" stroke="#f5b53f" stroke-width="2" stroke-linejoin="round"/>',
  },
  unicorn: {
    sides: [
      ['#f5c95e', 0, [50, 2], [44, 32], [50, 34]],
      ['#fff', 0.06, [24, 18], [42, 32], [26, 44]],
      ['#f7a8c8', 0, [44, 26], [26, 34], [12, 52], [14, 74], [28, 62], [34, 42]],
      ['#bda6f2', 0, [20, 42], [12, 52], [14, 74], [24, 65]],
      ['#fff', 0, [50, 30], [38, 32], [27, 46], [31, 64], [50, 66]],
      ['#ffe1ec', 0, [31, 64], [50, 58], [50, 87], [37, 82]],
    ],
    eye: [38, 53],
    star: [50, 43],
    nose: `<circle cx="44" cy="75" r="2" fill="${INK}"/><circle cx="56" cy="75" r="2" fill="${INK}"/>`,
  },
  lion: {
    sides: [
      ['#e58a45', 0, [50, 8], [37, 17], [23, 14], [21, 29], [7, 35], [14, 49], [5, 62], [18, 70], [20, 84], [36, 84], [50, 95]],
      ['#f5b45f', 0.08, ...round(29, 32, 8)],
      ['#ffcf7d', 0, [50, 28], [36, 30], [23, 44], [22, 60], [50, 60]],
      ['#ffcf7d', 0.06, [22, 60], [50, 52], [50, 83], [35, 78]],
      ['#fff3dc', 0, [50, 62], [38, 67], [40, 76], [50, 80]],
    ],
    nose: nose('#8a3f3a', 62),
  },
  frog: {
    sides: [
      ['#7fc79f', 0, ...round(30, 31, 15)],
      ['#fff', 0, ...round(30, 31, 10)],
      ['#93d8b0', 0, [50, 36], [30, 38], [14, 54], [18, 70], [50, 70]],
      ['#c9f0d9', 0, [18, 68], [50, 62], [50, 84], [34, 82]],
      ['#f7a8c8', 0, [20, 56], [28, 56], [30, 62], [22, 64]],
    ],
    eye: [31, 32],
    star: [50, 49],
    nose: `<path d="M34 66q16 9 32 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  },
};
export const FACES = Object.keys(ANIMALS);
export const BACK_NAMES = ['Pink', 'Lavender', 'Blue', 'Mint', 'Yellow', 'Night purple'];
export const BACKS = ['#ffd3e3', '#dccdfb', '#cde2ff', '#c9f0df', '#ffe6a6', '#4a3470'];

/** A picture is saved as an animal and a background, such as "fox-2". */
export const isFace = (x: unknown): x is string => typeof x === 'string' && FACES.includes(x.split('-')[0]) && /^\w+-[0-5]$/.test(x);
export const anyFace = (random = Math.random) => `${FACES[Math.floor(random() * FACES.length)]}-${Math.floor(random() * BACKS.length)}`;

export function face(saved: string): string {
  const [name, back] = saved.split('-');
  const { sides, eye = [36, 54], big, light, star = [50, 41], nose: front = '' } = ANIMALS[name];
  const paper = ([fill, shade, ...points]: Side) =>
    [points, points.map(flip)]
      .map((p, k) => {
        const d = shape(p);
        const dark = shade + k * 0.07;
        return `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round"/>${dark ? `<path d="${d}" fill="${INK}" opacity="${dark.toFixed(2)}"/>` : ''}`;
      })
      .join('');
  const look = ([x, y]: Point) =>
    `<ellipse cx="${x}" cy="${y}" rx="${big ? 7.5 : 4}" ry="${big ? 7.5 : 4.8}" fill="${light ? '#fff' : INK}"/>` +
    (light ? `<circle cx="${x}" cy="${y}" r="2.6" fill="${INK}"/>` : `<circle cx="${x + 1.4}" cy="${y - 1.8}" r="${big ? 2.4 : 1.5}" fill="#fff"/>`);
  const [x, y] = star;
  const gold = `<path d="M${x} ${y - 6}l1.7 4.3 4.3 1.7-4.3 1.7L${x} ${y + 6}l-1.7-4.3L${x - 6} ${y}l4.3-1.7Z" fill="#f5c95e" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>`;
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${BACKS[+back]}"/><g transform="translate(8 8) scale(.84)">${sides.map(paper).join('')}${look(eye)}${look(flip(eye))}${front}${gold}</g></svg>`;
}
