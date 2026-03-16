const express = require('express');
const multer = require("multer");
const apiRoutes = express.Router();
const upload = multer({ dest: "uploads/" });


apiRoutes.post('/ocrScanner', upload.single("document"),  require('../../controllers/ocrController'))
module.exports = apiRoutes;