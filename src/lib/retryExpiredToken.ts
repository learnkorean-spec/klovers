/**
 * One quiet retry when the server says the sign-in token has expired.
 *
 * supabase-js decides from the DEVICE clock when to renew the token. On a
 * computer whose clock is behind (Re's was 57 minutes slow on 31 Dec 2026) it
 * keeps sending a token the server already refuses, and every screen fails with
 * 401 although the person is signed in. The server's answer is the truth here:
 * renew once, then send the same request again.
 */
type Fetch = typeof fetch;

export function withTokenRetry(base: Fetch, renew: () => Promise<string | null>): Fetch {
  let renewing: Promise<string | null> | null = null;
  return async (input, init) => {
    const res = await base(input, init);
    if (res.status !== 401) return res;
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    // Never for the sign-in service itself, and only when a person's token was sent.
    if (url.includes("/auth/v1/") || input instanceof Request || !headers.get("Authorization")) return res;
    const why = await res.clone().text().catch(() => "");
    if (!/jwt expired|token is expired|"exp" claim/i.test(why)) return res;
    renewing ??= renew().catch(() => null).finally(() => { renewing = null; });
    const token = await renewing;
    if (!token) return res;
    headers.set("Authorization", `Bearer ${token}`);
    return base(input, { ...init, headers });
  };
}
