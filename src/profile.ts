import { deleteAccount, firstName, askToSignIn, signedIn, signOut } from './account';
import { $, all } from './dom';
import { BACK_NAMES, BACKS, face, FACES } from './faces';
import { NAME_LENGTH, load, picture, save } from './progress';
import { setSound, soundOn } from './sound';

/** The menu of the Profile tab, and the page to change a name and a picture. */
let chosen = '';

/** Their picture, on the page and on the tab. */
export function drawFace() {
  $('y-face').innerHTML = $('tab-face').innerHTML = face(picture());
}

function drawChoices() {
  const [animal, back] = chosen.split('-');
  $('e-face').innerHTML = face(chosen);
  $('f-list').innerHTML = FACES.map(
    (x) => `<button type="button" data-face="${x}-${back}" aria-label="${x}" aria-pressed="${x === animal}">${face(`${x}-${back}`)}</button>`,
  ).join('');
  $('f-back').innerHTML = BACKS.map(
    (color, i) =>
      `<button type="button" data-face="${animal}-${i}" aria-label="${BACK_NAMES[i]}" aria-pressed="${i === +back}" style="background:${color}"></button>`,
  ).join('');
}
function edit() {
  chosen = picture();
  $('e-name').value = firstName();
  $('e-delete').hidden = !signedIn();
  drawChoices();
  $('settings').close();
  $('edit').showModal();
}
function drawSound() {
  $('set-sound').setAttribute('aria-checked', String(soundOn()));
}

export function setupProfile(onChange: () => void) {
  $('y-menu').onclick = () => {
    drawSound();
    $('set-out').hidden = !signedIn();
    $('settings').showModal();
  };
  $('set-edit').onclick = $('y-pic').onclick = edit;
  $('set-sound').onclick = () => {
    setSound(!soundOn());
    drawSound();
  };
  $('set-out').onclick = signOut;
  $('y-acc').onclick = () => askToSignIn();

  $('e-name').maxLength = NAME_LENGTH;
  $('e-x').onclick = () => $('edit').close();
  $('e-delete').onclick = async () => {
    const kept = chosen;
    chosen = '';
    await deleteAccount();
    if ($('edit').open) chosen = kept;
  };
  $('e-pick').onclick = (e: MouseEvent) => {
    const pick = (e.target as HTMLElement).closest<HTMLElement>('[data-face]')?.dataset.face;
    if (!pick) return;
    chosen = pick;
    drawChoices();
    all('#e-pick [data-face]')
      .find((b) => b.dataset.face === pick)
      ?.focus({ preventScroll: true });
  };
  $('edit-form').onsubmit = (e: SubmitEvent) => {
    e.preventDefault();
    $('edit').close();
  };
  // Leaving in any way keeps what they chose. Only deleting the account does not.
  $('edit').onclose = () => {
    if (!chosen) return;
    const p = load();
    const name = $('e-name').value.trim();
    save({
      ...p,
      ...(chosen !== p.face && { face: chosen, faceAt: Date.now() }),
      ...(name !== firstName() && { name, nameAt: Date.now() }),
    });
    chosen = '';
    onChange();
  };
}
