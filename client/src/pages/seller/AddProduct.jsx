import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, ArrowLeft, Save, Package, Leaf } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import getImageUrl from '../../utils/imageUrl';

const categories = ['vegetables', 'fruits', 'grains', 'dairy', 'herbs', 'spices', 'other'];
const units = ['kg', 'g', 'litre', 'ml', 'piece', 'dozen', 'bundle'];


export default function AddProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', category: 'vegetables',
    price: '', unit: 'kg', stock: '', isOrganic: false,
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    if (isEdit) {
      const fetchProduct = async () => {
        try {
          const { data } = await api.get(`/products/${id}`);
          setForm({
            name: data.name, description: data.description,
            category: data.category, price: data.price,
            unit: data.unit, stock: data.stock, isOrganic: data.isOrganic,
          });
          if (data.image) setImagePreview(getImageUrl(data.image));
        } catch { navigate('/seller/products'); }
      };
      fetchProduct();
    }
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock) return toast.error('Fill all required fields');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (imageFile) formData.append('image', imageFile);

      if (isEdit) {
        await api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated!');
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product added to marketplace!');
      }
      navigate('/seller/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-green-700 hover:text-white font-semibold text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </button>

      <div>
        <h1 className="text-2xl font-bold text-white font-display">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {isEdit ? 'Update your product details' : 'Add a product to the marketplace'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Image Upload */}
        <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
          <h2 className="font-bold text-white mb-4 flex items-center gap-2">
            <Upload className="w-4 h-4" /> Product Image
          </h2>
          <label className="block cursor-pointer">
            <div className={`relative border-2 border-dashed rounded-2xl overflow-hidden transition-all ${imagePreview ? 'border-green-400 bg-green-50' : 'border-green-100 bg-green-50 hover:border-green-400'}`}>
              {imagePreview ? (
                <div className="h-52">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <div className="text-white text-center">
                      <Upload className="w-6 h-6 mx-auto mb-1" />
                      <p className="text-sm font-semibold">Change Image</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-52 flex flex-col items-center justify-center text-center p-6">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mb-3">
                    <Upload className="w-7 h-7 text-green-700" />
                  </div>
                  <p className="font-semibold text-gray-700">Click to upload image</p>
                  <p className="text-gray-500 text-sm mt-1">JPG, PNG, WebP up to 5MB</p>
                </div>
              )}
            </div>
            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
          </label>
        </div>

        {/* Product Details */}
        <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm space-y-4">
          <h2 className="font-bold text-white flex items-center gap-2">
            <Package className="w-4 h-4" /> Product Details
          </h2>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Name *</label>
            <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              placeholder="e.g. Fresh Organic Tomatoes" className="input-field" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description *</label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
              placeholder="Describe your product quality, origin, and farming method..."
              className="input-field bg-green-900 resize-none" rows={4} required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category *</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                className="input-field bg-green-900 capitalize">
                {categories.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Unit *</label>
              <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})}
                className="input-field">
                {units.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price per {form.unit} (₹) *</label>
              <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})}
                placeholder="0" min="1" step="0.01" className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Stock Available ({form.unit}) *</label>
              <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})}
                placeholder="0" min="0" className="input-field" required />
            </div>
          </div>

          {/* Organic toggle */}
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-100">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Leaf className="w-5 h-5 text-green-700" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white text-sm">Organic Product</p>
              <p className="text-gray-500 text-xs">Mark if this product is grown organically</p>
            </div>
            <button type="button" onClick={() => setForm({...form, isOrganic: !form.isOrganic})}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.isOrganic ? 'bg-green-600' : 'bg-green-50/50'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${form.isOrganic ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-green-700 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-800 transition-all flex items-center justify-center gap-3 shadow-lg disabled:opacity-60">
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
          ) : (
            <><Save className="w-5 h-5" />{isEdit ? 'Update Product' : 'Add to Marketplace'}</>
          )}
        </button>
      </form>
    </div>
  );
}
