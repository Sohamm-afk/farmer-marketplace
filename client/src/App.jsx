import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Landing from './pages/landing/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import BuyerLayout from './pages/buyer/BuyerLayout';
import BuyerOverview from './pages/buyer/BuyerOverview';
import Shop from './pages/buyer/Shop';
import ProductDetail from './pages/buyer/ProductDetail';
import CartPage from './pages/buyer/CartPage';
import CheckoutPage from './pages/buyer/CheckoutPage';
import MyOrders from './pages/buyer/MyOrders';
import TrackOrders from './pages/buyer/TrackOrders';
import WishlistPage from './pages/buyer/WishlistPage';
import BuyerProfile from './pages/buyer/BuyerProfile';
import PaymentMethods from './pages/buyer/PaymentMethods';
import BuyerSettings from './pages/buyer/BuyerSettings';
import SellerLayout from './pages/seller/SellerLayout';
import SellerDashboard from './pages/seller/SellerDashboard';
import SellerProducts from './pages/seller/SellerProducts';
import AddProduct from './pages/seller/AddProduct';
import SellerOrders from './pages/seller/SellerOrders';
import SellerRevenue from './pages/seller/SellerRevenue';
import SellerInventory from './pages/seller/SellerInventory';
import SellerProfile from './pages/seller/SellerProfile';
import CropScanner from './pages/seller/CropScanner';
import SoilAnalysis from './pages/seller/SoilAnalysis';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-4 border-green-700 border-t-transparent" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'seller' ? '/seller' : '/buyer'} replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/buyer" element={<ProtectedRoute role="buyer"><BuyerLayout /></ProtectedRoute>}>
        <Route index element={<BuyerOverview />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:id" element={<ProductDetail />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<MyOrders />} />
        <Route path="track" element={<TrackOrders />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="profile" element={<BuyerProfile />} />
        <Route path="payment-methods" element={<PaymentMethods />} />
        <Route path="settings" element={<BuyerSettings />} />
      </Route>
      <Route path="/seller" element={<ProtectedRoute role="seller"><SellerLayout /></ProtectedRoute>}>
        <Route index element={<SellerDashboard />} />
        <Route path="products" element={<SellerProducts />} />
        <Route path="products/add" element={<AddProduct />} />
        <Route path="products/edit/:id" element={<AddProduct />} />
        <Route path="orders" element={<SellerOrders />} />
        <Route path="revenue" element={<SellerRevenue />} />
        <Route path="inventory" element={<SellerInventory />} />
        <Route path="profile" element={<SellerProfile />} />
              <Route path="crop-scan" element={<CropScanner />} />
              <Route path="soil-analysis" element={<SoilAnalysis />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" toastOptions={{ style: { borderRadius: '12px', background: '#1b4332', color: '#fff' }}} />
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
export default App;
