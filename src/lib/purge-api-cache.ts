// The supabase-api-get runtime cache is keyed by URL only — purge it on
// sign-out so one user's data can never be served to the next.
// Note: This function is called twice on sign-out (in signOut + SIGNED_OUT event handler)
// but is idempotent and covers both explicit sign-outs and token-expiry sign-outs.
export async function purgeApiCache() {
  if (typeof caches === 'undefined') return; // jsdom / older browsers
  try {
    await caches.delete('supabase-api-get');
  } catch {
    // best-effort: a failed purge must never block sign-out
  }
}
