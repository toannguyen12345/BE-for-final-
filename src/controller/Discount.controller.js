const mongoose = require("mongoose");
const Discount = require("../models/Discount.model");

const addDiscount = async (req, res, next) => {
  try {
    const { discountName, discountCode, discountValue, startDate,expiryDate, discountType } = req.body;

  
    const newDiscount = new Discount({
      discountName,
      discountCode,
      discountValue,
      startDate,
      expiryDate,
      discountType,
    });
    const savedDiscount = await newDiscount.save();
    res.status(201).send({
      message: "Discount added successfully",
      discount: savedDiscount,
    });
  } catch (error) {
    console.error("Error in addDiscount:", error);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const listDiscounts = async (req, res, next) => {
  try {
    const discounts = await Discount.find({});
    console.log("Discounts found:", discounts);
    res.status(200).send({ discounts });
  } catch (error) {
    console.error("Error listing discounts:", error);
    next(error);
  }
};

const deleteDiscountByID = async (req, res, next) => {
  try {
    const ID = req.params.id;
    const deleteDiscount = await Discount.findByIdAndDelete(ID);
    if (!deleteDiscount) return res.status(404).send({ message: "Discount not found" });
    res.status(200).json({ message: "Discount deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const findDiscountByName = async (req, res, next) => {
  try {
    const name = req.params.name;
    console.log("Find Discount By Name:", name);
    const foundDiscounts = await Discount.find({
      discountName: new RegExp(name, "i"),
    });
    res.status(200).send({ foundDiscounts });
  } catch (error) {
    next(error);
  }
};
const findDiscountByCode = async (req, res, next) => {
  try {
    const code = req.params.code;
    console.log("Find Discount By code:", code);
    const foundDiscounts = await Discount.find({
      discountCode: new RegExp(code, "i"),
    });
    res.status(200).send({ foundDiscounts });
  } catch (error) {
    next(error);
  }
};

const findDiscountByID = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!id) {
      return res.status(400).send({ message: "ID is required" });
    }

    const findDiscount = await Discount.findById(id);
    if (!findDiscount) {
      return res.status(404).send({ message: "Discount not found" });
    }

    res.status(200).send({ discount: findDiscount });
  } catch (e) {
    console.error("Error fetching discount:", e);
    res.status(500).send({ message: "Internal server error" });
  }
};

const updateDiscountByID = async (req, res, next) => {
  try {
    const ID = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(ID)) {
      return res.status(400).json({ message: "Invalid discount ID format" });
    }

    const updatedDiscount = await Discount.findByIdAndUpdate(ID, req.body, { new: true });
    if (!updatedDiscount) return res.status(404).send({ message: "Discount not found" });

    res.status(200).send({
      message: "Discount updated successfully",
      updatedDiscount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

module.exports = {
  addDiscount,
  listDiscounts,
  deleteDiscountByID,
  findDiscountByName,
  updateDiscountByID,
  findDiscountByID,
  findDiscountByCode,
};
