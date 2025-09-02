import Application from "../models/Application.js";

// GET all applications for the logged-in user
export async function getApplications(req, res) {
  try {
    const apps = await Application.find({ createdBy: req.user._id })
      .populate("company", "name") // show company name if populated
      .sort({ dateApplied: -1 }); // newest first
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}

// GET one application (owner only)
export async function getApplication(req, res) {
  try {
    const app = await Application.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    }).populate("company", "name");

    if (!app) return res.status(404).json({ error: "Application not found" });
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}

// CREATE new application
export async function createApplication(req, res) {
  try {
    const app = new Application({
      ...req.body,
      createdBy: req.user._id,
      dateApplied: req.body.dateApplied || Date.now(), // default today
    });

    await app.save();
    res.status(201).json(app);
  } catch (err) {
    res.status(400).json({ error: "Failed to create application" });
  }
}

// UPDATE application (owner only)
export async function updateApplication(req, res) {
  try {
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { ...req.body, dateApplied: req.body.dateApplied || Date.now() },
      { new: true }
    );

    if (!app) return res.status(404).json({ error: "Application not found" });
    res.json(app);
  } catch (err) {
    res.status(400).json({ error: "Failed to update application" });
  }
}

// DELETE application (owner only)
export async function deleteApplication(req, res) {
  try {
    const app = await Application.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!app) return res.status(404).json({ error: "Application not found" });
    res.json({ message: "Application deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}

// BULK DELETE applications
export async function bulkDeleteApplications(req, res) {
  try {
    const ids = req.query.ids?.split(",") || [];
    if (!ids.length) return res.status(400).json({ error: "No IDs provided" });

    const result = await Application.deleteMany({
      _id: { $in: ids },
      createdBy: req.user._id,
    });

    res.json({ deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}
