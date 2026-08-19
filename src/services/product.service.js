const Product = require('../models/product.model');

const getAllProducts = async () => {
  return await Product.find({});
};

const getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }
  return product;
};

const createProduct = async (productData) => {
  const existingProduct = await Product.findOne({ name: productData.name });
  if (existingProduct) {
    const error = new Error('Product with this name already exists');
    error.statusCode = 400;
    throw error;
  }

  return await Product.create(productData);
};

const updateProduct = async (id, updateData) => {
  const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
    new: true, 
    runValidators: true, 
  });

  if (!updatedProduct) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }

  return updatedProduct;
};

const deleteProduct = async (id) => {
  const deletedProduct = await Product.findByIdAndDelete(id);

  if (!deletedProduct) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }

  return deletedProduct;
};
const searchProducts = async (query) => {
  if (!query || query.trim() === '') {
    return []; // Khali query par empty array return karein
  }

  const products = await Product.find({
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { category: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } }, // Optional: Description search b add kar di
    ],
  });
  return products;
};

const paginateProducts = async (page, limit) => {
  const skip = (page - 1) * limit;


  const [products, totalProducts] = await Promise.all([
    Product.find().skip(skip).limit(limit),
    Product.countDocuments(),
  ]);

  const totalPages = Math.ceil(totalProducts / limit);

  return {
    products,
    totalProducts,
    totalPages,
    currentPage: page,
  };
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  paginateProducts,
};