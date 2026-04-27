import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf, Eye, EyeOff, ShoppingCart, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') || 'buyer');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', farmName:'' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { ...form, role });
      login(data); toast.success('Account created successfully!');
      navigate(role === 'seller' ? '/seller' : '/buyer');
    } catch (err) { toast.error(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-green-800 relative overflow-hidden flex-col items-center justify-center p-12">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&q=80')] bg-cover bg-center"/>
        <div className="relative text-center">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center"><Leaf className="w-7 h-7 text-white"/></div>
            <span className="text-3xl font-bold text-white font-display">FarMart</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4 font-display">Join the Farm Revolution</h2>
          <p className="text-green-200 text-lg max-w-sm">Be part of a community that's changing how India buys and sells fresh produce.</p>
          <div className="mt-10 space-y-4 text-left">
            {(role === 'buyer' ? ['🛒 Access 16+ farm-fresh products','📦 Track orders in real-time','⭐ Rate and review products','🎁 Earn loyalty rewards']
              : ['🌾 List unlimited products','💰 Get fair market prices','📊 Track revenue with analytics','🚚 Real-time order alerts','🔬 AI Crop Disease Scanner']).map((item,i) => (
              <div key={i} className="bg-white/10 rounded-xl px-5 py-3 backdrop-blur border border-white/20">
                <p className="text-white text-sm font-medium">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8">
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="w-full max-w-md py-8">
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-green-700 rounded-xl flex items-center justify-center"><Leaf className="w-5 h-5 text-white"/></div>
            <span className="text-xl font-bold text-green-800 font-display">FarMart</span>
          </div>
          <h1 className="text-3xl font-bold text-green-900 mb-2 font-display">Create Account</h1>
          <p className="text-gray-500 mb-6">Join the marketplace today</p>
          <div className="flex bg-green-50 rounded-xl p-1 mb-6 border border-green-100">
            <button onClick={() => setRole('buyer')} className={`flex-1 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${role==='buyer' ? 'bg-green-700 text-white shadow-sm' : 'text-gray-500 hover:text-green-700'}`}>
              <ShoppingCart className="w-4 h-4"/> I'm a Buyer
            </button>
            <button onClick={() => setRole('seller')} className={`flex-1 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${role==='seller' ? 'bg-green-700 text-white shadow-sm' : 'text-gray-500 hover:text-green-700'}`}>
              <Leaf className="w-4 h-4"/> I'm a Farmer
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="John Doe" className="input-field" required/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                <input type="tel" value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} placeholder="+91 98765..." className="input-field"/>
              </div>
            </div>
            {role === 'seller' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Farm Name</label>
                <input type="text" value={form.farmName} onChange={e => setForm({...form, farmName:e.target.value})} placeholder="Green Valley Farms" className="input-field"/>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="you@example.com" className="input-field" required/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass?'text':'password'} value={form.password} onChange={e => setForm({...form, password:e.target.value})} placeholder="Min. 6 characters" className="input-field pr-12" required/>
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-green-700 text-white py-3.5 rounded-xl font-bold hover:bg-green-800 transition-all flex items-center justify-center gap-2 disabled:opacity-60 shadow-md mt-2">
              {loading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"/> : <><UserCheck className="w-4 h-4"/>Create {role==='seller'?'Farmer':'Buyer'} Account</>}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">Already have an account?{' '}<Link to="/login" className="text-green-700 font-bold hover:text-green-900">Sign in</Link></p>
          <p className="text-center mt-4"><Link to="/" className="text-xs text-gray-400 hover:text-green-700">← Back to Home</Link></p>
        </motion.div>
      </div>
    </div>
  );
}
