const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');
const { protect, sellerOnly, buyerOnly } = require('../middleware/auth');

// Create order
router.post('/', protect, async (req, res) => {
  try {
    const { items, totalAmount, shippingAddress, paymentId, razorpayOrderId } = req.body;

    // Reduce stock for each product
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, totalSold: item.quantity }
      });
    }

    // Clear cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    // Update buyer stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalSpent: totalAmount, loyaltyPoints: Math.floor(totalAmount / 10) }
    });

    // Check and update loyalty tier
    const buyer = await User.findById(req.user._id);
    let tier = 'Bronze';
    if (buyer.totalSpent >= 50000) tier = 'Platinum';
    else if (buyer.totalSpent >= 20000) tier = 'Gold';
    else if (buyer.totalSpent >= 5000) tier = 'Silver';
    await User.findByIdAndUpdate(req.user._id, { loyaltyTier: tier });

    const order = await Order.create({
      buyer: req.user._id,
      buyerName: req.user.name,
      buyerEmail: req.user.email,
      items,
      totalAmount,
      shippingAddress,
      paymentId,
      razorpayOrderId,
      paymentStatus: 'paid',
      status: 'processing'
    });

    // Notify sellers via socket
    const io = req.app.get('io');
    const sellerIds = [...new Set(items.map(i => i.seller))];
    sellerIds.forEach(sellerId => {
      io.to(`seller-${sellerId}`).emit('new-order', {
        orderId: order._id,
        buyerName: req.user.name,
        totalAmount
      });
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get buyer orders
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get seller orders
router.get('/seller-orders', protect, sellerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id }).sort({ createdAt: -1 });
    // Filter items to show only the seller's products
    const filtered = orders.map(order => ({
      ...order.toObject(),
      items: order.items.filter(i => i.seller?.toString() === req.user._id.toString())
    }));
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get seller revenue stats
router.get('/seller-stats', protect, sellerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id, paymentStatus: 'paid' });

    let totalRevenue = 0;
    let totalOrders = orders.length;
    const dailyRevenue = {};

    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller?.toString() === req.user._id.toString()) {
          totalRevenue += item.price * item.quantity;
          const day = order.createdAt.toISOString().split('T')[0];
          dailyRevenue[day] = (dailyRevenue[day] || 0) + item.price * item.quantity;
        }
      });
    });

    const chartData = Object.entries(dailyRevenue).map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-30);

    const Product = require('../models/Product');
    const products = await Product.find({ seller: req.user._id });
    const lowStock = products.filter(p => p.stock < 10);
    const totalProducts = products.length;
    const totalSold = products.reduce((acc, p) => acc + p.totalSold, 0);

    res.json({ totalRevenue, totalOrders, chartData, lowStock, totalProducts, totalSold });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (seller)
router.put('/:id/status', protect, sellerOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
