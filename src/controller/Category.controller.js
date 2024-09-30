const category = require("../models/Category.model");

const listCart = async (req, res, next) => {
  try {
    const categories = await category.find({});
    res.status(200).send({ categories: categories });
  } catch (error) {
    res.status(500).send({ error: error });
  }
};

module.exports = { listCart };
