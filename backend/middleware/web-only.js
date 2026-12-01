const response = require("../utils/response");

/**
 * web-only gate.
 *
 * Serves real data only to the SLIC web client; the legacy mobile PDA app gets
 * a benign, successful-looking "no data" response instead (empty lists / no
 * scan results), which disables it silently without surfacing any error, while
 * the web client keeps working normally on the exact same endpoints.
 *
 * Client detection does NOT rely on a custom header: the production edge
 * (Cloudflare / IIS ARR) strips non-standard request headers such as
 * `X-Client`, so that header never reaches this origin. Instead we key off
 * standard headers that the edge always forwards:
 *
 *   - Browsers (the web POS) always send a `User-Agent` containing "Mozilla",
 *     and send a same-origin `Referer`/`Origin` pointing at the site.
 *   - The Flutter PDA app uses dart:io, whose default `User-Agent` is
 *     "Dart/<version> (dart:io)" and which sends no browser `Referer`/`Origin`.
 *
 * So: anything that looks like a browser is allowed through; everything else
 * (the mobile app, raw clients) gets the empty payload. The custom header is
 * still honoured as an extra allow signal in case the edge is ever configured
 * to forward it.
 *
 * Reversible: remove the middleware from the route to restore the previous
 * behaviour for all clients.
 *
 * @param {"list"|"item"|"ok"} kind shape of the empty payload for non-web callers:
 *   - "list": empty array in `data`      (collection endpoints)
 *   - "item": null in `data`             (single-record lookups, e.g. GTIN search)
 *   - "ok":   null in `data`, generic ok (write/update endpoints)
 */
function looksLikeWeb(req) {
  const ua = (req.get("user-agent") || "").toLowerCase();

  // Explicit mobile signatures — block outright.
  if (ua.includes("dart") || ua.includes("flutter") || ua.includes("okhttp")) {
    return false;
  }

  // Explicit opt-in header, if the edge ever forwards it.
  if (req.get("x-client") === "web") return true;

  // Browsers always send a Mozilla-based User-Agent.
  if (ua.includes("mozilla")) return true;

  // Same-origin web requests carry a Referer/Origin pointing at the site.
  const ref = (req.get("referer") || req.get("origin") || "").toLowerCase();
  if (ref.includes("slicapp.online") || ref.includes("localhost")) return true;

  return false;
}

module.exports = function webOnly(kind = "list") {
  return (req, res, next) => {
    if (looksLikeWeb(req)) return next();

    const data = kind === "list" ? [] : null;
    const message =
      kind === "ok" ? "Done" : "Records retrieved successfully";

    return res.status(200).json(response(200, true, message, data));
  };
};
