import { term } from '../../content/terms';
import { mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { dot, fade, grow, J, node, range } from '../../stories/kit';
import { axes, during, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const coin = (x: number, y: number, r = 11, o = 1) => `<g opacity="${o}">${dot(x, y, r, '#f2cf73')}${r > 9 ? txt(x, y + 5, '₹', 14) : ''}</g>`;
/** The price over time in the last scene but one. */
const PATH = [0.55, 0.62, 0.58, 0.7, 0.66, 0.74, 0.6, 0.5, 0.52, 0.3, 0.2, 0.06, 0.0, 0.0];
const line = (v: number[], x: number, y: number, w: number, h: number, k: number, color = PINK) => {
  const end = k * (v.length - 1);
  const points = v.slice(0, Math.floor(end) + 1).map((n, i) => [x + (i / (v.length - 1)) * w, y - n * h]);
  const i = Math.floor(end);
  if (i < v.length - 1) points.push([x + (end / (v.length - 1)) * w, y - mix(v[i], v[i + 1], end - i) * h]);
  return shape(`M${points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`, 'none', { line: color, w: 4 });
};

const SCENES: Scene[] = [
  [
    'A company in pieces',
    8,
    'Meena’s bakery company is split into 100 equal parts, called shares. Asha buys one, so Asha now owns 1% of the company.',
    (s) => {
      const k = grow(s, 0.3, 1.6);
      const at = move(s, 3.4, 5, [70 + 9 * 17, 92 + 4 * 17], [300, 130]);
      return J(
        shape('M52 84L146 34L240 84Z', 'hot'),
        range(100).map((i) => {
          if (i === 49 && s > 3.4) return '';
          const gap = mix(15.5, 17, k);
          return `<rect x="${69.5 + 76.5 + ((i % 10) - 4.5) * gap - 7.5}" y="${92 + Math.floor(i / 10) * gap}" width="${mix(15.6, 14, k)}" height="${mix(15.6, 14, k)}" rx="${3 * k}" fill="var(--${i === 49 && s > 2.4 ? 'butter' : 'lav'})"/>`;
        }),
        txt(146, 292, '100 shares', 18),
        person(300, 168, 'Asha', 'mint', 0.85),
        s > 3.4 && `<rect x="${at[0] - 13}" y="${at[1] - 13}" width="26" height="26" rx="6" fill="var(--butter)" stroke="${PINK}" stroke-width="2.5"/>`,
        s > 5.4 && tag(s, 5.4, 180, 334, '1 share out of 100 = 1%', 18),
      );
    },
  ],
  [
    'Who sets the price?',
    10,
    `Nobody sets it. Buyers say what they will pay, sellers what they want. When two prices meet, a ${term('shares-trade', 'trade')} happens, and that is the price.`,
    (s) => {
      const climb = grow(s, 4.6, 5.6);
      const done = s > 5.8;
      const row = (x: number, y: number, label: string, c: string, o = 1) => node(x, y, label, { c, w: 104, h: 36, z: 17, o });
      const X = mix(84, 180, grow(s, 5.6, 6.4));
      const X2 = mix(276, 180, grow(s, 5.6, 6.4));
      return J(
        txt(84, 44, 'buyers pay', 16),
        txt(276, 44, 'sellers want', 16),
        [103, 102, 101].map((p, i) => s > 2 + i * 0.4 && (i < 2 || !done) && during(s, 2 + i * 0.4, 99, row(276, 84 + i * 46, `₹${p}`, 'peach'))),
        [98, 97].map((p, i) => s > 0.8 + i * 0.4 && during(s, 0.8 + i * 0.4, 99, row(84, 268 + i * 46, `₹${p}`, 'mint'))),
        s > 0.3 && !done && during(s, 0.3, 99, row(84, mix(222, 176, climb), climb > 0.9 ? '₹101' : '₹99', s > 4.4 ? 'hot' : 'mint')),
        during(s, 2.4, 4.5, txt(276, 248, 'nobody agrees yet', 15)),
        done && grow(s, 5.6, 6.4) < 1 && J(row(X, 176, '₹101', 'hot', 0.9), row(X2, 176, '₹101', 'peach', 0.9)),
        s > 6.4 && node(180, 176, 'Sold at ₹101', { c: 'hot', w: 164, h: 42, z: 20 }),
        fade(s, 7.2, 276, 250, 'the new price', 16),
        s > 7.2 && shape('M252 234L226 208', 'none', { line: PINK, w: 2.5 }),
      );
    },
  ],
  [
    'Why it moves all day',
    11.5,
    'Good news brings more buyers, who accept higher prices. Bad news brings sellers. The price is a guess about the future, and it changes constantly.',
    (s) => {
      const good = s > 0.6 && s < 5;
      const bad = s >= 5.4;
      const price = [0.3, 0.33, 0.31, 0.42, 0.5, 0.6, 0.72, 0.78, 0.76, 0.68, 0.52, 0.42, 0.36, 0.38];
      return J(
        axes(28, 226, 306, 176, '', 'price'),
        shape('M176 60V226', 'none', { line: LINE, w: 1.5, more: 'stroke-dasharray="5 6"', o: s > 5 ? 1 : 0 }),
        line(price, 28, 226, 296, 176, seg(s, 0.3, 9.4)),
        fade(s, 1.4, 96, 74, 'good news', 16),
        fade(s, 5.6, 260, 74, 'bad news', 16),
        range(8).map((i) => {
          const buyer = good ? i < 6 : bad ? i < 2 : i < 4;
          const at = (b: boolean) => b;
          return person(40 + i * 40, 254, '', at(buyer) ? 'mint' : 'alarm', 0.5);
        }),
        dot(96, 327, 7, '#9fdcc0'),
        txt(110, 332, 'buying', 15, 'text-anchor:start'),
        dot(206, 327, 7, '#f58fb4'),
        txt(220, 332, 'selling', 15, 'text-anchor:start'),
      );
    },
  ],
  [
    'A part of the profit',
    8.5,
    `An owner can gain in two ways. The price may rise. And the company may pay out some profit, called a ${term('shares-dividend', 'dividend')}. Neither is promised.`,
    (s) =>
      J(
        node(180, 54, 'Profit: ₹1,000', { c: 'butter', w: 168, h: 50, z: 18 }),
        range(10).map((i) => {
          const paid = i < 4;
          const t = 0.8 + i * 0.35;
          const [x, y] = move(
            s,
            t,
            t + 1,
            [180, 86],
            paid ? [236 + (i % 2) * 48, 176 + Math.floor(i / 2) * 32] : [60 + ((i - 4) % 3) * 32, 176 + Math.floor((i - 4) / 3) * 32],
          );
          return s > t && coin(x, y, 13);
        }),
        during(s, 4.6, 99, J(txt(92, 262, 'kept to grow', 16), txt(260, 262, '₹400 paid out', 16))),
        s > 6 && node(260, 306, '₹4 for each share', { c: 'mint', w: 166, h: 44, z: 16 }),
        s > 6 && node(92, 306, 'ovens, shops', { c: 'lav', w: 132, h: 44, z: 16 }),
      ),
  ],
  [
    'It can go to zero',
    11,
    'If the company fails, lenders are paid first. Owners get what is left, often nothing. You can lose all you paid, but not more.',
    (s) => {
      const k = seg(s, 0.3, 5);
      const zero = s > 5;
      return J(
        axes(28, 196, 306, 156, '', 'price'),
        line(PATH, 28, 196, 296, 156, k),
        zero && dot(324, 196, 8, PINK),
        fade(s, 5, 290, 176, '₹0', 20, 'fill:var(--hotink)'),
        // What is left of the company, and who gets it.
        range(6).map((i) => {
          const [x, y] = move(
            s,
            6 + i * 0.25,
            6.9 + i * 0.25,
            [56 + (i % 3) * 24, 256 + Math.floor(i / 3) * 26],
            [162 + (i % 3) * 24, 256 + Math.floor(i / 3) * 26],
          );
          return s > 5.4 && coin(x, y, 11);
        }),
        during(s, 5.4, 99, J(shape('M134 234H238V302H134Z', 'none', { line: LINE, w: 2 }), shape('M252 234H344V302H252Z', 'none', { line: PINK, w: 2 }))),
        fade(s, 5.4, 80, 326, 'what is left', 15),
        fade(s, 5.8, 186, 326, 'lenders first', 15),
        fade(s, 7.8, 298, 326, 'owners', 15),
        fade(s, 8.4, 298, 274, 'nothing', 17),
      );
    },
    'index-funds',
  ],
  [
    'A high price is not a big company',
    9.5,
    `A ₹500 share is not “bigger” than a ₹50 one. Multiply the price by the number of shares. That is the company’s ${term('shares-cap', 'market value')}.`,
    (s) => {
      const a = grow(s, 2.4, 3.2);
      const b = grow(s, 5, 6.8);
      return J(
        txt(94, 38, 'Company A', 17),
        txt(266, 38, 'Company B', 17),
        during(s, 0.3, 99, node(94, 76, '₹500 a share', { c: 'hot', w: 134, h: 40 })),
        during(s, 1.3, 99, node(266, 76, '₹50 a share', { c: 'lav', w: 134, h: 40 })),
        fade(s, 2.2, 94, 120, '100 shares', 16),
        fade(s, 4.8, 266, 120, '10,000 shares', 16),
        // Both blocks are drawn to the same scale: B is ten times the area of A.
        a > 0 && shape(`M${94 - 23 * a} ${214 - 23 * a}h${46 * a}v${46 * a}h${-46 * a}z`, 'hot'),
        b > 0 && shape(`M${266 - 72.7 * b} ${214 - 72.7 * b}h${145.4 * b}v${145.4 * b}h${-145.4 * b}z`, 'lav'),
        fade(s, 3.2, 94, 322, '₹50,000', 20),
        fade(s, 6.9, 266, 322, '₹5,00,000', 20),
      );
    },
  ],
  [
    'Recap',
    9,
    'A share is a piece of a real business, not only a number on a screen. So first ask what the business does.',
    recap([
      ['Share', 'a small piece of a company'],
      ['Price', 'where buyer meets seller'],
      ['You may gain', 'price rise, dividends'],
      ['You may lose', 'everything you paid'],
      ['Company size', 'price × number of shares'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'What a share is',
    summary: 'Owning a small piece of a company',
    scenes: SCENES,
    more: [
      ['#index-funds', 'Index funds'],
      ['#compound-interest', 'Compound interest'],
    ],
  },
  words: {
    'shares-trade': ['Trade', 'One sale: a buyer and a seller agree on a price. On a stock exchange, computers match them in a tiny part of a second.'],
    'shares-dividend': ['Dividend', 'A part of the profit paid to the owners, the same amount for each share. A company can lower it or stop it.'],
    'shares-cap': ['Market value', 'Share price times the number of shares. Also called market capitalisation, or market cap.'],
  },
  questions: [
    [
      'You buy a share on the stock exchange. Does the company get your money?',
      [
        'Usually not. You buy from another investor who is selling.',
        'The company gets money when it sells new shares, such as the first time it lists. That is called an IPO.',
        'It still cares about the price: a higher one makes it easier to raise money later.',
      ],
    ],
    [
      'A company reports a big profit and its share price falls. How can that be?',
      [
        'The price already included what people expected.',
        'If they expected an even bigger profit, this is bad news.',
        'The price is about the future, not only about today.',
      ],
    ],
    [
      'A company splits each share into ten. Are the owners richer?',
      [
        'No. Each holds ten times as many shares, each worth about a tenth.',
        'Their part of the company is the same.',
        'It is done mostly to make one share cheaper to buy.',
      ],
    ],
  ],
};
