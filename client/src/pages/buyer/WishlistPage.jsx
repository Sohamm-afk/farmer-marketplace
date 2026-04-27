import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import getImageUrl from '../../utils/imageUrl';
import toast from 'react-hot-toast';




export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => { fetchWishlist(); }, []);

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data);
    } catch {}
    setLoading(false);
  };

  const removeFromWishlist = async (productId) => {
    try {
      await api.post(`/wishlist/toggle/${productId}`);
      setWishlist(wishlist.filter(p => p._id !== productId));
      toast('Removed from wishlist', { icon: '💔' });
    } catch {}
  };

  const handleAddToCart = async (productId) => {
    try {
      await addToCart(productId, 1);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[1,2,3,4].map(i => <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse" />)}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">My Wishlist</h1>
        <p className="text-gray-500 text-sm mt-1">{wishlist.length} saved item{wishlist.length !== 1 ? 's' : ''}</p>
      </div>

      {wishlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6">
            <Heart className="w-12 h-12 text-red-200" />
          </div>
          <h2 className="text-2xl font-bold text-gray-500 mb-2 font-display">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-8">Save products you love for later</p>
          <Link to="/buyer/shop" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlist.map((product, i) => (
            <motion.div key={product._id}
              initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden group">
              <Link to={`/buyer/shop/${product._id}`} className="block">
                <div className="relative h-44 bg-green-50 overflow-hidden">
                  <img
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => e.target.src=getImageUrl(null)}
                  />
                </div>
              </Link>
              <div className="p-4">
                <p className="text-xs text-green-700 font-semibold capitalize mb-1">{product.category}</p>
                <h3 className="font-bold text-white text-sm truncate">{product.name}</h3>
                <p className="text-lg font-bold text-green-700 mt-1">₹{product.price}<span className="text-xs text-gray-500 font-normal">/{product.unit}</span></p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => handleAddToCart(product._id)}
                    className="flex-1 bg-green-700 text-white text-xs py-2 rounded-xl hover:bg-green-800 transition-colors flex items-center justify-center gap-1 font-semibold">
                    <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                  </button>
                  <button onClick={() => removeFromWishlist(product._id)}
                    className="p-2 border border-red-200 text-red-400 rounded-xl hover:bg-red-50 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
