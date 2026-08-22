const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

// ---------- GET ALL (with search, filter, pagination - sab combined) ----------
// Real-world APIs mein ye sab options ek hi endpoint pe milti hain
// e.g. GET /api/products?search=shoes&category=footwear&minPrice=100&page=2&limit=10
const getAllProducts = async ({ page = 1, limit = 10, search, category, minPrice, maxPrice }) => {
  const skip = (page - 1) * limit;

  // Dynamic "where" object - sirf wahi conditions add hoti hain jo client ne di hain
  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { category: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (category) {
    where.category = { equals: category, mode: 'insensitive' };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  const [products, totalProducts] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      totalProducts,
      totalPages: Math.ceil(totalProducts / limit),
      currentPage: page,
      limit,
    },
  };
};

// ---------- GET ONE ----------
const getProductById = async (id) => {
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    throw new AppError(`Product with ID ${id} not found`, 404);
  }
  return product;
};

// ---------- CREATE ----------
const createProduct = async (productData) => {
  const existingProduct = await prisma.product.findUnique({
    where: { name: productData.name },
  });

  if (existingProduct) {
    throw new AppError('Product with this name already exists', 409);
  }

  return await prisma.product.create({ data: productData });
};

// ---------- UPDATE ----------
const updateProduct = async (id, updateData) => {
  // Pehle check karo product exist karta hai ya nahi - taake clear 404 mile
  // (Prisma ka P2025 bhi errorHandler catch kar leta, lekin ye tareeqa zyada explicit hai)
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(`Product with ID ${id} not found`, 404);
  }

  // Agar naam change ho raha hai, check karo naya naam kisi aur product se clash to nahi kar raha
  if (updateData.name && updateData.name !== existing.name) {
    const duplicate = await prisma.product.findUnique({
      where: { name: updateData.name },
    });
    if (duplicate) {
      throw new AppError('Another product with this name already exists', 409);
    }
  }

  return await prisma.product.update({
    where: { id },
    data: updateData,
  });
};

// ---------- DELETE ----------
const deleteProduct = async (id) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(`Product with ID ${id} not found`, 404);
  }

  return await prisma.product.delete({ where: { id } });
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
