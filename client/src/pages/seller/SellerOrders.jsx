import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, CheckCircle, Clock, Truck, XCircle, Package, ChevronDown } from 'lucide-react';
import api from '../../utils/api';
import getImageUrl from '../../utils/imageUrl';
import toast from 'react-hot-toast';

const statusCfg = {
  pending:    { label:'Pending',    icon:Clock,         badge:'badge-yellow' },
  processing: { label:'Processing', icon:Package,       badge:'badge-blue' },
  shipped:    { label:'Shipped',    icon:Truck,         badge:'badge-blue' },
  delivered:  { label:'Delivered',  icon:CheckCircle,   badge:'badge-green' },
  cancelled:  { label:'Cancelled',  icon:XCircle,       badge:'badge-red' },
};

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    api.get('/orders/seller-orders')
      .then(({data}) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setOrders(orders.map(o => o._id===orderId ? {...o, status} : o));
      toast.success(`Order marked as ${status}`);
    } catch { toast.error('Failed to update'); }
    setUpdating(null);
  };

  const counts = { all: orders.length, processing: 0, shipped: 0, delivered: 0, pending: 0 };
  orders.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });
  const filtered = filter==='all' ? orders : orders.filter(o => o.status===filter);
  const nextStatus = { pending:'processing', processing:'shipped', shipped:'delivered' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-900 font-display">Orders Received</h1>
        <p className="text-gray-500 text-sm mt-1">{orders.length} total orders from buyers</p>
      </div>

      {/* Filter pills */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {['all','processing','shipped','delivered'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`p-3 rounded-xl border-2 text-left transition-all ${filter===s?'border-green-600 bg-green-50':'border-green-100 bg-white hover:border-green-300'}`}>
            <p className={`text-xl font-bold ${filter===s?'text-green-700':'text-gray-700'}`}>{counts[s]||0}</p>
            <p className={`text-xs font-semibold capitalize mt-0.5 ${filter===s?'text-green-600':'text-gray-400'}`}>{s==='all'?'Total':s}</p>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse"/>)}</div>
      ) : filtered.length===0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-green-100">
          <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4"/>
          <h3 className="text-xl font-bold text-gray-400 mb-2">No orders {filter!=='all'?`with status "${filter}"`:'yet'}</h3>
          <p className="text-gray-300 text-sm">Orders from buyers will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order, i) => {
            const cfg = statusCfg[order.status] || statusCfg.pending;
            const StatusIcon = cfg.icon;
            const next = nextStatus[order.status];
            return (
              <motion.div key={order._id} initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 bg-gray-50/60 border-b border-gray-100">
                  <div className="flex items-center gap-5">
                    <div>
                      <p className="text-xs text-gray-400">Order ID</p>
                      <p className="font-bold text-green-900 font-mono text-sm">#{order._id.slice(-8).toUpperCase()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-xs">
                        {order.buyerName?.[0]?.toUpperCase()||'B'}
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Buyer</p>
                        <p className="font-bold text-gray-800 text-sm">{order.buyerName||'Unknown'}</p>
                      </div>
                    </div>
                    <div className="hidden md:block">
                      <p className="text-xs text-gray-400">Date</p>
                      <p className="font-semibold text-gray-700 text-sm">{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
                      order.status==='delivered'?'bg-green-100 text-green-700':
                      order.status==='shipped'?'bg-blue-100 text-blue-700':
                      order.status==='cancelled'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700'}`}>
                      <StatusIcon className="w-3.5 h-3.5"/>{cfg.label}
                    </div>
                    <p className="font-bold text-green-700 text-lg">₹{order.totalAmount}</p>
                  </div>
                </div>

                {/* Items */}
                <div className="px-6 py-4">
                  <div className="space-y-3">
                    {order.items?.map((item, j) => (
                      <div key={j} className="flex items-center gap-3 p-3 bg-green-50/50 rounded-xl">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-green-50 shrink-0">
                          <img src={getImageUrl(item.productImage)} alt={item.productName}
                            className="w-full h-full object-cover" onError={e=>e.target.src=getImageUrl(null)}/>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800 text-sm">{item.productName}</p>
                          <p className="text-xs text-gray-400">Qty: {item.quantity} {item.unit} × ₹{item.price}</p>
                        </div>
                        <p className="font-bold text-green-700 text-sm">₹{(item.price*item.quantity).toFixed(0)}</p>
                      </div>
                    ))}
                  </div>
                  {order.buyerEmail && <p className="text-xs text-gray-400 mt-3">📧 {order.buyerEmail}</p>}
                </div>

                {/* Status update */}
                {next && (
                  <div className="px-6 py-3 bg-gray-50/50 border-t border-gray-100 flex gap-3">
                    <button onClick={() => updateStatus(order._id, next)}
                      disabled={updating===order._id}
                      className="bg-green-700 text-white text-sm px-5 py-2 rounded-xl font-bold hover:bg-green-800 transition-colors capitalize disabled:opacity-50 flex items-center gap-2">
                      {updating===order._id && <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"/>}
                      Mark as {next}
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
