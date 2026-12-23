const express = require("express");
const geographyController = require("../controllers/geographyController");

const router = express.Router();

router.get("/", geographyController.listGeography);

module.exports = router;
