import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { IndianRupee, Package, ShoppingBag, AlertTriangle, ArrowRight, TrendingUp, Plus, Users, Scan, ChevronRight } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function SellerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          api.get('/orders/seller-stats'),
          api.get('/orders/seller-orders'),
        ]);
        setStats(statsRes.data);
        setOrders(ordersRes.data.slice(0, 5));
      } catch {}
      setLoading(false);
    };
    fetchData();
  }, []);

  const statCards = stats ? [
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: IndianRupee, color: 'bg-green-50 text-green-700', trend: '+12% this month' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-blue-50 text-blue-700', trend: `${orders.length} recent` },
    { label: 'Products Listed', value: stats.totalProducts, icon: Package, color: 'bg-purple-50 text-purple-700', trend: `${stats.lowStock?.length || 0} low stock` },
    { label: 'Units Sold', value: stats.totalSold, icon: TrendingUp, color: 'bg-orange-50 text-orange-700', trend: 'Total lifetime' },
  ] : [];

  const statusBadge = (status) => {
    const map = { delivered: 'badge-green', shipped: 'badge-blue', processing: 'badge-yellow', pending: 'badge-yellow', cancelled: 'badge-red' };
    return map[status] || 'badge-yellow';
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-display">
            Welcome, <span className="text-green-700">{user?.name?.split(' ')[0]}!</span> 🌾
          </h1>
          <p className="text-gray-500 text-sm mt-1">{user?.farmName ? `${user.farmName} • ` : ''}{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <Link to="/seller/products/add" className="btn-primary text-sm py-2.5">
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </motion.div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="stat-card">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.color.split(' ')[0]}`}>
                <card.icon className={`w-5 h-5 ${card.color.split(' ')[1]}`} />
              </div>
              <p className="text-2xl font-bold text-white font-display">{card.value}</p>
              <p className="text-gray-500 text-sm mt-1">{card.label}</p>
              <p className="text-green-700 text-xs mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />{card.trend}
              </p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Crop Scanner Quick Access */}
      <div className="bg-gradient-to-r from-green-700 to-green-600 rounded-2xl p-5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Scan className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm">🌿 AI Crop Disease Scanner</p>
            <p className="text-green-100 text-xs mt-0.5">Upload a leaf photo — Gemini AI detects diseases and suggests treatment</p>
          </div>
        </div>
        <Link to="/seller/crop-scan" className="bg-white text-green-800 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-green-50 transition-all flex items-center gap-2 shrink-0 ml-4">
          Scan Now <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-green-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-white text-lg">Revenue Overview</h2>
            <Link to="/seller/revenue" className="text-green-700 text-sm font-semibold hover:text-green-600 flex items-center gap-1">
              Full Report <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
          ) : stats?.chartData?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats.chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2d6a4f" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2d6a4f" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false}
                  tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false}
                  tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']}
                  contentStyle={{ borderRadius:"8px", border:"1px solid #2A4A2A", background:"#f0fff4", color:"#E5E7EB", fontSize:"12px" }} />
                <Area type="monotone" dataKey="revenue" stroke="#2d6a4f" strokeWidth={2.5}
                  fill="url(#revGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
              No orders yet — revenue chart will appear after your first sale.
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-2xl border border-green-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="font-bold text-white">Stock Alerts</h2>
            <AlertTriangle className="w-5 h-5 text-orange-500" />
          </div>
          <div className="p-4 space-y-3">
            {loading ? (
              [1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)
            ) : stats?.lowStock?.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">✅</div>
                <p className="text-gray-500 text-sm font-medium">All stock levels are healthy!</p>
              </div>
            ) : (
              stats?.lowStock?.map(product => (
                <div key={product._id} className={`p-3 rounded-xl border ${product.stock === 0 ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'}`}>
                  <div className="flex items-start justify-between">
                    <p className="font-semibold text-white text-sm">{product.name}</p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${product.stock === 0 ? 'bg-red-200 text-red-700' : 'bg-orange-200 text-orange-700'}`}>
                      {product.stock === 0 ? 'Out' : `${product.stock} left`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-gray-500">₹{product.price}/{product.unit}</p>
                    <Link to={`/seller/products/edit/${product._id}`}
                      className="text-xs text-green-700 font-bold hover:underline">Update →</Link>
                  </div>
                </div>
              ))
            )}
            {!loading && (
              <Link to="/seller/inventory" className="block text-center text-green-700 text-sm font-semibold hover:text-green-600 py-2">
                View All Inventory →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="font-bold text-white text-lg">Recent Orders</h2>
          <Link to="/seller/orders" className="text-green-700 text-sm font-semibold hover:text-green-600 flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No orders received yet</p>
            <p className="text-gray-500 text-sm mt-1">Add products to start receiving orders</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Order ID</th>
                  <th className="text-left px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Buyer</th>
                  <th className="text-left px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Items</th>
                  <th className="text-left px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map(order => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-xs font-mono text-gray-500">#{order._id.slice(-6).toUpperCase()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-xs">
                          {order.buyerName?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{order.buyerName}</p>
                          <p className="text-xs text-gray-500">{order.buyerEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{order.items?.length} item(s)</td>
                    <td className="px-6 py-4 text-sm font-bold text-green-700">₹{order.totalAmount}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
                    <td className="px-6 py-4">
                      <span className={`${statusBadge(order.status)} capitalize`}>{order.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
