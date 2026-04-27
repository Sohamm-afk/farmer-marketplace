import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Save, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function BuyerProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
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
      toast.error('Failed to update profile');
    }
    setLoading(false);
  };

  const tierColors = { Bronze: 'text-amber-700 bg-amber-50', Silver: 'text-gray-500 bg-gray-100', Gold: 'text-yellow-700 bg-yellow-50', Platinum: 'text-purple-700 bg-purple-50' };
  const tierColor = tierColors[user?.loyaltyTier] || tierColors.Bronze;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your personal information</p>
      </div>

      {/* Avatar & tier */}
      <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm flex items-center gap-5">
        <div className="w-20 h-20 bg-green-700 rounded-full flex items-center justify-center text-white text-3xl font-bold font-display">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{user?.name}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1 rounded-full ${tierColor}`}>
              <Award className="w-4 h-4" />{user?.loyaltyTier || 'Bronze'} Member
            </span>
            <span className="text-xs text-gray-500">{user?.loyaltyPoints || 0} pts</span>
          </div>
        </div>
      </div>

      {/* Loyalty progress */}
      <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
        <h3 className="font-bold text-white mb-4">Loyalty Status</h3>
        <div className="space-y-3">
          {[
            { tier: 'Bronze', min: 0, max: 5000 },
            { tier: 'Silver', min: 5000, max: 20000 },
            { tier: 'Gold', min: 20000, max: 50000 },
            { tier: 'Platinum', min: 50000, max: Infinity },
          ].map(({ tier, min, max }) => {
            const spent = user?.totalSpent || 0;
            const isCurrent = spent >= min && spent < max;
            const progress = isCurrent ? Math.min(((spent - min) / (max - min)) * 100, 100) : spent >= max ? 100 : 0;
            return (
              <div key={tier} className={`p-3 rounded-xl ${isCurrent ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                <div className="flex justify-between text-sm mb-2">
                  <span className={`font-bold ${isCurrent ? 'text-green-700' : 'text-gray-500'}`}>{tier}</span>
                  <span className="text-gray-500">₹{min.toLocaleString()} {max !== Infinity ? `- ₹${max.toLocaleString()}` : '+'}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm space-y-5">
        <h3 className="font-bold text-white">Personal Information</h3>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-2">
            <User className="w-4 h-4 text-green-700" />Full Name
          </label>
          <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
            className="input-field" required />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-2">
            <Mail className="w-4 h-4 text-green-700" />Email
          </label>
          <input value={user?.email} disabled className="input-field opacity-60 cursor-not-allowed" />
          <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-2">
            <Phone className="w-4 h-4 text-green-700" />Phone
          </label>
          <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
            className="input-field" placeholder="+91 98765 43210" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-green-700" />Default Address
          </label>
          <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})}
            className="input-field resize-none" rows={3} placeholder="Your delivery address" />
        </div>
        <button type="submit" disabled={loading}
          className="btn-primary py-3 w-full justify-center">
          {loading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <><Save className="w-4 h-4" />Save Changes</>}
        </button>
      </form>
    </div>
  );
}
