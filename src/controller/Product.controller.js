const { default: mongoose } = require("mongoose");
const product = require("../models/Product.model");
const { storage } = require("../configs/firebase");
const {
  ref,
  uploadBytes,
  listAll,
  getDownloadURL,
  deleteObject,
  getStorage,
} = require("firebase/storage");

const listProduct = async (req, res, next) => {
  try {
    const products = await product.find({});

    const imagesRef = ref(storage, "files");
    const imageFilesSnapshot = await listAll(imagesRef);
    const imageMap = new Map();

    for (const imageRef of imageFilesSnapshot.items) {
      const imageName = imageRef.name;
      const productName = imageName.split("_")[0];
      const imgUrl = await getDownloadURL(imageRef);
      if (!imageMap.has(productName)) {
        imageMap.set(productName, imgUrl);
      }
    }

    const updatedProducts = products.map((prod) => {
      if (imageMap.has(prod.productName)) {
        return { ...prod.toObject(), IMG: imageMap.get(prod.productName) };
      } else {
        return prod.toObject();
      }
    });

    res.status(200).send({ products: updatedProducts });
  } catch (error) {
    console.error("Error listing products with images:", error);
    next(error);
  }
};

const addProduct = async (req, res, next) => {
  try {
    console.log("Tét", req.body);
    const newProduct = new product({
      productName: req.body.productName,
      productDescription: req.body.productDescription,
      ProductPrice: req.body.ProductPrice,
      ProductQuantity: req.body.ProductQuantity,
      category: req.body.category,
    });

    if (req.file) {
      const imageName = `${req.body.productName}`;
      const imgRef = ref(storage, `files/${imageName}`);

      const metadata = {
        contentType: req.file.mimetype,
      };

      await uploadBytes(imgRef, req.file.buffer, metadata);
      newProduct.IMG = imageName;
    }

    const savedProduct = await newProduct.save();
    res.status(201).send({
      message: "Product added successfully",
      ProductModel: savedProduct,
    });
  } catch (error) {
    console.log(error);
    res.status(404).json({ message: error.message });
  }
};

const findProductByName = async (req, res, next) => {
  try {
    const name = req.params.name.trim();
    console.log("findProductByName", name);
    const findProduct = await product.find({
      productName: new RegExp(name, "i"),
    });
    console.log("findProductByName", findProduct);
    const imagesRef = ref(storage, "files");
    const imageFilesSnapshot = await listAll(imagesRef);
    const imageMap = new Map();

    for (const imageRef of imageFilesSnapshot.items) {
      const imageName = imageRef.name;
      const productName = imageName.split("_")[0];
      const imgUrl = await getDownloadURL(imageRef);
      if (!imageMap.has(productName)) {
        imageMap.set(productName, imgUrl);
      }
    }

    const updatedProducts = findProduct.map((prod) => {
      if (imageMap.has(prod.productName)) {
        return { ...prod.toObject(), IMG: imageMap.get(prod.productName) };
      } else {
        return prod.toObject();
      }
    });
    res.status(200).send({ findProduct: updatedProducts });
  } catch (error) {
    next(error);
  }
};

const deleteProductById = async (req, res, next) => {
  const ID = req.params.id;
  console.log("deleteProductById", ID);
  const deleteProduct = await product.findByIdAndDelete(ID);
  if (!deleteProduct) return res.status(404).send({ message: "Not found" });

  if (deleteProduct.IMG) {
    const imgRef = ref(storage, `files/${deleteProduct.IMG}`);
    await deleteObject(imgRef); // Sử dụng deleteObject để xóa file
  }
  res.status(200).send({ message: "Product deleted successfully" });
};

const updateProductById = async (req, res, next) => {
  try {
    const ID = req.params.id;
    const existingProduct = await product.findById(ID);
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    let newImageName = `${req.body.productName}`;
    if (
      req.file ||
      (req.body.productName &&
        req.body.productName !== existingProduct.productName)
    ) {
      if (req.file) {
        const imageName = newImageName;
        const file = req.file;
        const imgRef = ref(storage, `files/${imageName}`);
        const metadata = { contentType: file.mimetype };
        await uploadBytes(imgRef, file.buffer, metadata);
        console.log("New image uploaded to Firebase:", imageName);
      } else if (existingProduct.IMG) {
        const oldImageRef = ref(storage, `files/${existingProduct.IMG}`);
        const sourceRef = oldImageRef;
        const destinationPath = `files/${newImageName}`;
        const url = await getDownloadURL(sourceRef);
        const response = await fetch(url);
        const blob = await response.blob(); // Get blob from response
        const destinationRef = ref(storage, destinationPath);
        await uploadBytes(destinationRef, blob);
        await deleteObject(sourceRef); // Delete old image
        console.log("Image copied in Firebase to new path:", destinationPath);
      }
      req.body.IMG = newImageName;
    }

    const updateProduct = await product.findByIdAndUpdate(ID, req.body, {
      new: true,
    });
    res.status(200).send({
      message: "Product updated successfully",
      updateProduct,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const findProductByID = async (req, res) => {
  try {
    const id = req.params.id;
    const findProduct = await product.findById(id);
    if (!findProduct)
      return res.status(404).send({ message: "Product not found" });

    const imagesRef = ref(storage, "files");
    const imageFilesSnapshot = await listAll(imagesRef);
    const imageMap = new Map();

    for (const imageRef of imageFilesSnapshot.items) {
      const imageName = imageRef.name;
      const productName = imageName.split("_")[0];
      const imgUrl = await getDownloadURL(imageRef);
      if (!imageMap.has(productName)) {
        imageMap.set(productName, imgUrl);
      }
    }

    if (imageMap.has(findProduct.productName)) {
      findProduct.IMG = imageMap.get(findProduct.productName);
    }

    res.status(200).send({ product: findProduct });
  } catch (e) {
    console.error(e);
    res.status(500).send({ message: "Internal server error" });
  }
};

module.exports = {
  listProduct,
  addProduct,
  findProductByName,
  deleteProductById,
  updateProductById,
  findProductByID,
};
