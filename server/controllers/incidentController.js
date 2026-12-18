const { validationResult } = require('express-validator');
const Incident = require('../models/Incident');

exports.getIncidents = async (req, res, next) => {
  try {
    const { status, severity, search } = req.query;
    const query = { createdBy: req.user._id };

    if (status && status !== 'All') query.status = status;
    if (severity && severity !== 'All') query.severity = severity;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const incidents = await Incident.find(query).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (error) {
    next(error);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const stats = await Incident.aggregate([
      { $match: { createdBy: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: { $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] } },
          investigating: { $sum: { $cond: [{ $eq: ['$status', 'Investigating'] }, 1, 0] } },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          critical: { $sum: { $cond: [{ $eq: ['$severity', 'Critical'] }, 1, 0] } },
        },
      },
    ]);

    res.json(
      stats[0] || { total: 0, open: 0, investigating: 0, resolved: 0, critical: 0 }
    );
  } catch (error) {
    next(error);
  }
};

exports.createIncident = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { title, description, service, severity, status } = req.body;
    const incident = await Incident.create({
      title,
      description,
      service,
      severity,
      status,
      createdBy: req.user._id,
    });

    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

exports.updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    const fields = ['title', 'description', 'service', 'severity', 'status'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) incident[field] = req.body[field];
    });

    const updated = await incident.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }
    res.json({ message: 'Incident deleted successfully' });
  } catch (error) {
    next(error);
  }
};