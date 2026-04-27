import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { IndianRupee, TrendingUp, ShoppingBag, Package } from 'lucide-react';
import api from '../../utils/api';

const COLORS = ['#2d6a4f', '#52b788', '#40916c', '#95d5b2', '#1b4332'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm">
        <p className="text-gray-500 font-medium mb-1">{label}</p>
        <p className="text-green-700 font-bold">₹{payload[0]?.value?.toLocaleString()}</p>
      </div>
    );
  }
  return null;
};

export default function SellerRevenue() {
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
        setOrders(ordersRes.data);
      } catch (err) {
        console.error('Revenue fetch error:', err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  // Build chart data — if empty, show placeholder zeros for last 7 days
  const getChartData = () => {
    if (stats?.chartData?.length > 0) return stats.chartData;
    // Show last 7 days with 0 revenue as placeholder
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return { date: d.toISOString().split('T')[0], revenue: 0 };
    });
  };

  const chartData = getChartData();
  const weeklyData = chartData.slice(-7);

  // Pie chart from orders
  const productRevMap = {};
  orders.forEach(order => {
    order.items?.forEach(item => {
      const name = item.productName || 'Other';
      productRevMap[name] = (productRevMap[name] || 0) + (item.price || 0) * (item.quantity || 1);
    });
  });
  const pieData = Object.entries(productRevMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name: name.length > 16 ? name.slice(0, 14) + '…' : name, value }));

  const statCards = stats ? [
    { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: IndianRupee, color: 'text-green-700', bg: 'bg-green-50' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingBag, color: 'text-blue-700', bg: 'bg-blue-50' },
    { label: 'Products Listed', value: stats.totalProducts || 0, icon: Package, color: 'text-purple-700', bg: 'bg-purple-50' },
    { label: 'Units Sold', value: stats.totalSold || 0, icon: TrendingUp, color: 'text-orange-700', bg: 'bg-orange-50' },
  ] : [];

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}
      </div>
      <div className="h-64 bg-gray-100 rounded-2xl" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-900 font-display">Revenue Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Track your earnings and sales performance</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="stat-card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.bg}`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <p className="text-2xl font-bold text-green-900 font-display">{card.value}</p>
            <p className="text-gray-500 text-sm mt-1">{card.label}</p>
          </motion.div>
        ))}
      </div>

      {/* No orders placeholder */}
      {orders.length === 0 && (
        <div className="bg-green-50 border border-green-100 rounded-2xl p-6 flex items-center gap-4">
          <div className="text-4xl">📊</div>
          <div>
            <p className="font-bold text-green-900">No orders yet</p>
            <p className="text-green-700 text-sm mt-1">Revenue charts will appear here once buyers start purchasing your products. Make sure your products are listed in the marketplace!</p>
          </div>
        </div>
      )}

      {/* 30-day revenue chart */}
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6">
        <h2 className="font-bold text-green-900 text-lg mb-5">Revenue Trend (Last 30 Days)</h2>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2d6a4f" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#2d6a4f" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false}
              tickFormatter={d => d.slice(5)} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false}
              tickFormatter={v => `₹${v}`} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="revenue" stroke="#2d6a4f" strokeWidth={2.5}
              fill="url(#revGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Weekly bar chart */}
        <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6">
          <h2 className="font-bold text-green-900 mb-5">Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false}
                tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false}
                tickFormatter={v => `₹${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" fill="#2d6a4f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top products pie */}
        <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6">
          <h2 className="font-bold text-green-900 mb-5">Top Selling Products</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  dataKey="value" nameKey="name">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v => [`₹${v}`, 'Revenue']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #dcfce7', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-center">
              <div>
                <div className="text-4xl mb-2">🥧</div>
                <p className="text-gray-400 text-sm">Product revenue breakdown<br />will appear after first sale</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order table */}
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-50">
          <h2 className="font-bold text-green-900">Order Revenue Breakdown</h2>
        </div>
        {orders.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingBag className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium text-sm">No orders yet — revenue details will appear here</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  {['Order ID','Buyer','Products','Revenue','Date','Status'].map(h => (
                    <th key={h} className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.slice(0, 15).map(order => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3 text-xs font-mono text-gray-500">#{order._id.slice(-6).toUpperCase()}</td>
                    <td className="px-6 py-3 text-sm font-semibold text-gray-700">{order.buyerName || 'Unknown'}</td>
                    <td className="px-6 py-3 text-sm text-gray-500 max-w-40 truncate">
                      {order.items?.map(i => i.productName).filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-6 py-3 text-sm font-bold text-green-700">₹{order.totalAmount?.toLocaleString()}</td>
                    <td className="px-6 py-3 text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`text-xs font-bold px-2 py-1 rounded-full capitalize ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'}`}>
                        {order.status}
                      </span>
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
