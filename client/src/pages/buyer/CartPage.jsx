import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import getImageUrl from '../../utils/imageUrl';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();
  const items = cart.items || [];

  const handleRemove = async (id) => { await removeFromCart(id); toast('Removed from cart', { icon:'🗑️' }); };

  if (items.length === 0) return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-24 h-24 bg-white border border-green-100 rounded-full flex items-center justify-center mb-6">
        <ShoppingCart className="w-12 h-12 text-farm-border" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2 font-display">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Add fresh produce from our marketplace</p>
      <Link to="/buyer/shop" className="btn-primary"><ShoppingBag className="w-4 h-4" /> Browse Products</Link>
    </div>
  );

  const tax = Math.round(cartTotal * 0.05);
  const delivery = cartTotal > 500 ? 0 : 50;
  const grand = cartTotal + tax + delivery;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">My Cart</h1>
        <p className="text-gray-500 text-sm mt-1">{items.length} item{items.length !== 1 ? 's' : ''} in your cart</p>
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item, i) => {
            if (!item.product) return null;
            const p = item.product;
            return (
              <motion.div key={i} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }}
                className="bg-white border border-green-100 rounded-xl p-4 flex gap-4">
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-green-800 shrink-0">
                  <img src={getImageUrl(p.image)} alt={p.name} className="w-full h-full object-cover" onError={e=>e.target.src=getImageUrl(null)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-green-700 font-bold capitalize">{p.category}</p>
                      <h3 className="font-bold text-white">{p.name}</h3>
                      <p className="text-sm text-green-700 font-bold mt-1">₹{p.price}/{p.unit}</p>
                    </div>
                    <button onClick={() => handleRemove(p._id)} className="p-2 hover:bg-red-900/20 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center bg-green-900 border border-green-100 rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(p._id, item.quantity-1)} className="px-3 py-2 hover:bg-green-800 transition-colors">
                        <Minus className="w-3.5 h-3.5 text-green-700" />
                      </button>
                      <span className="px-4 py-2 font-bold text-white text-sm border-x border-green-100">{item.quantity}</span>
                      <button onClick={() => updateQuantity(p._id, item.quantity+1)} className="px-3 py-2 hover:bg-green-800 transition-colors">
                        <Plus className="w-3.5 h-3.5 text-green-700" />
                      </button>
                    </div>
                    <p className="font-bold text-green-700">₹{(p.price*item.quantity).toFixed(0)}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
        <div className="bg-white border border-green-100 rounded-xl p-6 h-fit sticky top-6">
          <h2 className="font-bold text-white text-lg mb-5">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-500"><span>Subtotal</span><span className="font-bold text-white">₹{cartTotal.toFixed(0)}</span></div>
            <div className="flex justify-between text-gray-500"><span>GST (5%)</span><span className="font-bold text-white">₹{tax}</span></div>
            <div className="flex justify-between text-gray-500">
              <span>Delivery</span>
              <span className={`font-bold ${delivery===0 ? 'text-green-700' : 'text-white'}`}>{delivery===0 ? 'FREE' : `₹${delivery}`}</span>
            </div>
            {delivery > 0 && <p className="text-xs text-green-700 bg-green-100 border border-green-200 px-3 py-2 rounded-lg">Add ₹{500-cartTotal} more for free delivery</p>}
            <div className="border-t border-green-100 pt-3 flex justify-between font-bold text-white text-base">
              <span>Total</span><span className="text-green-700">₹{grand.toFixed(0)}</span>
            </div>
          </div>
          <button onClick={() => navigate('/buyer/checkout')} className="w-full btn-primary justify-center mt-5 py-3.5">
            Checkout <ArrowRight className="w-4 h-4" />
          </button>
          <Link to="/buyer/shop" className="block text-center text-sm text-gray-500 hover:text-green-700 mt-4 font-semibold">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
