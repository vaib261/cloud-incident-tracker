const mongoose = require("mongoose");
const Incident = require("../models/Incident");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    next(err);
  }
};

exports.createIncident = async (req, res, next) => {
  try {
    const { title, service, severity, status, description } = req.body;
    if (!title || !service || !description) {
      return res.status(400).json({ error: "title, service, and description are required" });
    }
    const incident = await Incident.create({ title, service, severity, status, description });
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

exports.updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "Invalid incident ID" });

    const incident = await Incident.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

exports.deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "Invalid incident ID" });

    const incident = await Incident.findByIdAndDelete(id);
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json({ message: "Incident deleted" });
  } catch (err) {
    next(err);
  }
};
