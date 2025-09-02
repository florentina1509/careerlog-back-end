const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const Application = require("../models/Application");

router.use(requireAuth);

// GET all applications
router.get("/", async (req, res) => {
  try {
    const apps = await Application.find({ createdBy: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET one application
router.get("/:id", async (req, res) => {
  try {
    const app = await Application.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    });
    if (!app) return res.status(404).json({ error: "Not found" });
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { role, company, status, location, salary, notes } = req.body;
    if (!role || !company)
      return res.status(400).json({ error: "Role and company required" });

    const app = await Application.create({
      role,
      company,
      status,
      location,
      salary,
      notes,
      createdBy: req.user._id,
    });

    res.status(201).json(app);
  } catch (err) {
    res.status(400).json({ error: "Failed to create application" });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      req.body,
      { new: true }
    );
    if (!app) return res.status(404).json({ error: "Not found" });
    res.json(app);
  } catch (err) {
    res.status(400).json({ error: "Failed to update application" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const app = await Application.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id,
    });
    if (!app) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// BULK DELETE
router.delete("/", async (req, res) => {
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
});

module.exports = router;
