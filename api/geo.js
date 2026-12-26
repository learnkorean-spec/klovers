// Vercel Serverless Function: which country is this visitor in?
//
// Vercel sets x-vercel-ip-country (an ISO 3166-1 alpha-2 code such as "EG" or
// "MY") on every request from the visitor's IP. The sign-up page calls this
// once, turns the code into a country name, and sends it along with the
// sign-up so the new profile gets a country without anybody typing it.
//
// Only the two-letter code leaves this function: the IP itself is never read,
// logged or stored. The answer is per visitor, so it must never be cached.
export default function handler(req, res) {
  const raw = req.headers["x-vercel-ip-country"];
  const code = typeof raw === "string" && /^[A-Za-z]{2}$/.test(raw) ? raw.toUpperCase() : null;
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).send(JSON.stringify({ code }));
}
