import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Leaf, LayoutDashboard, Package, ShoppingBag, TrendingUp,
  Archive, User, LogOut, Menu, Scan, Droplets
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/seller', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/seller/products', icon: Package, label: 'My Products' },
  { path: '/seller/orders', icon: ShoppingBag, label: 'Orders Received' },
  { path: '/seller/revenue', icon: TrendingUp, label: 'Revenue' },
  { path: '/seller/inventory', icon: Archive, label: 'Inventory' },
  { path: '/seller/crop-scan', icon: Scan, label: 'Crop Scanner', badge: 'AI' },
  { path: '/seller/soil-analysis', icon: Droplets, label: 'Soil Analyser', badge: 'AI' },
  { path: '/seller/profile', icon: User, label: 'Profile' },
];

export default function SellerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => { logout(); toast.success('Logged out'); navigate('/'); };

  const isActive = (path, exact) =>
    exact ? location.pathname === path : location.pathname.startsWith(path) && (path !== '/seller' || location.pathname === '/seller');

  const SidebarContent = ({ mobile = false }) => (
    <div className="bg-green-900 flex flex-col h-full w-full">
      {/* Logo */}
      <div className="p-5 border-b border-green-800">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-lg font-display">FarMart</span>
            <p className="text-green-400 text-xs">Seller Portal</p>
          </div>
        </Link>
      </div>

      {/* User info */}
      <div className="p-4 border-b border-green-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-bold truncate">{user?.name}</p>
            <p className="text-green-400 text-xs truncate">{user?.farmName || 'My Farm'}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto">
        {navItems.map(item => {
          const active = isActive(item.path, item.exact);
          return (
            <Link key={item.path} to={item.path}
              onClick={() => mobile && setSidebarOpen(false)}
              className={`sidebar-link mb-1 ${active ? 'sidebar-link-active' : 'text-green-200 hover:bg-green-800 hover:text-white'}`}>
              <item.icon className="w-4 h-4" />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-green-500/20 text-green-300 border border-green-500/30'}`}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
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
      <div className="hidden md:flex w-56 shrink-0"><SidebarContent /></div>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              className="fixed left-0 top-0 bottom-0 w-56 z-50 md:hidden">
              <SidebarContent mobile />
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
                {navItems.find(i => isActive(i.path, i.exact))?.label || 'Seller Dashboard'}
              </h1>
              <p className="text-xs text-gray-400">{user?.farmName || user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/seller/products/add"
              className="hidden md:flex items-center gap-2 bg-green-700 text-white text-sm px-4 py-2 rounded-xl font-semibold hover:bg-green-800 transition-colors">
              + Add Product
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
