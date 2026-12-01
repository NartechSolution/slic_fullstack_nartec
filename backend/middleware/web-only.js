const response = require("../utils/response");

/**
 * web-only gate.
 *
 * The SLIC web client sends the header `X-Client: web` on every API request.
 * The legacy mobile PDA app does not (and cannot — it is no longer maintained),
 * so any request that arrives WITHOUT that header is treated as the mobile app
 * and served a benign, successful-looking "no data" response instead of real
 * data. This disables the mobile app silently (empty lists / no scan results)
 * without surfacing any error to the user, while the web client keeps working
 * normally on the exact same endpoints.
 *
 * Reversible: remove the middleware from the route (or the header from the web
 * client) to restore the previous behaviour for all clients.
 *
 * @param {"list"|"item"|"ok"} kind shape of the empty payload for non-web callers:
 *   - "list": empty array in `data`      (collection endpoints)
 *   - "item": null in `data`             (single-record lookups, e.g. GTIN search)
 *   - "ok":   null in `data`, generic ok (write/update endpoints)
 */
module.exports = function webOnly(kind = "list") {
  return (req, res, next) => {
    if (req.get("x-client") === "web") return next();

    const data = kind === "list" ? [] : null;
    const message =
      kind === "ok" ? "Done" : "Records retrieved successfully";

    return res.status(200).json(response(200, true, message, data));
  };
};
