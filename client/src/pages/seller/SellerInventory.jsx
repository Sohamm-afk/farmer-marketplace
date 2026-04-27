import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Package, Edit, TrendingDown, CheckCircle, Search } from 'lucide-react';
import api from '../../utils/api';
import getImageUrl from '../../utils/imageUrl';

export default function SellerInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/products/seller').then(({data}) => setProducts(data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const getStatus = (stock) => stock === 0 ? 'out' : stock < 10 ? 'low' : 'ok';

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const status = getStatus(p.stock);
    return matchSearch && (filter === 'all' || filter === status);
  });

  const totals = {
    all: products.length,
    ok: products.filter(p => p.stock >= 10).length,
    low: products.filter(p => p.stock > 0 && p.stock < 10).length,
    out: products.filter(p => p.stock === 0).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-900 font-display">Inventory Management</h1>
        <p className="text-gray-500 text-sm mt-1">Monitor stock levels and update quantities</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { key:'all', label:'Total Products', icon:Package, color:'text-green-700', bg:'bg-green-50' },
          { key:'ok', label:'In Stock', icon:CheckCircle, color:'text-green-600', bg:'bg-green-50' },
          { key:'low', label:'Low Stock', icon:AlertTriangle, color:'text-orange-600', bg:'bg-orange-50' },
          { key:'out', label:'Out of Stock', icon:TrendingDown, color:'text-red-600', bg:'bg-red-50' },
        ].map(s => (
          <button key={s.key} onClick={() => setFilter(s.key)}
            className={`stat-card text-left hover:shadow-md transition-all ${filter===s.key ? 'ring-2 ring-green-600' : ''}`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.bg}`}>
              <s.icon className={`w-4 h-4 ${s.color}`}/>
            </div>
            <p className="text-2xl font-bold text-green-900">{totals[s.key]}</p>
            <p className="text-gray-500 text-sm mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-green-100 p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search inventory..." className="input-field pl-10 py-2.5"/>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse"/>)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-gray-200 mx-auto mb-3"/>
            <p className="text-gray-400 font-medium">No products found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Product','Category','Price','Stock','Sold','Status','Action'].map(h => (
                    <th key={h} className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((product, i) => {
                  const status = getStatus(product.stock);
                  return (
                    <motion.tr key={product._id} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.03}}
                      className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl overflow-hidden bg-green-50 shrink-0">
                            <img src={getImageUrl(product.image)} alt={product.name}
                              className="w-full h-full object-cover" onError={e => e.target.src=getImageUrl(null)}/>
                          </div>
                          <p className="font-semibold text-gray-800 text-sm">{product.name}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 capitalize">{product.category}</td>
                      <td className="px-6 py-4 text-sm font-bold text-green-700">₹{product.price}/{product.unit}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${status==='out'?'bg-red-500':status==='low'?'bg-orange-500':'bg-green-500'}`}
                              style={{width:`${Math.min((product.stock/100)*100,100)}%`}}/>
                          </div>
                          <span className="text-sm font-bold text-gray-700">{product.stock}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-semibold">{product.totalSold||0}</td>
                      <td className="px-6 py-4">
                        {status==='out' ? <span className="badge-red">Out of Stock</span>
                          : status==='low' ? <span className="badge-yellow">Low Stock</span>
                          : <span className="badge-green">In Stock</span>}
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/seller/products/edit/${product._id}`}
                          className="flex items-center gap-1.5 text-green-700 hover:text-green-900 text-sm font-bold">
                          <Edit className="w-3.5 h-3.5"/> Update
                        </Link>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
