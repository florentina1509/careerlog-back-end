const router = require('express').Router();
const requireAuth = require('../middleware/requireAuth');
const requireOwner = require('../middleware/requireOwner');
const Company = require('../models/Company');

router.use(requireAuth);

// GET /api/companies
router.get('/', async (req, res, next) => {
  try {
    const list = await Company.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { next(err); }
});

// POST /api/companies
router.post('/', async (req, res, next) => {
  try {
    const { name, website } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const company = await Company.create({ name, website, createdBy: req.user._id });
    res.status(201).json(company);
  } catch (err) { next(err); }
});

// PUT /api/companies/:id
router.put('/:id', requireOwner(Company), async (req, res, next) => {
  try {
    const { name, website } = req.body;
    if (name !== undefined) req.doc.name = name;
    if (website !== undefined) req.doc.website = website;
    await req.doc.save();
    res.json(req.doc);
  } catch (err) { next(err); }
});

// DELETE /api/companies/:id
router.delete('/:id', requireOwner(Company), async (req, res, next) => {
  try {
    await req.doc.deleteOne();
    res.json({ deleted: true });
  } catch (err) { next(err); }
});

module.exports = router;
