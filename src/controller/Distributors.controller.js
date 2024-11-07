const mongoose = require("mongoose");
const Distributor = require("../models/Distributors.model");
const { storage } = require("../configs/firebase");
const { ref, uploadBytes, getDownloadURL, deleteObject } = require("firebase/storage");

const addDistributor = async (req, res) => {
  try {
    const { distributorName, distributorEmail, distributorPhone, distributorAddress } = req.body;

    const existingEmail = await Distributor.findOne({ distributorEmail });
    if (existingEmail) {
      return res.status(409).json({ message: "Email đã tồn tại. Vui lòng sử dụng email khác." });
    }

    const existingName = await Distributor.findOne({ distributorName });
    if (existingName) {
      return res.status(422).json({ message: "Tên nhà phân phối đã tồn tại. Vui lòng sử dụng tên khác." });
    }

    const newDistributor = new Distributor({
      distributorName,
      distributorEmail,
      distributorPhone,
      distributorAddress,
    });

    if (req.file) {
      const imageName = `${distributorName.replace(/ /g, "_")}.jpg`;
      const imgRef = ref(storage, `distributor/${imageName}`);
      const metadata = { contentType: req.file.mimetype };
      await uploadBytes(imgRef, req.file.buffer, metadata);
      newDistributor.IMG = imageName;
    }

    const savedDistributor = await newDistributor.save();
    res.status(201).send({
      message: "Distributor added successfully",
      distributor: savedDistributor,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const listDistributors = async (req, res) => {
  try {
    const distributors = await Distributor.find({});
    const updatedDistributors = await Promise.all(
      distributors.map(async (distributor) => {
        if (distributor.IMG) {
          const imgRef = ref(storage, `distributor/${distributor.IMG}`);
          distributor.IMG = await getDownloadURL(imgRef);
        }
        return distributor;
      })
    );

    res.status(200).send({ distributors: updatedDistributors });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const deleteDistributorByID = async (req, res) => {
  try {
    const ID = req.params.id;
    const deleteDistributor = await Distributor.findByIdAndDelete(ID);
    if (!deleteDistributor) return res.status(404).send({ message: "Distributor not found" });

    if (deleteDistributor.IMG) {
      const imgRef = ref(storage, `distributor/${deleteDistributor.IMG}`);
      await deleteObject(imgRef);
    }
    res.status(200).json({ message: "Distributor deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const findDistributorByName = async (req, res) => {
  try {
    const name = req.params.name;
    const distributors = await Distributor.find({ distributorName: new RegExp(name, "i") });
    res.status(200).send({ distributors });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const findDistributorByID = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid distributor ID" });
    }
    const distributor = await Distributor.findById(id);
    if (!distributor) {
      return res.status(404).send({ message: "Distributor not found" });
    }

    if (distributor.IMG) {
      const imgRef = ref(storage, `distributor/${distributor.IMG}`);
      distributor.IMG = await getDownloadURL(imgRef);
    }
    res.status(200).send({ distributor });
  } catch (error) {
    res.status(500).send({ message: "Internal Server Error", error: error.message });
  }
};

const updateDistributorByID = async (req, res) => {
  try {
    const ID = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(ID)) {
      return res.status(400).json({ message: "Invalid distributor ID format" });
    }

    const existingDistributor = await Distributor.findById(ID);
    if (!existingDistributor) {
      return res.status(404).json({ message: "Distributor not found" });
    }

    const { distributorName, distributorEmail } = req.body;

    const duplicateEmail = await Distributor.findOne({
      _id: { $ne: ID },
      distributorEmail,
    });
    if (duplicateEmail) {
      return res.status(409).json({ message: "Email đã tồn tại. Vui lòng sử dụng email khác." });
    }

    const duplicateName = await Distributor.findOne({
      _id: { $ne: ID },
      distributorName,
    });
    if (duplicateName) {
      return res.status(422).json({ message: "Tên nhà phân phối đã tồn tại. Vui lòng sử dụng tên khác." });
    }

    const updates = { ...req.body };

    if (req.file) {
      const newImageName = `${req.body.distributorName.replace(/ /g, "_")}.jpg`;

      if (existingDistributor.IMG && existingDistributor.IMG !== newImageName) {
        const oldImgRef = ref(storage, `distributor/${existingDistributor.IMG}`);
        await deleteObject(oldImgRef);
      }

      const newImgRef = ref(storage, `distributor/${newImageName}`);
      const metadata = { contentType: req.file.mimetype };
      await uploadBytes(newImgRef, req.file.buffer, metadata);
      updates.IMG = newImageName;
    }

    const updatedDistributor = await Distributor.findByIdAndUpdate(ID, updates, { new: true });

    if (updatedDistributor.IMG) {
      const imgRef = ref(storage, `distributor/${updatedDistributor.IMG}`);
      updatedDistributor.IMG = await getDownloadURL(imgRef);
    }

    res.status(200).send({
      message: "Distributor updated successfully",
      distributor: updatedDistributor,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

module.exports = {
  addDistributor,
  listDistributors,
  deleteDistributorByID,
  findDistributorByName,
  findDistributorByID,
  updateDistributorByID,
};
