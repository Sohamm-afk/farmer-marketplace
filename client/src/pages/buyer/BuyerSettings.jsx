import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Shield, Smartphone, Mail, Save, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function BuyerSettings() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: false,
    newProducts: true,
    priceDrops: true,
  });

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const Toggle = ({ checked, onChange }) => (
    <button onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-green-600' : 'bg-gray-200'}`}>
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );

  const settings = [
    { key: 'orderUpdates', icon: Bell, label: 'Order Updates', desc: 'Get notified when your order status changes' },
    { key: 'promotions', icon: Mail, label: 'Promotions & Offers', desc: 'Receive special deals and discount alerts' },
    { key: 'newProducts', icon: Smartphone, label: 'New Products', desc: 'Be the first to know about new arrivals' },
    { key: 'priceDrops', icon: Shield, label: 'Price Drop Alerts', desc: 'Get notified when wishlist items drop in price' },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Customize your FarMart experience</p>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm">
        <div className="p-5 border-b border-green-100">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-green-700" />
            <h2 className="font-bold text-white">Notification Preferences</h2>
          </div>
        </div>
        <div className="divide-y divide-farm-border">
          {settings.map((s, i) => (
            <motion.div key={s.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between px-5 py-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center">
                  <s.icon className="w-4 h-4 text-green-700" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{s.label}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{s.desc}</p>
                </div>
              </div>
              <Toggle checked={notifications[s.key]} onChange={(v) => setNotifications({...notifications, [s.key]: v})} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Account actions */}
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm">
        <div className="p-5 border-b border-green-100">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-700" />
            <h2 className="font-bold text-white">Account</h2>
          </div>
        </div>
        <div className="p-5 space-y-3">
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="font-semibold text-gray-700 text-sm">App Version</p>
            <p className="text-gray-500 text-xs mt-0.5">FarMart v1.0.0 • Build 2026</p>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-red-200 text-red-600 font-bold hover:bg-red-50 transition-colors">
            <LogOut className="w-4 h-4" /> Logout from FarMart
          </button>
        </div>
      </div>
    </div>
  );
}
