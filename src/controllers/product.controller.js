const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/product.service');

// GET /api/products?search=&category=&minPrice=&maxPrice=&page=&limit=
// Validation middleware ne pehle hi req.query ko clean/typed bana diya hai
const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.getAllProducts(req.query);

  res.status(200).json({
    success: true,
    count: result.products.length,
    data: result.products,
    pagination: result.pagination,
  });
});

// GET /api/products/:id
const getSingleProduct = asyncHandler(async (req, res) => {
  // req.params.id validation middleware se pehle hi Number ban chuka hai
  const product = await productService.getProductById(req.params.id);
  res.status(200).json({
    success: true,
    data: product,
  });
});

// POST /api/products
const createProduct = asyncHandler(async (req, res) => {
  const newProduct = await productService.createProduct(req.body);
  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: newProduct,
  });
});

// PUT /api/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const updatedProduct = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct,
  });
});

// DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

module.exports = {
  getProducts,
  getSingleProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
