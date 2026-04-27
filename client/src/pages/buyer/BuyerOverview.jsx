import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, IndianRupee, Heart, Award, ArrowRight, Plus, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../utils/api';
import getImageUrl from '../../utils/imageUrl';
import toast from 'react-hot-toast';

const statusBadge = (s) => ({ delivered:'badge-green', shipped:'badge-blue', processing:'badge-yellow', pending:'badge-yellow', cancelled:'badge-red' }[s] || 'badge-yellow');

export default function BuyerOverview() {
  const { user, updateUser } = useAuth();
  const { addToCart } = useCart();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [o, p, prof] = await Promise.all([api.get('/orders/my-orders'), api.get('/products'), api.get('/auth/profile')]);
        setOrders(o.data.slice(0, 4)); setProducts(p.data.slice(0, 4)); updateUser(prof.data);
      } catch {} setLoading(false);
    };
    fetchData();
  }, []);

  const handleAdd = async (id) => {
    try { await addToCart(id, 1); toast.success('Added to cart!'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const stats = [
    { label:'Total Orders', value:orders.length, icon:ShoppingBag, color:'bg-orange-50 text-orange-600', sub:`${orders.filter(o=>o.status==='delivered').length} delivered` },
    { label:'Total Spent', value:`₹${(user?.totalSpent||0).toLocaleString()}`, icon:IndianRupee, color:'bg-green-50 text-green-600', sub:'Lifetime value' },
    { label:'Wishlist Items', value:user?.wishlist?.length||0, icon:Heart, color:'bg-pink-50 text-pink-600', sub:'Saved products' },
    { label:'Loyalty Tier', value:user?.loyaltyTier||'Bronze', icon:Award, color:'bg-yellow-50 text-yellow-600', sub:`${user?.loyaltyPoints||0} points` },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-900 font-display">Welcome back, <span className="text-green-600">{user?.name?.split(' ')[0]}!</span> 🛒</h1>
          <p className="text-gray-400 text-sm mt-1">{new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
        </div>
        <Link to="/buyer/shop" className="btn-primary text-sm py-2.5">Shop Now <ArrowRight className="w-4 h-4"/></Link>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s,i) => (
          <motion.div key={i} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }} className="stat-card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${s.color.split(' ')[0]}`}>
              <s.icon className={`w-5 h-5 ${s.color.split(' ')[1]}`}/>
            </div>
            <p className="text-2xl font-bold text-green-900 font-display">{s.value}</p>
            <p className="text-gray-500 text-sm mt-1">{s.label}</p>
            <p className="text-green-600 text-xs mt-2 flex items-center gap-1"><TrendingUp className="w-3 h-3"/>{s.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-50">
            <h2 className="font-bold text-green-900 text-lg">Recent Orders</h2>
            <Link to="/buyer/orders" className="text-green-600 text-sm font-semibold hover:text-green-800 flex items-center gap-1">View all <ArrowRight className="w-3.5 h-3.5"/></Link>
          </div>
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse"/>)}</div>
          : orders.length === 0 ? (
            <div className="p-12 text-center"><ShoppingBag className="w-12 h-12 text-gray-200 mx-auto mb-3"/><p className="text-gray-400 font-medium">No orders yet</p><Link to="/buyer/shop" className="text-green-600 text-sm mt-2 inline-block hover:underline">Start shopping →</Link></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="bg-gray-50">
                  {['Order ID','Product','Amount','Date','Status'].map(h => <th key={h} className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map(order => (
                    <tr key={order._id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 text-xs font-mono text-gray-500">#{order._id.slice(-4).toUpperCase()}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium truncate max-w-32">{order.items?.[0]?.productName||'Mixed'}{order.items?.length>1 && <span className="text-gray-400 text-xs"> +{order.items.length-1}</span>}</td>
                      <td className="px-6 py-4 text-sm font-bold text-green-700">₹{order.totalAmount}</td>
                      <td className="px-6 py-4 text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</td>
                      <td className="px-6 py-4"><span className={`${statusBadge(order.status)} capitalize`}>{order.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-green-100 shadow-sm">
          <div className="p-5 border-b border-gray-50"><h2 className="font-bold text-green-900">Quick Reorder</h2></div>
          <div className="p-4 space-y-3">
            {loading ? [1,2,3,4].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse"/>)
            : products.map(p => (
              <div key={p._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-green-50 transition-colors">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-green-50 shrink-0">
                  <img src={getImageUrl(p.image)} alt={p.name} className="w-full h-full object-cover" onError={e=>e.target.src=getImageUrl(null)}/>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                  <p className="text-xs text-green-600">₹{p.price}/{p.unit}</p>
                </div>
                <button onClick={() => handleAdd(p._id)} className="bg-green-700 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-green-800 transition-colors font-semibold shrink-0 flex items-center gap-1">
                  <Plus className="w-3 h-3"/>Cart
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
