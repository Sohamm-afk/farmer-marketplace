import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle, Clock, MapPin } from 'lucide-react';
import api from '../../utils/api';

const steps = [
  { key: 'pending', label: 'Order Placed', icon: Clock, desc: 'Your order has been placed' },
  { key: 'processing', label: 'Processing', icon: Package, desc: 'Farmer is preparing your order' },
  { key: 'shipped', label: 'Shipped', icon: Truck, desc: 'Order is on the way' },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle, desc: 'Order delivered successfully' },
];

const statusOrder = ['pending', 'processing', 'shipped', 'delivered'];

export default function TrackOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/orders/my-orders');
        const active = data.filter(o => o.status !== 'cancelled');
        setOrders(active);
        if (active.length > 0) setSelected(active[0]);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  const getStepIdx = (status) => statusOrder.indexOf(status);

  if (loading) return (
    <div className="space-y-4">
      {[1,2].map(i => <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />)}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Track Orders</h1>
        <p className="text-gray-500 text-sm mt-1">Real-time order tracking</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-500">No active orders to track</h3>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order list */}
          <div className="space-y-3">
            <h2 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Active Orders</h2>
            {orders.map(order => (
              <div key={order._id} onClick={() => setSelected(order)}
                className={`bg-white rounded-xl p-4 border-2 cursor-pointer transition-all ${
                  selected?._id === order._id ? 'border-green-600 shadow-md' : 'border-green-100 hover:border-green-300'
                }`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-white font-mono text-sm">#{order._id.slice(-8).toUpperCase()}</p>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full capitalize ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{order.status}</span>
                </div>
                <p className="text-sm text-gray-500">{order.items?.length} item(s) • ₹{order.totalAmount}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
            ))}
          </div>

          {/* Tracking detail */}
          {selected && (
            <div className="lg:col-span-2">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-green-100 shadow-sm p-6 space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-bold text-white text-lg">Order #{selected._id.slice(-8).toUpperCase()}</h2>
                    <p className="text-gray-500 text-sm mt-1">Placed on {new Date(selected.createdAt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                  </div>
                  <p className="text-2xl font-bold text-green-700">₹{selected.totalAmount}</p>
                </div>

                {/* Progress tracker */}
                <div className="relative">
                  <div className="flex items-center justify-between relative">
                    {/* Progress line */}
                    <div className="absolute top-5 left-0 right-0 h-1 bg-gray-100 z-0">
                      <div className="h-full bg-green-600 transition-all duration-700"
                        style={{ width: `${(getStepIdx(selected.status) / (steps.length - 1)) * 100}%` }} />
                    </div>
                    {steps.map((step, i) => {
                      const done = i <= getStepIdx(selected.status);
                      const current = i === getStepIdx(selected.status);
                      return (
                        <div key={step.key} className="flex flex-col items-center z-10">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                            done ? 'bg-green-600 border-green-600' :
                            current ? 'bg-white border-green-600' : 'bg-white border-gray-200'
                          }`}>
                            <step.icon className={`w-5 h-5 ${done ? 'text-white' : current ? 'text-green-700' : 'text-gray-300'}`} />
                          </div>
                          <p className={`text-xs font-bold mt-2 text-center max-w-16 ${done ? 'text-green-700' : 'text-gray-500'}`}>{step.label}</p>
                          {current && <span className="text-xs text-green-700 font-medium">Current</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Current step info */}
                <div className="bg-green-50 rounded-xl p-4">
                  <p className="font-semibold text-white">{steps[getStepIdx(selected.status)]?.desc}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {selected.status === 'delivered'
                      ? 'Your order has been delivered. Enjoy your fresh produce!'
                      : selected.status === 'shipped'
                      ? 'Your order is out for delivery. Expected today!'
                      : selected.status === 'processing'
                      ? 'The farmer is carefully packing your items.'
                      : 'We have received your order.'}
                  </p>
                </div>

                {/* Delivery address */}
                {selected.shippingAddress && (
                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                    <MapPin className="w-5 h-5 text-green-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-bold text-white text-sm">{selected.shippingAddress.name}</p>
                      <p className="text-gray-500 text-sm">{selected.shippingAddress.address}, {selected.shippingAddress.city} - {selected.shippingAddress.pincode}</p>
                      <p className="text-gray-500 text-xs mt-1">📞 {selected.shippingAddress.phone}</p>
                    </div>
                  </div>
                )}

                {/* Items */}
                <div>
                  <h3 className="font-bold text-gray-700 mb-3 text-sm">Items in this order</h3>
                  <div className="space-y-2">
                    {selected.items?.map((item, i) => (
                      <div key={i} className="flex justify-between items-center py-2 border-b border-green-100 last:border-0">
                        <div>
                          <p className="font-semibold text-white text-sm">{item.productName}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity} • Seller: {item.sellerName}</p>
                        </div>
                        <p className="font-bold text-green-700 text-sm">₹{(item.price * item.quantity).toFixed(0)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
