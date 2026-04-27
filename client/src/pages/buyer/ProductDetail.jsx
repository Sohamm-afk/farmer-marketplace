import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Heart, Star, ArrowLeft, Leaf, Truck, Shield, Plus, Minus, Send } from 'lucide-react';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import getImageUrl from '../../utils/imageUrl';




export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
        const wishRes = await api.get('/wishlist');
        setInWishlist(wishRes.data.some(p => p._id === id));
      } catch { navigate('/buyer/shop'); }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    try {
      await addToCart(product._id, qty);
      toast.success(`${qty}x ${product.name} added to cart!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add');
    }
  };

  const handleWishlist = async () => {
    try {
      await api.post(`/wishlist/toggle/${id}`);
      setInWishlist(!inWishlist);
      toast(inWishlist ? 'Removed from wishlist' : 'Added to wishlist!', { icon: inWishlist ? '💔' : '❤️' });
    } catch {}
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/reviews/${id}`, review);
      toast.success('Review submitted!');
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setReviewing(false);
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    }
  };

  if (loading) return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 bg-gray-200 rounded w-1/4" />
      <div className="grid md:grid-cols-2 gap-8">
        <div className="h-80 bg-gray-200 rounded-2xl" />
        <div className="space-y-4">
          {[1,2,3,4].map(i => <div key={i} className="h-8 bg-gray-200 rounded" />)}
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-green-700 hover:text-white font-semibold text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Image */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl border border-green-100 overflow-hidden shadow-sm">
          <div className="h-80 bg-green-50 relative">
            <img
              src={getImageUrl(product.image)}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => e.target.src=getImageUrl(null)}
            />
            {product.isOrganic && (
              <span className="absolute top-4 left-4 bg-green-600 text-white text-sm font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <Leaf className="w-4 h-4" /> Organic
              </span>
            )}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
          <div>
            <p className="text-green-700 text-sm font-semibold capitalize mb-1">{product.category} • {product.farmName || product.sellerName}</p>
            <h1 className="text-3xl font-bold text-white font-display">{product.name}</h1>
            {product.numReviews > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-500'}`} />
                  ))}
                </div>
                <span className="text-sm text-gray-500">{product.rating.toFixed(1)} ({product.numReviews} reviews)</span>
              </div>
            )}
          </div>

          <div className="bg-green-50 rounded-2xl p-5">
            <span className="text-4xl font-bold text-green-700">₹{product.price}</span>
            <span className="text-gray-500 text-sm ml-2">per {product.unit}</span>
            <p className="text-sm text-gray-500 mt-2">{product.stock} {product.unit} available in stock</p>
          </div>

          <p className="text-gray-500 leading-relaxed">{product.description}</p>

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <div className="flex items-center border border-green-100 rounded-xl overflow-hidden">
              <button onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-4 py-3 hover:bg-green-50 transition-colors">
                <Minus className="w-4 h-4 text-green-700" />
              </button>
              <span className="px-6 py-3 font-bold text-white border-x border-green-100">{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))}
                className="px-4 py-3 hover:bg-green-50 transition-colors">
                <Plus className="w-4 h-4 text-green-700" />
              </button>
            </div>
            <p className="text-gray-500 text-sm">Total: <span className="text-green-700 font-bold">₹{(product.price * qty).toFixed(0)}</span></p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={handleAddToCart}
              className="flex-1 btn-primary justify-center py-3.5">
              <ShoppingCart className="w-5 h-5" /> Add to Cart
            </button>
            <button onClick={handleWishlist}
              className={`p-3.5 rounded-full border-2 transition-all ${inWishlist ? 'border-red-400 bg-red-50' : 'border-green-100 hover:border-red-300'}`}>
              <Heart className={`w-5 h-5 ${inWishlist ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: Leaf, text: 'Farm Fresh' },
              { icon: Truck, text: 'Fast Delivery' },
              { icon: Shield, text: 'Quality Assured' },
            ].map((badge, i) => (
              <div key={i} className="flex flex-col items-center gap-2 p-3 bg-green-50 rounded-xl text-center">
                <badge.icon className="w-5 h-5 text-green-700" />
                <span className="text-xs text-gray-500 font-medium">{badge.text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Reviews */}
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-bold text-white text-lg">Customer Reviews ({product.numReviews})</h2>
          <button onClick={() => setReviewing(!reviewing)}
            className="btn-outline text-sm py-2 px-4">
            Write Review
          </button>
        </div>

        {reviewing && (
          <form onSubmit={handleReview} className="bg-green-50 rounded-xl p-5 mb-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-500 mb-2">Your Rating</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(r => (
                  <button key={r} type="button" onClick={() => setReview({...review, rating: r})}>
                    <Star className={`w-6 h-6 ${r <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-500'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-500 mb-2">Your Comment</label>
              <textarea value={review.comment} onChange={e => setReview({...review, comment: e.target.value})}
                className="input-field resize-none" rows={3} placeholder="Share your experience..." />
            </div>
            <button type="submit" className="btn-primary text-sm py-2.5">
              <Send className="w-4 h-4" /> Submit Review
            </button>
          </form>
        )}

        {product.reviews?.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {product.reviews.map((rev, i) => (
              <div key={i} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {rev.userName?.[0]?.toUpperCase()}
                    </div>
                    <span className="font-semibold text-gray-500 text-sm">{rev.userName}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className={`w-3.5 h-3.5 ${j < rev.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-500'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-500 text-sm">{rev.comment}</p>
                <p className="text-gray-500 text-xs mt-1">{new Date(rev.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
