import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, Heart, Star, Leaf, SlidersHorizontal } from 'lucide-react';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import getImageUrl from '../../utils/imageUrl';

const cats = ['all','vegetables','fruits','grains','dairy','herbs','spices','other'];
const catEmoji = { vegetables:'🥦',fruits:'🍎',grains:'🌾',dairy:'🥛',herbs:'🌿',spices:'🌶️',other:'📦',all:'🌱' };

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => { fetchProducts(); }, [search, category, sort]);
  useEffect(() => { fetchWishlist(); }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (search) p.append('search', search);
      if (category !== 'all') p.append('category', category);
      if (sort) p.append('sort', sort);
      const { data } = await api.get(`/products?${p}`);
      setProducts(data);
    } catch {}
    setLoading(false);
  };

  const fetchWishlist = async () => {
    try { const { data } = await api.get('/wishlist'); setWishlist(data.map(p => p._id)); } catch {}
  };

  const handleCart = async (id, e) => {
    e.preventDefault(); e.stopPropagation();
    try { await addToCart(id, 1); toast.success('Added to cart!'); }
    catch (err) { toast.error(err.response?.data?.message || 'Could not add'); }
  };

  const toggleWish = async (id, e) => {
    e.preventDefault(); e.stopPropagation();
    try {
      await api.post(`/wishlist/toggle/${id}`);
      if (wishlist.includes(id)) { setWishlist(wishlist.filter(x => x !== id)); toast('Removed from wishlist', { icon:'💔' }); }
      else { setWishlist([...wishlist, id]); toast.success('Added to wishlist!'); }
    } catch {}
  };

  const Skeleton = () => (
    <div className="bg-white border border-green-100 rounded-xl overflow-hidden animate-pulse">
      <div className="h-48 bg-green-50/50" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-green-50/50 rounded w-3/4" />
        <div className="h-3 bg-green-50/50 rounded w-1/2" />
        <div className="h-8 bg-green-50/50 rounded" />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Browse Marketplace</h1>
        <p className="text-gray-500 text-sm mt-1">Fresh produce from verified farmers across India</p>
      </div>

      {/* Search + Sort */}
      <div className="bg-white border border-green-100 rounded-xl p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search vegetables, fruits, grains..." className="input-field pl-10 py-2.5" />
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} className="input-field py-2.5 md:w-48">
          <option value="">Sort By</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {cats.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all border ${
              category === cat ? 'bg-green-700 text-white border-green-600' : 'bg-white text-gray-500 border-green-100 hover:border-green-600 hover:text-green-700'
            }`}>
            <span>{catEmoji[cat]}</span>
            <span className="capitalize">{cat === 'all' ? 'All Products' : cat}</span>
          </button>
        ))}
      </div>

      {!loading && <p className="text-sm text-gray-500">Showing <span className="text-green-700 font-bold">{products.length}</span> products</p>}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🌱</div>
          <h3 className="text-lg font-bold text-gray-500 mb-2">No products found</h3>
          <p className="text-gray-500 text-sm">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product, i) => (
            <motion.div key={product._id} initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.04 }}>
              <Link to={`/buyer/shop/${product._id}`} className="block card group">
                <div className="relative h-44 bg-green-800 overflow-hidden">
                  <img src={getImageUrl(product.image)} alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={e => e.target.src=getImageUrl(null)} />
                  <div className="absolute inset-0 bg-gradient-to-t from-farm-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {product.isOrganic && (
                    <span className="absolute top-2 left-2 bg-green-700 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Leaf className="w-3 h-3" /> Organic
                    </span>
                  )}
                  {product.stock < 10 && product.stock > 0 && (
                    <span className="absolute top-2 right-9 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">Low Stock</span>
                  )}
                  <button onClick={e => toggleWish(product._id, e)}
                    className="absolute top-2 right-2 w-7 h-7 bg-green-900/80 rounded-full flex items-center justify-center hover:scale-110 transition-transform">
                    <Heart className={`w-3.5 h-3.5 ${wishlist.includes(product._id) ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
                  </button>
                </div>
                <div className="p-4">
                  <p className="text-xs text-green-700 font-bold capitalize mb-1">{product.farmName || product.sellerName}</p>
                  <h3 className="font-bold text-white text-sm leading-tight mb-1 truncate">{product.name}</h3>
                  {product.numReviews > 0 && (
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-gray-500">{product.rating.toFixed(1)} ({product.numReviews})</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-3">
                    <div>
                      <span className="text-lg font-bold text-green-700">₹{product.price}</span>
                      <span className="text-xs text-gray-500">/{product.unit}</span>
                    </div>
                    <button onClick={e => handleCart(product._id, e)}
                      className="bg-green-700 text-white p-2 rounded-lg hover:bg-green-600 transition-colors shadow-sm">
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{product.stock} {product.unit} in stock</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
