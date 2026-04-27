import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, MapPin, CheckCircle, ArrowLeft, Loader, Zap } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import getImageUrl from '../../utils/imageUrl';
import toast from 'react-hot-toast';




export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: '',
    pincode: '',
  });

  const items = cart.items || [];
  const tax = Math.round(cartTotal * 0.05);
  const delivery = cartTotal > 500 ? 0 : 50;
  const grandTotal = cartTotal + tax + delivery;

  const saveOrder = async (paymentId, razorpayOrderId) => {
    const orderItems = items.map(item => ({
      product: item.product._id,
      productName: item.product.name,
      productImage: item.product.image,
      seller: item.product.seller,
      sellerName: item.product.sellerName,
      quantity: item.quantity,
      price: item.product.price,
      unit: item.product.unit,
    }));

    await api.post('/orders', {
      items: orderItems,
      totalAmount: grandTotal,
      shippingAddress: address,
      paymentId,
      razorpayOrderId,
    });

    await clearCart();
    toast.success('🎉 Order placed successfully!');
    navigate('/buyer/orders');
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!address.address || !address.city || !address.pincode) {
      return toast.error('Please fill all address fields');
    }
    setLoading(true);

    try {
      // Step 1: Create order on backend
      const { data: orderData } = await api.post('/payment/create-order', { amount: grandTotal });

      // Step 2: If demo mode (no Razorpay keys), skip directly to order saving
      if (orderData.demo) {
        toast('Demo mode: simulating payment...', { icon: '💳', duration: 1500 });
        await new Promise(r => setTimeout(r, 1500));
        await saveOrder('demo_pay_' + Date.now(), orderData.orderId);
        return;
      }

      // Step 3: Real Razorpay flow
      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'FarMart',
        description: 'Fresh Farm Products',
        order_id: orderData.orderId,
        handler: async (response) => {
          try {
            const { data: verifyData } = await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyData.verified) {
              await saveOrder(response.razorpay_payment_id, response.razorpay_order_id);
            } else {
              toast.error('Payment verification failed. Contact support.');
            }
          } catch (err) {
            toast.error('Error saving order: ' + (err.response?.data?.message || err.message));
          }
        },
        prefill: { name: address.name, contact: address.phone, email: user?.email },
        theme: { color: '#2d6a4f' },
        modal: {
          ondismiss: () => {
            setLoading(false);
            toast('Payment cancelled', { icon: '⚠️' });
          },
        },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', () => {
          setLoading(false);
          toast.error('Payment failed. Please try again.');
        });
        rzp.open();
      } else {
        // Razorpay SDK not loaded (no internet / blocked) — fallback to demo
        toast('Razorpay unavailable. Using demo payment...', { icon: '⚠️', duration: 2000 });
        await new Promise(r => setTimeout(r, 2000));
        await saveOrder('demo_pay_' + Date.now(), orderData.orderId);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/buyer/cart');
    return null;
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-green-700 hover:text-white font-semibold text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Cart
      </button>

      <div>
        <h1 className="text-2xl font-bold text-white font-display">Checkout</h1>
        <p className="text-gray-500 text-sm mt-1">Complete your order</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Address Form */}
        <div className="lg:col-span-3">
          <form onSubmit={handlePayment} className="space-y-5">
            <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <MapPin className="w-5 h-5 text-green-700" />
                <h2 className="font-bold text-white">Delivery Address</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1.5">Full Name</label>
                  <input type="text" value={address.name}
                    onChange={e => setAddress({...address, name: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1.5">Phone</label>
                  <input type="tel" value={address.phone}
                    onChange={e => setAddress({...address, phone: e.target.value})}
                    className="input-field" required />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-500 mb-1.5">Street Address</label>
                  <input type="text" value={address.address}
                    onChange={e => setAddress({...address, address: e.target.value})}
                    placeholder="Flat, House no., Building, Street, Area"
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1.5">City</label>
                  <input type="text" value={address.city}
                    onChange={e => setAddress({...address, city: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-500 mb-1.5">PIN Code</label>
                  <input type="text" value={address.pincode}
                    onChange={e => setAddress({...address, pincode: e.target.value})}
                    className="input-field" required />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="w-5 h-5 text-green-700" />
                <h2 className="font-bold text-white">Payment Method</h2>
              </div>

              {/* Demo mode banner */}
              <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl mb-4">
                <Zap className="w-5 h-5 text-yellow-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-yellow-300 text-sm">Demo Payment Mode</p>
                  <p className="text-yellow-400 text-xs mt-0.5">
                    Razorpay keys not configured — clicking "Place Order" will simulate a successful payment instantly. To use real payments, add your Razorpay keys to <code className="bg-amber-100 px-1 rounded">server/.env</code>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border-2 border-green-600">
                <div className="w-5 h-5 bg-green-700 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-white text-sm">Razorpay (UPI / Cards / Net Banking)</p>
                  <p className="text-xs text-gray-500">All major payment methods supported</p>
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                100% secure payment
              </p>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-green-700 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-800 transition-all flex items-center justify-center gap-3 shadow-lg disabled:opacity-60">
              {loading
                ? <><Loader className="w-5 h-5 animate-spin" /> Processing...</>
                : <><CreditCard className="w-5 h-5" /> Place Order — ₹{grandTotal.toFixed(0)}</>
              }
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm sticky top-6">
            <h2 className="font-bold text-white text-lg mb-5">Order Summary</h2>
            <div className="space-y-3 mb-5">
              {items.map((item, i) => {
                if (!item.product) return null;
                const p = item.product;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-green-50 shrink-0">
                      <img
                        src={getImageUrl(p.image)}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        onError={e => e.target.src=getImageUrl(null)}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-500 text-sm truncate">{p.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{p.price}</p>
                    </div>
                    <p className="font-bold text-green-700 text-sm">₹{(p.price * item.quantity).toFixed(0)}</p>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-green-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span><span>₹{cartTotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>GST (5%)</span><span>₹{tax}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span className={delivery === 0 ? 'text-green-700 font-semibold' : ''}>
                  {delivery === 0 ? 'FREE' : `₹${delivery}`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-white text-base pt-2 border-t border-green-100">
                <span>Grand Total</span><span>₹{grandTotal.toFixed(0)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
