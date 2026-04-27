import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Package, AlertTriangle, Search, Scan } from 'lucide-react';
import api from '../../utils/api';
import getImageUrl from '../../utils/imageUrl';
import toast from 'react-hot-toast';

const catEmoji = { vegetables:'🥦', fruits:'🍎', grains:'🌾', dairy:'🥛', herbs:'🌿', spices:'🌶️', other:'📦' };

// Curated product images by category for visual richness
const categoryImages = {
  vegetables: [
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80',
    'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80',
    'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80',
    'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&q=80',
    'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80',
  ],
  fruits: [
    'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80',
    'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80',
    'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80',
  ],
  grains: [
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80',
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80',
  ],
  dairy: [
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80',
    'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80',
  ],
  herbs: ['https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=400&q=80'],
  spices: [
    'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400&q=80',
    'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=400&q=80',
  ],
  other: ['https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'],
};

function getCategoryFallback(category, productId = '') {
  const imgs = categoryImages[category] || categoryImages.other;
  // Deterministic pick based on product ID last char
  const idx = productId ? (productId.charCodeAt(productId.length - 1) % imgs.length) : 0;
  return imgs[idx];
}

export default function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try { const { data } = await api.get('/products/seller'); setProducts(data); }
    catch {}
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    setDeleting(id);
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter(p => p._id !== id));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); }
    setDeleting(null);
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const getStockStatus = (stock) => {
    if (stock === 0) return { label: 'Out of Stock', cls: 'badge-red' };
    if (stock < 10) return { label: 'Low Stock', cls: 'badge-yellow' };
    return { label: 'In Stock', cls: 'badge-green' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-900 font-display">My Products</h1>
          <p className="text-gray-400 text-sm mt-1">{products.length} products listed on marketplace</p>
        </div>
        <div className="flex gap-3">
          <Link to="/seller/crop-scan" className="btn-outline text-sm py-2.5 hidden md:flex">
            <Scan className="w-4 h-4" /> Scan Crop
          </Link>
          <Link to="/seller/products/add" className="btn-primary text-sm py-2.5">
            <Plus className="w-4 h-4" /> Add Product
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-green-100 p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search your products..." className="input-field pl-10 py-2.5" />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-72 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Package className="w-12 h-12 text-green-300" />
          </div>
          <h3 className="text-xl font-bold text-gray-500 mb-2">{search ? 'No products match your search' : 'No products yet'}</h3>
          {!search && <Link to="/seller/products/add" className="btn-primary mt-4 inline-flex"><Plus className="w-4 h-4"/>Add Your First Product</Link>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((product, i) => {
            const stockStatus = getStockStatus(product.stock);
            // Smart image: use uploaded image or category fallback
            const imgSrc = getImageUrl(product.image) !== getImageUrl(null)
              ? getImageUrl(product.image)
              : getCategoryFallback(product.category, product._id);

            return (
              <motion.div key={product._id} initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }}
                className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden hover:shadow-md transition-all group">
                <div className="relative h-44 bg-green-50 overflow-hidden">
                  <img src={imgSrc} alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                    onError={e => { e.target.src = getCategoryFallback(product.category, product._id); }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur rounded-xl px-2 py-1 text-base">{catEmoji[product.category] || '📦'}</span>
                  {product.isOrganic && (
                    <span className="absolute top-3 right-3 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-full">🌿 Organic</span>
                  )}
                  {product.stock < 10 && (
                    <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur rounded-full p-1.5 shadow">
                      <AlertTriangle className={`w-4 h-4 ${product.stock === 0 ? 'text-red-500' : 'text-orange-500'}`} />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xs text-green-600 font-semibold capitalize mb-0.5">{product.category}</p>
                      <h3 className="font-bold text-gray-800">{product.name}</h3>
                    </div>
                    <span className={`${stockStatus.cls} text-xs shrink-0 ml-2`}>{stockStatus.label}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 my-3 text-center">
                    <div className="bg-green-50 rounded-xl p-2">
                      <p className="text-sm font-bold text-green-700">₹{product.price}</p>
                      <p className="text-xs text-gray-400">/{product.unit}</p>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-2">
                      <p className="text-sm font-bold text-blue-700">{product.stock}</p>
                      <p className="text-xs text-gray-400">{product.unit} left</p>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-2">
                      <p className="text-sm font-bold text-purple-700">{product.totalSold || 0}</p>
                      <p className="text-xs text-gray-400">sold</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/seller/products/edit/${product._id}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-bold hover:bg-green-100 transition-colors">
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </Link>
                    <button onClick={() => handleDelete(product._id)} disabled={deleting === product._id}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 bg-red-50 text-red-500 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors disabled:opacity-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
