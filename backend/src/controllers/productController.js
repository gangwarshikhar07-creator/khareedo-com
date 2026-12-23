import { Product } from '../models/Product.js';
import { Category, slugifyText } from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { escapeRegex, isValidObjectId, sanitizePositiveInt } from '../utils/validators.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    subcategory,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    trending,
    bestSeller,
    featured,
    sort = 'popular',
    includeInactive,
  } = req.query;

  const page = sanitizePositiveInt(req.query.page, 1, 1, 1000);
  const limit = sanitizePositiveInt(req.query.limit, 12, 1, 200);

  const filter = {};
  if (includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (search && String(search).trim()) {
    const safePattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [
      { name: safePattern },
      { brand: safePattern },
      { subcategory: safePattern },
      { description: safePattern },
      { sku: safePattern },
    ];
  }

  if (subcategory && String(subcategory).trim()) {
    filter.subcategory = new RegExp(escapeRegex(String(subcategory).trim()), 'i');
  }

  if (category && category !== 'all') {
    if (isValidObjectId(category)) {
      filter.category = category;
    } else {
      const catDoc = await Category.findOne({ slug: String(category).toLowerCase().trim() });
      if (!catDoc) {
        return res.json({
          success: true,
          products: [],
          pagination: { page, limit, total: 0, pages: 0 },
        });
      }
      filter.category = catDoc._id;
    }
  }

  if (minPrice !== undefined && minPrice !== '') {
    const parsedMin = Number(minPrice);
    if (!Number.isNaN(parsedMin) && parsedMin >= 0) {
      filter.price = { ...filter.price, $gte: parsedMin };
    }
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const parsedMax = Number(maxPrice);
    if (!Number.isNaN(parsedMax) && parsedMax > 0) {
      filter.price = { ...filter.price, $lte: parsedMax };
    }
  }

  if (minRating !== undefined && minRating !== '') {
    const parsedRating = Number(minRating);
    if (!Number.isNaN(parsedRating) && parsedRating > 0) {
      filter.ratingsAverage = { $gte: parsedRating };
    }
  }

  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (trending === 'true') filter.isTrending = true;
  if (bestSeller === 'true') filter.isBestSeller = true;
  if (featured === 'true') filter.isFeatured = true;

  const sortOptions = {
    popular: { soldCount: -1, ratingsAverage: -1 },
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingsAverage: -1, ratingsCount: -1 },
    discount: { discountPercent: -1 },
  };
  const sortQuery = sortOptions[sort] || sortOptions.popular;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortQuery)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.json({ success: true, suggestions: [] });
  }

  const pattern = new RegExp(escapeRegex(q), 'i');
  const suggestions = await Product.find({
    isActive: true,
    $or: [{ name: pattern }, { brand: pattern }],
  })
    .select('name slug brand price mrp discountPercent images')
    .limit(6)
    .lean();

  res.json({ success: true, suggestions });
});

export const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = isValidObjectId(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: String(idOrSlug).toLowerCase().trim() };

  const product = await Product.findOne(query).populate('category', 'name slug').lean();
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const related = await Product.find({
    isActive: true,
    category: product.category._id,
    _id: { $ne: product._id },
  })
    .select('name slug brand price mrp discountPercent images ratingsAverage ratingsCount stock')
    .sort({ soldCount: -1 })
    .limit(4)
    .lean();

  res.json({
    success: true,
    product,
    related,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    brand,
    category,
    subcategory,
    description,
    highlights,
    specifications,
    images,
    mrp,
    price,
    stock,
    lowStockThreshold,
    isTrending,
    isBestSeller,
    isFeatured,
    isActive,
  } = req.body;

  if (!name || !brand || !category || !description) {
    throw new ApiError(400, 'Name, brand, category, and description are required.');
  }
  if (!isValidObjectId(category)) {
    throw new ApiError(400, 'Please select a valid category.');
  }
  const catExists = await Category.findById(category);
  if (!catExists) {
    throw new ApiError(404, 'Selected category does not exist.');
  }

  const parsedPrice = Number(price);
  const parsedMrp = Number(mrp || price);
  if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
    throw new ApiError(400, 'Selling price must be greater than zero.');
  }
  if (Number.isNaN(parsedMrp) || parsedMrp < parsedPrice) {
    throw new ApiError(400, 'MRP must be greater than or equal to the selling price.');
  }

  const cleanImages = Array.isArray(images)
    ? images.map((url) => String(url).trim()).filter(Boolean)
    : [];
  if (cleanImages.length === 0) {
    throw new ApiError(400, 'Please provide at least one product image URL.');
  }

  const generatedSku =
    sku && String(sku).trim()
      ? String(sku).trim().toUpperCase()
      : `KH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const product = await Product.create({
    name: String(name).trim(),
    slug: `${slugifyText(name)}-${Math.random().toString(36).slice(2, 6)}`,
    sku: generatedSku,
    brand: String(brand).trim(),
    category,
    subcategory: String(subcategory || '').trim(),
    description: String(description).trim(),
    highlights: Array.isArray(highlights)
      ? highlights.map((h) => String(h).trim()).filter(Boolean)
      : [],
    specifications: Array.isArray(specifications)
      ? specifications
          .filter((s) => s && s.key && s.value)
          .map((s) => ({ key: String(s.key).trim(), value: String(s.value).trim() }))
      : [],
    images: cleanImages,
    mrp: parsedMrp,
    price: parsedPrice,
    stock: Math.max(0, Number.parseInt(stock, 10) || 0),
    lowStockThreshold: Math.max(1, Number.parseInt(lowStockThreshold, 10) || 8),
    isTrending: Boolean(isTrending),
    isBestSeller: Boolean(isBestSeller),
    isFeatured: Boolean(isFeatured),
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  await product.populate('category', 'name slug');

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const {
    name,
    sku,
    brand,
    category,
    subcategory,
    description,
    highlights,
    specifications,
    images,
    mrp,
    price,
    stock,
    lowStockThreshold,
    isTrending,
    isBestSeller,
    isFeatured,
    isActive,
  } = req.body;

  if (name !== undefined) product.name = String(name).trim();
  if (sku !== undefined) product.sku = String(sku).trim().toUpperCase();
  if (brand !== undefined) product.brand = String(brand).trim();
  if (category !== undefined) {
    if (!isValidObjectId(category)) throw new ApiError(400, 'Invalid category ID.');
    product.category = category;
  }
  if (subcategory !== undefined) {
    product.subcategory = String(subcategory || '').trim();
  }
  if (description !== undefined) product.description = String(description).trim();
  if (Array.isArray(highlights)) {
    product.highlights = highlights.map((h) => String(h).trim()).filter(Boolean);
  }
  if (Array.isArray(specifications)) {
    product.specifications = specifications
      .filter((s) => s && s.key && s.value)
      .map((s) => ({ key: String(s.key).trim(), value: String(s.value).trim() }));
  }
  if (Array.isArray(images)) {
    const cleanImages = images.map((url) => String(url).trim()).filter(Boolean);
    if (cleanImages.length === 0) {
      throw new ApiError(400, 'At least one product image URL is required.');
    }
    product.images = cleanImages;
  }
  if (mrp !== undefined) product.mrp = Number(mrp);
  if (price !== undefined) product.price = Number(price);
  if (stock !== undefined) product.stock = Math.max(0, Number.parseInt(stock, 10) || 0);
  if (lowStockThreshold !== undefined) {
    product.lowStockThreshold = Math.max(1, Number.parseInt(lowStockThreshold, 10) || 8);
  }
  if (isTrending !== undefined) product.isTrending = Boolean(isTrending);
  if (isBestSeller !== undefined) product.isBestSeller = Boolean(isBestSeller);
  if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);
  if (isActive !== undefined) product.isActive = Boolean(isActive);

  await product.save();
  await product.populate('category', 'name slug');

  res.json({
    success: true,
    message: 'Product updated successfully.',
    product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  await product.deleteOne();
  res.json({
    success: true,
    message: 'Product deleted successfully.',
  });
});
