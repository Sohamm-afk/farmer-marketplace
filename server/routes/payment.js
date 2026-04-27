const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { protect } = require('../middleware/auth');

const isRazorpayConfigured = () => {
  const key = process.env.RAZORPAY_KEY_ID || '';
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  return key && !key.includes('YOUR_KEY') && key.startsWith('rzp_') && secret && !secret.includes('YOUR_KEY');
};

// Create Razorpay order (or demo order if keys not configured)
router.post('/create-order', protect, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!isRazorpayConfigured()) {
      // Return a demo order so frontend can simulate payment without Razorpay
      return res.json({
        orderId: 'order_demo_' + Date.now(),
        amount: Math.round(amount * 100),
        currency: 'INR',
        key: null,
        demo: true,
      });
    }

    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `order_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
      demo: false,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify payment signature (skip for demo orders)
router.post('/verify', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Demo order — skip signature verification
    if (razorpay_order_id.startsWith('order_demo_')) {
      return res.json({ verified: true, paymentId: razorpay_payment_id });
    }

    if (!isRazorpayConfigured()) {
      return res.json({ verified: true, paymentId: razorpay_payment_id });
    }

    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest('hex');

    if (expectedSign === razorpay_signature) {
      res.json({ verified: true, paymentId: razorpay_payment_id });
    } else {
      res.status(400).json({ verified: false, message: 'Payment verification failed' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
