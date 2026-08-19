const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/product.service');

const getProducts = asyncHandler(async (req, res) => {
  const products = await productService.getAllProducts();
  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });
});

const getSingleProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  res.status(200).json({
    success: true,
    data: product,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const newProduct = await productService.createProduct(req.body);
  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: newProduct,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const updatedProduct = await productService.updateProduct(
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

const searchProducts = asyncHandler(async (req, res) => {
  const query = req.query.q || ''; // Empty string fallback
  const products = await productService.searchProducts(query);
  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });
});
const paginateProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  // Limit ko 1 se 100 ke darmiyan restrict kar dein
const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
  const result = await productService.paginateProducts(page, limit);

  res.status(200).json({
    success: true,
    data: result.products,
    pagination: {
      totalProducts: result.totalProducts,
      totalPages: result.totalPages,
      currentPage: result.currentPage,
      limit,
    },
  });
});

module.exports = {
  getProducts,
  getSingleProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  paginateProducts,
};