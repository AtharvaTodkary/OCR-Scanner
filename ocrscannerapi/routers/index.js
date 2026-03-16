const express = require("express");
const apiRoutes = express.Router();

apiRoutes.use("/app", require("./app"));

module.exports = apiRoutes;
