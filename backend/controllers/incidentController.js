const Incident = require('../models/Incident');

const getIncidents = async (req, res) => {
  try {
    const { status, severity, targetType, registration, dateFrom, dateTo, allocatedTo } = req.query;
    const query = {};
    if (status && status !== 'All')     query.status = status;
    if (severity)                        query.severity = severity;
    if (targetType)                      query.targetType = targetType;
    if (registration)                    query.registration = { $regex: registration, $options: 'i' };
    if (allocatedTo)                     query.allocatedTo = { $regex: allocatedTo, $options: 'i' };
    if (dateFrom || dateTo) {
      query.date = {};
      if (dateFrom) query.date.$gte = new Date(dateFrom);
      if (dateTo)   query.date.$lte = new Date(new Date(dateTo).setHours(23, 59, 59, 999));
    }

    const incidents = await Incident.find(query)
      .populate('targetId')
      .populate('reportedBy', 'username email')
      .sort({ date: -1 })
      .limit(20);
    res.json(incidents);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('targetId')
      .populate('reportedBy', 'username email');
    if (incident) res.json(incident);
    else res.status(404).json({ message: 'Incident not found' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const createIncident = async (req, res) => {
  try {
    const incident = await Incident.create({ ...req.body, reportedBy: req.user?._id });
    res.status(201).json(incident);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

const updateIncident = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });

    const fields = [
      'incidentType','incidentCategory','description','location','date','time',
      'severity','injuriesReported','injuryDetails','damageReported','damageDetails',
      'thirdPartyInvolved','thirdPartyDetails','witnessDetails','policeAttended',
      'policeReference','ambulanceAttended','status','actionsTaken','preventiveMeasures',
      'estimatedCost','actualCost','insuranceClaim','claimReference','resolvedAt',
      'driverName','driverLicence','allocatedTo','imageUrl','documents','registration',
    ];
    fields.forEach(f => { if (req.body[f] !== undefined) incident[f] = req.body[f]; });

    // Add history entry
    if (req.body.historyNote) {
      incident.history.push({
        user: req.user?.username || 'System',
        action: 'updated incident',
        note: req.body.historyNote,
        createdAt: new Date(),
      });
    }
    if (req.body.status === 'Resolved' && !incident.resolvedAt) {
      incident.resolvedAt = new Date();
    }

    const updated = await incident.save();
    res.json(updated);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (incident) { await Incident.deleteOne({ _id: incident._id }); res.json({ message: 'Incident removed' }); }
    else res.status(404).json({ message: 'Incident not found' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getIncidentFilters = async (req, res) => {
  try {
    const [types, severities, statuses] = await Promise.all([
      Incident.distinct('incidentType').then(r => r.filter(Boolean).sort()),
      Incident.distinct('severity').then(r => r.filter(Boolean)),
      Incident.distinct('status').then(r => r.filter(Boolean)),
    ]);
    res.json({ types, severities, statuses });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getIncidents, getIncidentById, createIncident, updateIncident, deleteIncident, getIncidentFilters };
