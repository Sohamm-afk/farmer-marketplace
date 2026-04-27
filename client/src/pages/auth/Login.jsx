import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf, Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data); toast.success(`Welcome back, ${data.name}!`);
      navigate(data.role === 'seller' ? '/seller' : '/buyer');
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  const fillDemo = (role) => {
    if (role === 'buyer') setForm({ email:'buyer@demo.com', password:'demo1234' });
    else setForm({ email:'seller@demo.com', password:'demo1234' });
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-green-900 relative overflow-hidden flex-col items-center justify-center p-12">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800&q=80')] bg-cover bg-center"/>
        <div className="relative text-center">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur"><Leaf className="w-7 h-7 text-white"/></div>
            <span className="text-3xl font-bold text-white font-display">FarMart</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4 font-display leading-tight">Fresh from Farm,<br/>Direct to You</h2>
          <p className="text-green-200 text-lg max-w-sm">Join thousands of farmers and buyers creating a sustainable food ecosystem.</p>
          <div className="mt-12 grid grid-cols-3 gap-6">
            {[['1,360','Farmers'],['4,657T','Harvested'],['12K+','Buyers']].map(([v,l]) => (
              <div key={l} className="bg-white/10 rounded-xl p-4 backdrop-blur border border-white/20">
                <p className="text-2xl font-bold text-white">{v}</p><p className="text-green-300 text-xs mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8">
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="w-full max-w-md">
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-green-700 rounded-xl flex items-center justify-center"><Leaf className="w-5 h-5 text-white"/></div>
            <span className="text-xl font-bold text-green-800 font-display">FarMart</span>
          </div>
          <h1 className="text-3xl font-bold text-green-900 mb-2 font-display">Welcome Back</h1>
          <p className="text-gray-500 mb-8">Sign in to your account to continue</p>
          <div className="flex gap-3 mb-6">
            <button onClick={() => fillDemo('buyer')} className="flex-1 text-xs py-2.5 px-3 rounded-xl border border-green-200 text-green-700 hover:bg-green-50 font-semibold transition-all">🛒 Demo Buyer</button>
            <button onClick={() => fillDemo('seller')} className="flex-1 text-xs py-2.5 px-3 rounded-xl border border-green-200 text-green-700 hover:bg-green-50 font-semibold transition-all">🌾 Demo Seller</button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="you@example.com" className="input-field" required/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input type={showPass?'text':'password'} value={form.password} onChange={e => setForm({...form, password:e.target.value})} placeholder="••••••••" className="input-field pr-12" required/>
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-green-700 text-white py-3.5 rounded-xl font-bold hover:bg-green-800 transition-all flex items-center justify-center gap-2 disabled:opacity-60 shadow-md">
              {loading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"/> : <><LogIn className="w-4 h-4"/>Sign In</>}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">Don't have an account?{' '}<Link to="/register" className="text-green-700 font-bold hover:text-green-900">Create one</Link></p>
          <p className="text-center mt-4"><Link to="/" className="text-xs text-gray-400 hover:text-green-700">← Back to Home</Link></p>
        </motion.div>
      </div>
    </div>
  );
}
