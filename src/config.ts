/**
 * The server that saves progress between devices. Leave both empty and Unfold works without accounts.
 * The publishable key is meant to be public: server/schema.sql limits each person to their own row.
 * Never put the secret key here.
 */
/** Google sign-in is set up in Supabase. Turn this off to hide signing in. */
const READY = true;
export const SERVER_URL: string = import.meta.env.VITE_SERVER_URL ?? (READY ? 'https://fexggbrplfdvpcrxahhk.supabase.co' : '');
export const SERVER_KEY: string = import.meta.env.VITE_SERVER_KEY ?? (READY ? 'sb_publishable_2N3DpgUAOdacwR0mR-3p_A_rv-HaIFR' : '');
/** How many different stories a visitor can start before an account is needed. */
export const FREE_STORIES = Infinity; // TODO: 3, once a real sign-in has been tested
/** Ways to sign in. Each one must also be switched on in Supabase. */
export const SIGN_IN: { id: 'github' | 'google'; name: string }[] = [{ id: 'google', name: 'Google' }];
