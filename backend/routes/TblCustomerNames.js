const express = require("express");

const router = express.Router();

const customerController = require("../controllers/TblCustomerNames");
const webOnly = require("../middleware/web-only");

router.get("/v1/all", webOnly("list"), customerController.getCustomerNames);

router.get("/v1/search", customerController.getSearch);

router.post("/v1/sync", customerController.syncCustomers);


module.exports = router;
