import { term } from '../../content/terms';
import { clamp, mix, recap, txt, type Scene } from '../../draw';
import { dot, fade, grow, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const n = (v: number) => v.toFixed(1);
/** Three decimals, so that a fade is smooth. */
const soft = (v: number) => v.toFixed(3);
const parts = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (v: number[]) => `#${v.map((q) => Math.round(q).toString(16).padStart(2, '0')).join('')}`;
const blend = (a: string, b: string, k: number) => toHex(parts(a).map((v, i) => mix(v, parts(b)[i], k)));
/** How much light a colour sends out, from 0 for black to 1 for white (the formula in the web accessibility rules, WCAG 2). */
const light = (c: string) => {
  const [r, g, b] = parts(c).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** The grey that is exactly as light as this colour. */
const grey = (c: string) => {
  const y = light(c);
  const v = 255 * (y <= 0.0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - 0.055);
  return toHex([v, v, v]);
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};

/** A lighthouse on a cliff. Every colour can be changed. */
type Look = { sky: string; sun: string; far: string; sea: string; land: string; tower: string; band: string; roof: string; lamp: string };
const coast = (c: Look, more = '') =>
  J(
    shape('M0 0H360V360H0Z', c.sky),
    dot(92, 116, 36, c.sun),
    shape('M0 214Q40 176 88 190Q128 160 172 186Q214 196 262 222V244H0Z', c.far),
    shape('M0 226H360V360H0Z', c.sea),
    more,
    shape('M360 212Q316 204 286 226Q246 230 214 252Q196 290 150 306Q96 322 60 360H360Z', c.land),
    shape('M236 236L246 104H286L296 236Z', c.tower),
    shape('M243.3 140H288.7L291.1 172H240.9Z', c.band),
    shape('M238.5 204H293.5L296 236H236Z', c.band),
    shape('M250 74H282V100H250Z', c.lamp),
    shape('M266 74V100', 'none', { line: c.roof, w: 2.5 }),
    shape('M238 100H294V107H238Z', c.roof),
    shape('M244 76Q266 42 288 76Z', c.roof),
  );
const recolour = (c: Look, f: (v: string, key: keyof Look) => string) =>
  Object.fromEntries(Object.entries(c).map(([k, v]) => [k, f(v, k as keyof Look)])) as Look;

/** Strong colours that are all about equally light: every one has a luminance from 0.25 to 0.30. */
const FLAT: Look = {
  sky: '#f2675c',
  sun: '#e07a00',
  far: '#a974e8',
  sea: '#1f97c0',
  land: '#2ea04e',
  tower: '#ee5fa0',
  band: '#8f86e8',
  roof: '#2a9a96',
  lamp: '#bd8a00',
};
/** The same view, planned from light to dark. */
const GOOD: Look = {
  sky: '#ffd9b0',
  sun: '#fff3d0',
  far: '#d79ab4',
  sea: '#6c8fc4',
  land: '#2c3560',
  tower: '#8f2440',
  band: '#fff6ea',
  roof: '#3a2346',
  lamp: '#ffd34d',
};
const THREE: Look = {
  sky: '#ececec',
  sun: '#ececec',
  far: '#9a9a9a',
  sea: '#9a9a9a',
  land: '#333333',
  tower: '#333333',
  band: '#ececec',
  roof: '#333333',
  lamp: '#ececec',
};

const CHIPS: [string, string][] = [
  ['#f7d038', 'yellow'],
  ['#f08c2e', 'orange'],
  ['#3f8f50', 'green'],
  ['#3148a0', 'blue'],
  ['#34184f', 'violet'],
];
const level = (c: string) => parts(grey(c))[0] / 255;
const INKS = ['#d3b8c9', '#a47e95', '#4b2340', '#000000'];

const SCENES: Scene[] = [
  [
    'Bright, but flat',
    9,
    'This picture uses strong colours. Turn it grey, and the lighthouse almost disappears. Something is missing, and it is not colour.',
    (s) => {
      const x = 360 * grow(s, 2, 5.4);
      return J(
        coast(FLAT),
        x > 0 &&
          J(
            `<clipPath id="value-contrast-cut"><rect x="0" y="0" width="${n(x)}" height="360"/></clipPath>`,
            `<g clip-path="url(#value-contrast-cut)">${coast(recolour(FLAT, grey))}</g>`,
            x < 360 && shape(`M${n(x)} 0V360`, 'none', { line: '#fff', w: 4 }),
          ),
        during(s, 0, 1.6, txt(180, 38, 'In colour', 19, 'fill:#fff;font-weight:600')),
        fade(s, 5.8, 180, 38, 'Without colour', 19, 'fill:#fff;font-weight:600'),
      );
    },
  ],
  [
    'Every colour has a value',
    11,
    `${term('value-contrast-value', 'Value')} means how light or dark a colour is. Pure yellow is light, and deep blue is dark. Take the hue away, and only value is left.`,
    (s) => {
      const top = 34;
      const high = 292;
      const where = (c: string) => top + high * (1 - level(c));
      return J(
        range(9).map((i) => shape(`M24 ${n(top + (i * high) / 9)}h62v${n(high / 9 + 0.5)}h-62z`, toHex([0, 1, 2].map(() => 255 * (1 - (i + 0.5) / 9))))),
        txt(55, 24, 'light', 15),
        txt(55, 346, 'dark', 15),
        CHIPS.map(([c, name], i) => {
          const from = 0.4 + i * 1.1;
          const k = grow(s, from, from + 0.9);
          const g = grow(s, 7, 8.2);
          const x = mix(372, 132 + i * 49, k);
          const y = where(c);
          return (
            k > 0 &&
            J(
              shape(`M88 ${n(y)}H${n(x - 20)}`, 'none', { line: '#8d76c4', w: 1.4, more: 'stroke-dasharray="3 5"' }),
              dot(x, y, 21, blend(c, grey(c), g)),
              fade(s, from + 0.9, 132 + i * 49, y - 29, name, 14.5),
            )
          );
        }),
      );
    },
    'colour-wheel',
  ],
  [
    'Plan in three greys',
    11.5,
    'Painters often plan with only three values: light, middle and dark. The shapes read at once. Then colour goes on top, and the plan still holds.',
    (s) => {
      const look = recolour(THREE, (v, key) => {
        const from = v === '#ececec' ? 0.3 : v === '#9a9a9a' ? 1.3 : 2.4;
        return blend(blend('#c6c6c6', v, grow(s, from, from + 0.9)), GOOD[key], grow(s, 5.4, 7.6));
      });
      return J(
        coast(look),
        ['light', 'middle', 'dark'].map((t, i) => {
          const c = ['#ececec', '#9a9a9a', '#333333'][i];
          return (
            s > 0.3 + i &&
            during(
              s,
              0.3 + i * 1.05,
              5.2,
              J(shape(`M${14 + i * 72} 14h66v34h-66z`, c, { line: '#fff', w: 2 }), txt(47 + i * 72, 37, t, 15, i === 2 ? 'fill:#fff' : '')),
            )
          );
        }),
        fade(s, 7.8, 116, 42, 'The same plan, in colour', 17),
      );
    },
  ],
  [
    'Light makes it round',
    11,
    'Value also shows form. A flat circle turns into a ball when you add a shaded side, a bright spot and a shadow on the ground.',
    (s) => {
      const a = grow(s, 0.6, 2.4);
      const b = grow(s, 3, 4);
      const c = grow(s, 4.8, 6.4);
      const [x, y, r] = [172, 184, 92];
      return J(
        shape('M0 0H360V244H0Z', '#f6d9cf'),
        shape('M0 244H360V360H0Z', '#dba9a0'),
        c > 0 &&
          `<ellipse cx="${n(mix(x, x + 62, c))}" cy="274" rx="${n(mix(40, 111, c))}" ry="${n(mix(5, 17, c))}" fill="#6e3548" opacity="${soft(0.55 * c)}"/>`,
        `<clipPath id="value-contrast-ball"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>`,
        dot(x, y, r, '#dd5a5f'),
        `<g clip-path="url(#value-contrast-ball)">`,
        // Each step is a little darker, and covers a little less.
        range(20).map((i) => {
          const q = clamp(a * 20 - i);
          const e = r * (1.03 - 0.007 * i);
          const [u, v] = [x - 14 - i * 1.7, y - 18 - i * 2];
          return (
            q > 0 &&
            shape(
              `M${x - 140} ${y - 140}H${x + 140}V${y + 140}H${x - 140}ZM${n(u + e)} ${n(v)}a${n(e)} ${n(e)} 0 1 0 ${n(-2 * e)} 0a${n(e)} ${n(e)} 0 1 0 ${n(2 * e)} 0Z`,
              '#5a1f45',
              { o: 0.05 * q, more: 'fill-rule="evenodd"' },
            )
          );
        }),
        `</g>`,
        b > 0 &&
          `<ellipse cx="${x - 36}" cy="${y - 42}" rx="${n(20 * b)}" ry="${n(14 * b)}" fill="#fff" opacity=".85" transform="rotate(-38 ${x - 36} ${y - 42})"/>`,
        dot(44, 44, 22, '#fff1b8'),
        range(3).map((i) => shape(`M${70 + i * 9} ${84 - i * 15}l${n(26 * clamp(s / 0.8))} ${n(26 * clamp(s / 0.8))}`, 'none', { line: '#fff1b8', w: 5 })),
        fade(s, 2.4, 306, 170, 'shaded', 16),
        fade(s, 2.4, 306, 190, 'side', 16),
        fade(s, 4, 162, 74, 'bright spot', 16),
        fade(s, 6.2, 262, 318, 'cast shadow', 16),
      );
    },
  ],
  [
    'Measure it',
    12,
    `Text needs contrast too. The ${term('value-contrast-ratio', 'contrast ratio')} runs from 1 to 21. A common web guideline asks for at least 4.5 to 1 for normal text.`,
    (s) => {
      const c =
        s < 4.8 ? blend(INKS[0], INKS[1], grow(s, 1.2, 2.8)) : s < 8 ? blend(INKS[1], INKS[2], grow(s, 4.8, 6.4)) : blend(INKS[2], INKS[3], grow(s, 8, 9.2));
      const v = ratio(c, '#ffffff');
      // The bar uses a logarithmic scale, so equal steps are equal changes.
      const at = (q: number) => 36 + 288 * (Math.log(q) / Math.log(21));
      const ok = v >= 4.5;
      return J(
        `<rect x="26" y="22" width="308" height="168" rx="22" fill="#fff"/>`,
        `<text x="52" y="76" style="font-size:30px;font-weight:600;fill:${c}">Evening boat</text>`,
        `<text x="52" y="112" style="font-size:17px;fill:${c}">Leaves the harbour at 18:30.</text>`,
        `<text x="52" y="138" style="font-size:17px;fill:${c}">Please come 15 minutes early.</text>`,
        `<text x="52" y="164" style="font-size:17px;fill:${c}">Bring a warm jacket.</text>`,
        txt(180, 242, `${(Math.floor(v * 10 + 1e-6) / 10).toFixed(1)} : 1`, 34, `font-weight:600;${ok ? 'fill:#1f6b4a' : 'fill:var(--hotink)'}`),
        `<rect x="36" y="276" width="288" height="16" rx="8" fill="#fff"/>`,
        `<rect x="36" y="276" width="${n(at(v) - 36)}" height="16" rx="8" fill="${ok ? '#58b98a' : '#f58fb4'}"/>`,
        shape(`M${n(at(4.5))} 268V300`, 'none', { line: '#4b2340', w: 3 }),
        txt(at(4.5), 322, '4.5', 16),
        txt(44, 322, '1', 16),
        txt(316, 322, '21', 16),
      );
    },
    'type-basics',
  ],
  [
    'Save the strongest',
    11.5,
    'If everything has strong contrast, nothing stands out. At night, one bright lamp against the dark is enough. The eye usually goes there first.',
    (s) => {
      const k = grow(s, 2.8, 5.4);
      const lamp = grow(s, 5.6, 6.8);
      const busy: Look = {
        sky: '#fff3dc',
        sun: '#d9303f',
        far: '#22264a',
        sea: '#f4f7ff',
        land: '#1b1d3c',
        tower: '#ffffff',
        band: '#14142c',
        roof: '#d9303f',
        lamp: '#14142c',
      };
      const night: Look = {
        sky: '#2a2f5c',
        sun: '#3b4176',
        far: '#232850',
        sea: '#1f2449',
        land: '#141733',
        tower: '#4a4f86',
        band: '#333869',
        roof: '#161938',
        lamp: '#fff0b0',
      };
      const look = recolour(busy, (v, key) => blend(v, night[key], k));
      return J(
        coast(
          look,
          J(
            range(6).map((i) =>
              shape(`M${10 + ((i * 97) % 190)} ${250 + i * 17}h${46 + ((i * 31) % 40)}`, 'none', { line: blend('#14142c', '#2b315f', k), w: 5 }),
            ),
            lamp > 0 &&
              range(5).map((i) =>
                shape(`M${n(150 - i * 9 - (i % 2) * 14)} ${240 + i * 15}h${n(48 - i * 3)}`, 'none', { line: '#ffdf8a', w: 4, o: 0.55 * lamp }),
              ),
          ),
        ),
        lamp > 0 &&
          J(
            shape(`M250 82L${n(250 - 260 * lamp)} ${n(82 - 52 * lamp)}V${n(82 + 76 * lamp)}L250 94Z`, '#fff0b0', { o: 0.24 }),
            dot(266, 87, 34 * lamp, '#fff0b0', 0.28),
            dot(266, 87, 20 * lamp, '#fff0b0', 0.35),
          ),
        during(s, 0.3, 2.8, J(`<rect x="62" y="14" width="236" height="36" rx="18" fill="#fff"/>`, txt(180, 38, 'Where do you look first?', 17))),
        fade(s, 7.2, 112, 338, 'One strong contrast', 17, 'fill:#fff'),
      );
    },
    'composition',
  ],
  [
    'Recap',
    9,
    'A quick test for any painting, slide or screen: squint at it, or take a photo and make it black and white. Can you still read it?',
    recap([
      ['Value', 'how light or dark it is'],
      ['Shapes', 'read by value first'],
      ['Plan', 'light, middle, dark'],
      ['Roundness', 'shade, bright spot, shadow'],
      ['Normal text', 'at least 4.5 to 1'],
      ['Main thing', 'gets the most contrast'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Light and dark',
    summary: 'Why contrast matters more than colour',
    scenes: SCENES,
    more: [
      ['#colour-wheel', 'The colour wheel'],
      ['#composition', 'Composition'],
    ],
  },
  words: {
    'value-contrast-value': [
      'Value',
      'An artist’s word for how light or dark a colour is. Hue is the name of the colour, such as red or blue. Two different hues can have the same value.',
    ],
    'value-contrast-ratio': [
      'Contrast ratio',
      'Compares the light sent out by the lighter colour and the darker one. The sum is (light + 0.05) ÷ (dark + 0.05). Black on white gives 21. Two equal colours give 1.',
    ],
  },
  questions: [
    [
      'Red text on a green button looks very strong. Why can it still be hard to read?',
      [
        'Red and green can have almost the same value, so the edges of the letters are weak.',
        'We see fine detail mostly from light and dark, not from hue.',
        'People with the most common kind of colour blindness mix up some reds and greens.',
        'Make one much lighter and one much darker, then check the ratio.',
      ],
    ],
    [
      'A chart shows good results in green and bad results in red. How would you make it work for everyone?',
      [
        'Do not let colour carry the meaning alone.',
        'Make one colour clearly lighter than the other.',
        'Add a word, a shape or a different line style.',
        'Look at the chart in grey. If the two groups look the same, change them.',
      ],
    ],
    [
      'Is the highest possible contrast always the best choice?',
      [
        'No. For text, go above the minimum, but pure black on pure white is not the only good choice.',
        'In a picture, strong contrast everywhere leaves the eye with no place to start.',
        'Soft contrast suits quiet parts, such as mist or a background.',
        'Keep the strongest contrast for what matters most.',
      ],
    ],
  ],
};
