const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/incidentController");

router.get("/", ctrl.getIncidents);
router.post("/", ctrl.createIncident);
router.patch("/:id", ctrl.updateIncident);
router.delete("/:id", ctrl.deleteIncident);

module.exports = router;
