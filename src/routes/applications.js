const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const requireOwner = require("../middleware/requireOwner");
const Application = require("../models/Application");

router.use(requireAuth);

// GET /api/applications?status=&q=
router.get("/", async (req, res, next) => {
  try {
    const { status, q } = req.query;
    const query = { createdBy: req.user._id };

    if (status) query.status = status;
    if (q) {
      query.$or = [
        { role: new RegExp(q, "i") },
        { notes: new RegExp(q, "i") },
        { company: new RegExp(q, "i") },
      ];
    }

    const apps = await Application.find(query).sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    next(err);
  }
});

// GET /api/applications/:id
router.get("/:id", requireOwner(Application), async (req, res, next) => {
  try {
    res.json(req.doc);
  } catch (err) {
    next(err);
  }
});

// POST /api/applications
router.post("/", async (req, res, next) => {
  try {
    const { role, company, status, location, salary, notes } = req.body;

    if (!role || !company) {
      return res.status(400).json({ message: "Role and company are required" });
    }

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
    next(err);
  }
});

// PUT /api/applications/:id
router.put("/:id", requireOwner(Application), async (req, res, next) => {
  try {
    const updates = ["role", "company", "status", "location", "salary", "notes"];

    for (const key of updates) {
      if (req.body[key] !== undefined) {
        req.doc[key] = req.body[key];
      }
    }

    await req.doc.save();
    res.json(req.doc);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/applications/:id
router.delete("/:id", requireOwner(Application), async (req, res, next) => {
  try {
    await req.doc.deleteOne();
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/applications?ids=id1,id2,id3 (bulk delete)
router.delete("/", async (req, res, next) => {
  try {
    const idsParam = req.query.ids;
    if (!idsParam) return res.status(400).json({ message: "ids query is required" });

    const ids = idsParam.split(",").map((s) => s.trim()).filter(Boolean);
    if (!ids.length) return res.status(400).json({ message: "No ids provided" });

    const result = await Application.deleteMany({
      _id: { $in: ids },
      createdBy: req.user._id,
    });

    res.json({ deletedCount: result.deletedCount || 0 });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
