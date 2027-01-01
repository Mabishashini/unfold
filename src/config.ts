/**
 * The server that saves progress between devices. Leave both empty and Unfold works without accounts.
 * The publishable key is meant to be public: server/schema.sql limits each person to their own row.
 * Never put the secret key here.
 */
export const SERVER_URL: string = import.meta.env.VITE_SERVER_URL ?? '';
export const SERVER_KEY: string = import.meta.env.VITE_SERVER_KEY ?? '';
/** Ways to sign in. Each one must also be switched on in Supabase. */
export const SIGN_IN: { id: 'github' | 'google'; name: string }[] = [{ id: 'github', name: 'GitHub' }];
