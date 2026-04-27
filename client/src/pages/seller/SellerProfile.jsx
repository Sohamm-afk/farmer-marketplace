import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Leaf, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function SellerProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    farmName: user?.farmName || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Seller Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your farm and personal information</p>
      </div>

      {/* Farm card */}
      <div className="bg-green-700 rounded-2xl p-6 text-white flex items-center gap-5">
        <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-bold font-display backdrop-blur">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-bold font-display">{user?.farmName || 'My Farm'}</h2>
          <p className="text-green-200">{user?.name} • Verified Farmer</p>
          <p className="text-green-300 text-sm mt-1">{user?.email}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <Leaf className="w-4 h-4 text-green-300" />
            <span className="text-green-200 text-sm font-semibold">Certified Seller</span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm space-y-5">
        <h3 className="font-bold text-white flex items-center gap-2">
          <User className="w-4 h-4" /> Personal & Farm Information
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-green-700" />Full Name
            </label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-green-700" />Farm Name
            </label>
            <input value={form.farmName} onChange={e => setForm({...form, farmName: e.target.value})}
              placeholder="e.g. Green Valley Organics" className="input-field" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-green-700" />Email
          </label>
          <input value={user?.email} disabled className="input-field opacity-60 cursor-not-allowed" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-green-700" />Phone
          </label>
          <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
            placeholder="+91 98765 43210" className="input-field" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-green-700" />Farm Location
          </label>
          <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})}
            placeholder="Farm address, village, district, state..."
            className="input-field resize-none" rows={3} />
        </div>

        <button type="submit" disabled={loading}
          className="w-full btn-primary justify-center py-3.5">
          {loading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <><Save className="w-4 h-4" />Save Changes</>}
        </button>
      </form>
    </div>
  );
}
