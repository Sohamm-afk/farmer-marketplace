import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Leaf, LayoutDashboard, ShoppingBag, ShoppingCart, Package,
  MapPin, Heart, User, CreditCard, Settings, LogOut, Menu
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const navItems = [
  { label: 'SHOPPING', items: [
    { path: '/buyer', icon: LayoutDashboard, label: 'Overview' },
    { path: '/buyer/shop', icon: ShoppingBag, label: 'Browse Shop' },
    { path: '/buyer/cart', icon: ShoppingCart, label: 'My Cart', badge: true },
  ]},
  { label: 'ORDERS', items: [
    { path: '/buyer/orders', icon: Package, label: 'My Orders' },
    { path: '/buyer/track', icon: MapPin, label: 'Track Orders' },
    { path: '/buyer/wishlist', icon: Heart, label: 'Wishlist' },
  ]},
  { label: 'ACCOUNT', items: [
    { path: '/buyer/profile', icon: User, label: 'Profile' },
    { path: '/buyer/payment-methods', icon: CreditCard, label: 'Payment Methods' },
    { path: '/buyer/settings', icon: Settings, label: 'Settings' },
  ]},
];

export default function BuyerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  const handleLogout = () => { logout(); toast.success('Logged out successfully'); navigate('/'); };

  const Sidebar = ({ mobile = false }) => (
    <div className="bg-green-900 flex flex-col h-full w-full">
      <div className="p-5 border-b border-green-800">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg font-display">FarMart</span>
        </Link>
      </div>

      <div className="p-4 border-b border-green-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-green-400 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <div className="mt-2 inline-flex items-center gap-1.5 bg-green-800 rounded-full px-3 py-1">
          <ShoppingCart className="w-3 h-3 text-green-300" />
          <span className="text-green-300 text-xs font-medium">Buyer Account</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {navItems.map(section => (
          <div key={section.label} className="mb-4">
            <p className="text-green-500 text-xs font-bold uppercase tracking-widest px-3 mb-2">{section.label}</p>
            {section.items.map(item => {
              const active = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}
                  onClick={() => mobile && setSidebarOpen(false)}
                  className={`sidebar-link mb-1 ${active ? 'sidebar-link-active' : 'text-green-200 hover:bg-green-800 hover:text-white'}`}>
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.badge && cartCount > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">{cartCount}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-green-800">
        <button onClick={handleLogout}
          className="sidebar-link w-full text-green-300 hover:bg-red-900/30 hover:text-red-300">
          <LogOut className="w-4 h-4" /><span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <div className="hidden md:flex w-56 shrink-0"><Sidebar /></div>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x:-280 }} animate={{ x:0 }} exit={{ x:-280 }}
              className="fixed left-0 top-0 bottom-0 w-56 z-50 md:hidden">
              <Sidebar mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 rounded-xl hover:bg-gray-100">
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-base font-bold text-gray-800">
                {navItems.flatMap(s => s.items).find(i => i.path === location.pathname)?.label || 'Dashboard'}
              </h1>
              <p className="text-xs text-gray-400">{new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/buyer/cart" className="relative p-2.5 rounded-xl bg-green-50 hover:bg-green-100 transition-colors">
              <ShoppingCart className="w-5 h-5 text-green-700" />
              {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}
            </Link>
            <div className="w-9 h-9 bg-green-700 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
