/** Puts one moment of a scene on the screen. Lines go to the back. Moving labels come next, and pass behind the boxes, as if they enter on one side and leave on the other. */
export function paint(svg: Element, picture: string) {
  svg.innerHTML = picture;
  const box = svg.querySelector('.box');
  for (const el of [...svg.querySelectorAll('.wire'), ...svg.querySelectorAll('.move')]) if (box && el.parentNode === box.parentNode) box.before(el);
}
