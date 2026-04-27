import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, Truck, XCircle, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import getImageUrl from '../../utils/imageUrl';

const cfg = {
  pending: { label:'Pending', icon:Clock, badge:'badge-yellow' },
  processing: { label:'Processing', icon:Package, badge:'badge-blue' },
  shipped: { label:'Shipped', icon:Truck, badge:'badge-blue' },
  delivered: { label:'Delivered', icon:CheckCircle, badge:'badge-green' },
  cancelled: { label:'Cancelled', icon:XCircle, badge:'badge-red' },
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/orders/my-orders').then(({data}) => { setOrders(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">My Orders</h1>
        <p className="text-gray-500 text-sm mt-1">{orders.length} total orders</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        {['all','processing','shipped','delivered','cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all capitalize border ${filter===f ? 'bg-green-700 text-white border-green-600' : 'bg-white text-gray-500 border-green-100 hover:border-green-600'}`}>
            {f === 'all' ? 'All Orders' : f}
          </button>
        ))}
      </div>
      {loading ? <div className="space-y-4">{[1,2,3].map(i=><div key={i} className="h-32 bg-white border border-green-100 rounded-xl animate-pulse"/>)}</div>
      : filtered.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag className="w-16 h-16 text-farm-border mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-500 mb-2">No orders found</h3>
          <Link to="/buyer/shop" className="btn-primary mt-4 inline-flex text-sm">Browse Products</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order, i) => {
            const c = cfg[order.status] || cfg.pending;
            return (
              <motion.div key={order._id} initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                className="bg-white border border-green-100 rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 bg-green-900 border-b border-green-100">
                  <div className="flex items-center gap-5">
                    <div>
                      <p className="text-xs text-gray-500">Order ID</p>
                      <p className="font-bold text-white font-mono text-sm">#{order._id.slice(-8).toUpperCase()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="font-bold text-gray-700 text-sm">{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`${c.badge} capitalize`}>{c.label}</span>
                    <p className="font-bold text-green-700 text-lg">₹{order.totalAmount}</p>
                  </div>
                </div>
                <div className="px-6 py-4">
                  <div className="space-y-3">
                    {order.items?.map((item, j) => (
                      <div key={j} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-green-800 shrink-0">
                          <img src={getImageUrl(item.productImage)} alt={item.productName} className="w-full h-full object-cover" onError={e=>e.target.src=getImageUrl(null)} />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-white text-sm">{item.productName}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.price} · From: {item.sellerName}</p>
                        </div>
                        <p className="font-bold text-green-700 text-sm">₹{(item.price*item.quantity).toFixed(0)}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {order.shippingAddress && (
                  <div className="px-6 py-3 bg-gray-50 border-t border-green-100">
                    <p className="text-xs text-gray-500">📍 {order.shippingAddress.address}, {order.shippingAddress.city} — {order.shippingAddress.pincode}</p>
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
