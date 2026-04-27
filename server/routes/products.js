const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, sellerOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get all products (marketplace)
router.get('/', async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;
    let query = { stock: { $gt: 0 } };
    if (category && category !== 'all') query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    let sortOption = { createdAt: -1 };
    if (sort === 'price-asc') sortOption = { price: 1 };
    if (sort === 'price-desc') sortOption = { price: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get seller's products
router.get('/seller', protect, sellerOnly, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create product (seller)
router.post('/', protect, sellerOnly, upload.single('image'), async (req, res) => {
  try {
    const { name, description, category, price, unit, stock, isOrganic } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';
    const product = await Product.create({
      seller: req.user._id,
      sellerName: req.user.name,
      farmName: req.user.farmName || req.user.name,
      name, description, category,
      price: Number(price),
      unit: unit || 'kg',
      stock: Number(stock),
      image: imageUrl,
      images: imageUrl ? [imageUrl] : [],
      isOrganic: isOrganic === 'true'
    });

    // Notify via socket
    const io = req.app.get('io');
    io.emit('product-added', product);

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update product
router.put('/:id', protect, sellerOnly, upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    const { name, description, category, price, unit, stock, isOrganic } = req.body;
    const updateData = { name, description, category, price: Number(price), unit, stock: Number(stock), isOrganic: isOrganic === 'true' };
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
      updateData.images = [`/uploads/${req.file.filename}`];
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete product
router.delete('/:id', protect, sellerOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
