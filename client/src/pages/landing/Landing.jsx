import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Leaf, ShoppingCart, Star, ArrowRight, CheckCircle, Truck, Shield, Phone, Mail, MapPin, Menu, X, ChevronRight, TrendingUp, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const stats = [{ value: '1,360', label: 'Happy Farmers' }, { value: '4,657', label: 'Tons Harvested' }, { value: '12,500+', label: 'Satisfied Buyers' }];
const features = [
  { icon: Leaf, title: '100% Organic Products', desc: 'All products sourced directly from certified organic farms across India.' },
  { icon: Shield, title: 'Absolute Quality', desc: 'Every product goes through rigorous quality checks before listing.' },
  { icon: Truck, title: 'Farm-Fresh Delivery', desc: 'Direct from farm to your doorstep with cold-chain logistics.' },
  { icon: Award, title: 'Farmer First', desc: 'We ensure farmers get fair prices and buyers get best quality.' },
];
const testimonials = [
  { name: 'Priya Sharma', role: 'Home Cook, Mumbai', text: 'FarMart has transformed how I shop for vegetables. The quality is unmatched!', rating: 5 },
  { name: 'Ramesh Patil', role: 'Organic Farmer, Pune', text: 'Finally a platform that respects farmers. I earn 40% more than selling to middlemen.', rating: 5 },
  { name: 'Anita Singh', role: 'Restaurant Owner, Delhi', text: 'Bulk buying directly from farmers has cut my costs dramatically.', rating: 5 },
];
const categories = [
  { name: 'Vegetables', emoji: '🥦', count: '120+ Products' }, { name: 'Fruits', emoji: '🍎', count: '80+ Products' },
  { name: 'Grains', emoji: '🌾', count: '60+ Products' }, { name: 'Dairy', emoji: '🥛', count: '40+ Products' },
  { name: 'Herbs', emoji: '🌿', count: '50+ Products' }, { name: 'Spices', emoji: '🌶️', count: '70+ Products' },
];

export default function Landing() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { const fn = () => setScrolled(window.scrollY > 60); window.addEventListener('scroll', fn); return () => window.removeEventListener('scroll', fn); }, []);
  const handleDashboard = () => navigate(user ? (user.role === 'seller' ? '/seller' : '/buyer') : '/login');

  return (
    <div className="min-h-screen bg-white font-sans">
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-green-700 rounded-xl flex items-center justify-center"><Leaf className="w-5 h-5 text-white" /></div>
            <span className="text-xl font-bold text-green-800 font-display">FarMart</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            {['Home','Shop','About','Blog','Contact'].map(item => <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium text-gray-700 hover:text-green-700 transition-colors">{item}</a>)}
          </nav>
          <div className="hidden md:flex items-center gap-3">
            {user ? <button onClick={handleDashboard} className="btn-primary text-sm py-2.5 px-5">{user.role==='seller'?'Seller Dashboard':'My Dashboard'} <ChevronRight className="w-4 h-4"/></button>
              : <><Link to="/login" className="text-sm font-semibold text-green-800 hover:text-green-600">Login</Link><Link to="/register" className="btn-primary text-sm py-2.5 px-5">Get Started <ArrowRight className="w-4 h-4"/></Link></>}
          </div>
          <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X className="w-6 h-6 text-green-800"/> : <Menu className="w-6 h-6 text-green-800"/>}</button>
        </div>
        {mobileOpen && <div className="md:hidden bg-white border-t border-green-100 px-6 py-4 flex flex-col gap-4">
          {['Home','Shop','About','Contact'].map(item => <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium text-gray-700" onClick={() => setMobileOpen(false)}>{item}</a>)}
          <Link to="/login" className="btn-outline text-sm py-2 justify-center">Login</Link>
          <Link to="/register" className="btn-primary text-sm py-2 justify-center">Get Started</Link>
        </div>}
      </header>

      <section id="home" className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-900 via-green-800 to-green-700"/>
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1920&q=80')] bg-cover bg-center"/>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"/>
        <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity:0, x:-40 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.8 }}>
              <span className="inline-flex items-center gap-2 bg-white/20 text-white text-sm font-semibold px-4 py-2 rounded-full mb-6 backdrop-blur-sm border border-white/30"><Leaf className="w-4 h-4 text-green-300"/>100% Organic Marketplace</span>
              <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight font-display mb-6">Every Crop Counts,<br/><span className="text-green-300">Every Farmer</span><br/>Matters</h1>
              <p className="text-green-100 text-lg leading-relaxed mb-8 max-w-lg">Connect directly with local farmers. Buy fresh, organic produce at fair prices. Support sustainable agriculture while eating healthy.</p>
              <div className="flex flex-wrap gap-4">
                <Link to="/register?role=buyer" className="bg-white text-green-800 px-8 py-4 rounded-full font-bold hover:bg-green-50 transition-all shadow-lg flex items-center gap-2"><ShoppingCart className="w-5 h-5"/>Start Shopping</Link>
                <Link to="/register?role=seller" className="border-2 border-white text-white px-8 py-4 rounded-full font-bold hover:bg-white hover:text-green-800 transition-all flex items-center gap-2"><Leaf className="w-5 h-5"/>Sell Your Produce</Link>
              </div>
            </motion.div>
            <motion.div initial={{ opacity:0, x:40 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.8, delay:0.2 }} className="hidden md:block">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="rounded-2xl overflow-hidden h-48 bg-green-600/30 backdrop-blur border border-white/20 flex items-center justify-center"><span className="text-6xl">🥦</span></div>
                  <div className="bg-white/20 backdrop-blur rounded-2xl p-5 border border-white/20"><p className="text-white font-bold text-2xl">12,500+</p><p className="text-green-200 text-sm">Satisfied Buyers</p></div>
                </div>
                <div className="space-y-4 mt-8">
                  <div className="bg-white/20 backdrop-blur rounded-2xl p-5 border border-white/20"><p className="text-white font-bold text-2xl">4,657</p><p className="text-green-200 text-sm">Tons Harvested</p></div>
                  <div className="rounded-2xl overflow-hidden h-48 bg-green-600/30 backdrop-blur border border-white/20 flex items-center justify-center"><span className="text-6xl">🌾</span></div>
                </div>
              </div>
            </motion.div>
          </div>
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.8, delay:0.4 }} className="mt-16 grid grid-cols-3 gap-6">
            {stats.map((s,i) => <div key={i} className="text-center"><p className="text-4xl font-bold text-white font-display">{s.value}</p><p className="text-green-300 text-sm mt-1">{s.label}</p></div>)}
          </motion.div>
        </div>
      </section>

      <section id="about" className="py-24 bg-green-50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-widest">Why Choose FarMart</span>
            <h2 className="text-4xl font-bold text-green-900 mt-3 font-display">What You Plant Now,<br/>You Will Harvest Later</h2>
          </motion.div>
          <div className="grid md:grid-cols-4 gap-6">
            {features.map((f,i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }}
                className="bg-white rounded-2xl p-6 text-center shadow-sm border border-green-100 hover:shadow-md hover:-translate-y-1 transition-all">
                <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4"><f.icon className="w-7 h-7 text-green-700"/></div>
                <h3 className="font-bold text-green-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="shop" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-12">
            <div><span className="text-green-600 font-semibold text-sm uppercase tracking-widest">Browse Categories</span><h2 className="text-4xl font-bold text-green-900 mt-2 font-display">Shop by Category</h2></div>
            <Link to="/buyer/shop" className="btn-outline text-sm py-2.5">View All <ArrowRight className="w-4 h-4"/></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat,i) => (
              <motion.div key={i} initial={{ opacity:0, scale:0.9 }} whileInView={{ opacity:1, scale:1 }} viewport={{ once:true }} transition={{ delay:i*0.05 }} whileHover={{ y:-4 }}
                className="bg-green-50 rounded-2xl p-6 text-center cursor-pointer hover:bg-green-100 transition-all border border-green-100 hover:border-green-300">
                <div className="text-4xl mb-3">{cat.emoji}</div>
                <p className="font-bold text-green-900 text-sm">{cat.name}</p>
                <p className="text-green-600 text-xs mt-1">{cat.count}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-green-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1920&q=80')] bg-cover bg-center"/>
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity:0, x:-30 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }}>
              <span className="text-green-400 font-semibold text-sm uppercase tracking-widest">Our Story</span>
              <h2 className="text-4xl font-bold text-white mt-3 mb-6 font-display">Providing The Finest Products To The Best Farmers</h2>
              <p className="text-green-200 leading-relaxed mb-8">FarMart was founded to connect India's hardworking farmers directly with consumers who care about quality, freshness, and sustainability.</p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {['Zero Middlemen','Fair Prices','Fresh Produce','Verified Farmers'].map((item,i) => (
                  <div key={i} className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0"/><span className="text-white text-sm font-medium">{item}</span></div>
                ))}
              </div>
              <Link to="/register" className="bg-white text-green-900 px-8 py-4 rounded-full font-bold hover:bg-green-50 transition-all inline-flex items-center gap-2">More About Us <ArrowRight className="w-4 h-4"/></Link>
            </motion.div>
            <motion.div initial={{ opacity:0, x:30 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} className="grid grid-cols-3 gap-6 text-center">
              {[['1,360','Completed Projects'],['1,036','Farms & Partners'],['4,657','Tons of Harvest']].map(([v,l]) => (
                <div key={l} className="bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/20"><p className="text-4xl font-bold text-white font-display">{v}</p><p className="text-green-300 text-sm mt-2">{l}</p></div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16"><span className="text-green-600 font-semibold text-sm uppercase tracking-widest">Testimonials</span><h2 className="text-4xl font-bold text-green-900 mt-3 font-display">What Customers Say</h2></div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t,i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }} className="bg-green-50 rounded-2xl p-8 border border-green-100">
                <div className="flex gap-1 mb-4">{[...Array(t.rating)].map((_,j) => <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400"/>)}</div>
                <p className="text-gray-600 leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center text-white font-bold">{t.name[0]}</div>
                  <div><p className="font-bold text-green-900 text-sm">{t.name}</p><p className="text-gray-500 text-xs">{t.role}</p></div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-green-700">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}>
            <h2 className="text-4xl font-bold text-white mb-6 font-display">Ready to Join the Farm Revolution?</h2>
            <p className="text-green-200 text-lg mb-10">Whether you're a farmer looking to sell or a buyer seeking quality produce, FarMart is your platform.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register?role=buyer" className="bg-white text-green-900 px-10 py-4 rounded-full font-bold hover:bg-green-50 transition-all text-lg flex items-center justify-center gap-2"><ShoppingCart className="w-5 h-5"/>I'm a Buyer</Link>
              <Link to="/register?role=seller" className="border-2 border-white text-white px-10 py-4 rounded-full font-bold hover:bg-white hover:text-green-900 transition-all text-lg flex items-center justify-center gap-2"><Leaf className="w-5 h-5"/>I'm a Farmer</Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer id="contact" className="bg-green-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4"><div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center"><Leaf className="w-5 h-5 text-white"/></div><span className="text-xl font-bold font-display">FarMart</span></div>
              <p className="text-green-300 text-sm leading-relaxed">Connecting farmers to buyers. Fresh, organic, and fair.</p>
            </div>
            <div><h4 className="font-bold mb-4 text-green-200">Quick Links</h4><div className="space-y-2">{['Home','Shop','About','Blog'].map(l => <p key={l} className="text-green-400 text-sm hover:text-white cursor-pointer transition-colors">{l}</p>)}</div></div>
            <div><h4 className="font-bold mb-4 text-green-200">Account</h4><div className="space-y-2">{['Login','Register as Buyer','Register as Seller','Dashboard'].map(l => <p key={l} className="text-green-400 text-sm hover:text-white cursor-pointer transition-colors">{l}</p>)}</div></div>
            <div><h4 className="font-bold mb-4 text-green-200">Contact</h4><div className="space-y-3">
              <div className="flex items-center gap-3 text-green-300 text-sm"><Mail className="w-4 h-4"/>hello@farmart.in</div>
              <div className="flex items-center gap-3 text-green-300 text-sm"><Phone className="w-4 h-4"/>+91 98765 43210</div>
              <div className="flex items-center gap-3 text-green-300 text-sm"><MapPin className="w-4 h-4"/>Pune, Maharashtra</div>
            </div></div>
          </div>
          <div className="border-t border-green-800 pt-6 text-center text-green-500 text-sm">© 2026 FarMart. All rights reserved. Made with 🌱 for farmers.</div>
        </div>
      </footer>
    </div>
  );
}
