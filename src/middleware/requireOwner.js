module.exports = (Model) => async (req, res, next) => {
  try {
    const id = req.params.id;
    const doc = await Model.findById(id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    if (doc.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    req.doc = doc;
    next();
  } catch (err) {
    next(err);
  }
};
