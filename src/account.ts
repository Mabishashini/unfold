import type { SupabaseClient, User } from '@supabase/supabase-js';
import { FREE_STORIES, SERVER_KEY, SERVER_URL, SIGN_IN } from './config';
import { $ } from './dom';
import { empty, isFree, load, merge, onSave, parse, replace } from './progress';

/**
 * Signing in, and keeping progress the same on every device.
 * The browser's copy always comes first, so Unfold works the same when the server is slow, down or missing.
 */
const AUTH = 'unfold-auth';
const OWNER = 'unfold-owner';
/** The story someone wanted when they were asked to sign in. */
const WANTED = 'unfold-wanted';
const LATER = 4000;
let client: SupabaseClient | undefined;
let user: User | null = null;
let timer = 0;
let refresh = () => {};

const store = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Nothing to do. Signing in will simply not last.
    }
  },
};

/** The sign-in code is large, so it loads only for people who use it. */
async function connect() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(SERVER_URL, SERVER_KEY, { auth: { flowType: 'pkce', storageKey: AUTH } });
  }
  return client;
}

/** Reads the saved copy, joins it with this browser's copy, and writes the result to both. */
async function sync() {
  clearTimeout(timer);
  timer = 0;
  if (!client || !user) return;
  const id = user.id;
  const { data, error } = await client.from('progress').select('data').maybeSingle();
  if (error) throw error;
  // Progress left here by someone else must not end up in this account.
  const owner = store.get(OWNER);
  const mine = owner && owner !== id ? empty() : load();
  const both = data ? merge(mine, parse(JSON.stringify(data.data))) : mine;
  replace(both);
  store.set(OWNER, id);
  const sent = await client.from('progress').upsert({ user_id: id, data: both, updated_at: new Date().toISOString() });
  if (sent.error) throw sent.error;
}
async function trySync() {
  try {
    await sync();
    say('');
  } catch {
    say('Could not reach the server. Your progress is safe on this device and will be saved later.');
  }
  refresh();
}

/** True also while offline, when the session cannot be checked yet. */
const signedIn = () => !!user || !!store.get(AUTH);
/** False when this story needs an account first. */
export const mayWatch = (story: string) => !SERVER_URL || !SERVER_KEY || signedIn() || isFree(load(), story, FREE_STORIES);
/** True when signing in would help this visitor keep what they have. */
export const canSignIn = () => !!SERVER_URL && !!SERVER_KEY && !signedIn();

/** Asks for an account, and remembers which page to open afterwards. */
export function askToSignIn(page = '', limit = false) {
  store.set(WANTED, page);
  say('');
  show();
  if (limit) {
    $('a-h').textContent = `You have tried ${FREE_STORIES} stories`;
    $('a-p').textContent =
      'Sign in to watch the rest. It is free, and your streak and watched stories come with you. We save your name, picture, email address and what you watched.';
  }
  if (!$('acc').open) $('acc').showModal();
}

const say = (text: string) => ($('a-say').textContent = text);
function show() {
  const name = user?.user_metadata?.user_name || user?.user_metadata?.full_name || user?.email || 'Signed in';
  $('account').textContent = user ? 'Account' : 'Sign in';
  $('a-h').textContent = user ? name : 'Keep your progress';
  $('a-p').textContent = user
    ? 'Your streak and watched stories are saved to your account.'
    : 'Sign in to have the same streak and watched stories on all your devices. We save your name, picture, email address and what you watched.';
  $('a-in').hidden = !!user;
  $('a-out').hidden = !user;
}

async function signIn(provider: (typeof SIGN_IN)[number]['id']) {
  say('');
  try {
    const { error } = await (await connect()).auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } });
    if (error) throw error;
  } catch {
    say('Signing in did not work. Check your connection and try again.');
  }
}
function forget() {
  user = null;
  replace(empty());
  try {
    localStorage.removeItem(OWNER);
  } catch {
    // Already gone.
  }
  show();
  refresh();
}
async function signOut() {
  say('Saving...');
  try {
    await sync();
  } catch {
    return say('Could not save your latest progress, so you are still signed in. Try again when you are online.');
  }
  await client!.auth.signOut({ scope: 'local' });
  forget();
  $('acc').close();
}
async function deleteAccount() {
  if (!confirm('Delete your account and all saved progress? This cannot be undone.')) return;
  const { error } = await client!.rpc('delete_my_account');
  if (error) return say('That did not work. Please try again.');
  await client!.auth.signOut({ scope: 'local' });
  forget();
  $('acc').close();
}

export async function setupAccount(onChange: () => void) {
  if (!SERVER_URL || !SERVER_KEY) return;
  refresh = onChange;
  $('account').hidden = false;
  $('a-in').innerHTML = SIGN_IN.map(({ id, name }) => `<button class="btn go" data-provider="${id}">Continue with ${name}</button>`).join('');
  show();
  $('account').onclick = () => askToSignIn();
  $('a-x').onclick = () => $('acc').close();
  $('acc').onclick = (e: MouseEvent) => {
    const button = (e.target as HTMLElement).closest<HTMLElement>('[data-provider]');
    if (button) signIn(button.dataset.provider as 'google');
    if (e.target === $('acc')) $('acc').close();
  };
  $('a-leave').onclick = signOut;
  $('a-delete').onclick = deleteAccount;

  // Someone is signed in already, or is just coming back from the sign-in page.
  const back = new URLSearchParams(location.search);
  if (back.has('error')) {
    history.replaceState(null, '', location.pathname);
    $('acc').showModal();
    return say('You were not signed in. You can try again.');
  }
  if (!store.get(AUTH) && !back.has('code')) return;
  try {
    const { data } = await (await connect()).auth.getSession();
    user = data.session?.user ?? null;
  } catch {
    return; // Offline. The next visit tries again.
  }
  show();
  if (!user) return;
  const wanted = store.get(WANTED);
  store.set(WANTED, '');
  onSave(() => {
    if (user && !timer) timer = window.setTimeout(trySync, LATER);
  });
  addEventListener('online', trySync);
  // Save before the page goes away, and look for news when it comes back.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' || timer) trySync();
  });
  await trySync();
  if (back.has('code') && wanted) location.hash = wanted;
}
