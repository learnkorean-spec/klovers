import { describe, expect, it, vi } from "vitest";
import { withTokenRetry } from "../retryExpiredToken";

const reply = (status: number, body = "{}") => new Response(body, { status });
const init = { headers: { Authorization: "Bearer old" } };
const expired = () => reply(401, '{"code":"PGRST303","message":"JWT expired"}');

describe("withTokenRetry", () => {
  it("renews once for parallel requests and repeats each with the new token", async () => {
    const base = vi.fn(async (_u: any, i: any) => (new Headers(i.headers).get("Authorization") === "Bearer new" ? reply(200) : expired()));
    const renew = vi.fn(async () => "new");
    const f = withTokenRetry(base as any, renew);
    const all = await Promise.all([f("https://x/rest/v1/a", init), f("https://x/rest/v1/b", init)]);
    expect(all.map((r) => r.status)).toEqual([200, 200]);
    expect(renew).toHaveBeenCalledTimes(1);
  });
  it("leaves other refusals, the sign-in service and a failed renewal alone", async () => {
    const renew = vi.fn(async () => null);
    expect((await withTokenRetry((async () => reply(401, "no access")) as any, renew)("https://x/rest/v1/a", init)).status).toBe(401);
    expect((await withTokenRetry((async () => expired()) as any, renew)("https://x/auth/v1/user", init)).status).toBe(401);
    expect(renew).not.toHaveBeenCalled();
    expect((await withTokenRetry((async () => expired()) as any, renew)("https://x/rest/v1/a", init)).status).toBe(401);
  });
});
