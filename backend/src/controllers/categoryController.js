import { Category, slugifyText } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter).sort({ name: 1 }).lean();

  // Attach active product count per category for richer storefront & admin display
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const data = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  res.json({ success: true, categories: data });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, isActive } = req.body;
  if (!name || String(name).trim().length < 2) {
    throw new ApiError(400, 'Category name is required (at least 2 characters).');
  }

  const slug = slugifyText(name);
  const existing = await Category.findOne({ $or: [{ slug }, { name: String(name).trim() }] });
  if (existing) {
    throw new ApiError(409, 'A category with this name already exists.');
  }

  const category = await Category.create({
    name: String(name).trim(),
    slug,
    description: String(description || '').trim(),
    image: String(image || '').trim(),
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  if (req.body.name !== undefined) {
    const trimmed = String(req.body.name).trim();
    if (trimmed.length < 2) {
      throw new ApiError(400, 'Category name must be at least 2 characters.');
    }
    category.name = trimmed;
    category.slug = slugifyText(trimmed);
  }
  if (req.body.description !== undefined) category.description = String(req.body.description).trim();
  if (req.body.image !== undefined) category.image = String(req.body.image).trim();
  if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);

  await category.save();

  res.json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete "${category.name}" because ${productCount} product(s) belong to it. Move or delete those products first.`
    );
  }

  await category.deleteOne();
  res.json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
