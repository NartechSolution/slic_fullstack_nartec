const express = require("express");

const isAuth = require("../middleware/is-auth");
const controller = require("../controllers/TrxCodesType");
const webOnly = require("../middleware/web-only");

const router = express.Router();

router.get("/v1/all", controller.getAll);

router.post("/v1/sync", controller.sync);

router.get("/v1/byLocationCode", webOnly("list"), controller.filterByLocation);

module.exports = router;
