import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Leaf, CheckCircle, AlertTriangle, RefreshCw, History, Trash2, Sprout, Info, Droplets, FlaskConical, Sun } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar } from 'recharts';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const HEALTH = {
  good:     { icon: '🟢', label: 'Good',     color: 'text-green-700',  bg: 'bg-green-50',  border: 'border-green-300' },
  moderate: { icon: '🟡', label: 'Moderate', color: 'text-yellow-700', bg: 'bg-yellow-50', border: 'border-yellow-300' },
  poor:     { icon: '🔴', label: 'Poor',     color: 'text-red-700',    bg: 'bg-red-50',    border: 'border-red-300' },
};
const NPK_PCT = { low: 22, medium: 58, high: 88 };
const NPK_CLR = { low: '#ef4444', medium: '#eab308', high: '#22c55e' };

function NBar({ label, level }) {
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold mb-1.5">
        <span className="text-gray-600">{label}</span>
        <span style={{ color: NPK_CLR[level] || '#9ca3af' }} className="capitalize font-bold">{level}</span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${NPK_PCT[level] || 50}%` }} transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full rounded-full" style={{ backgroundColor: NPK_CLR[level] || '#9ca3af' }} />
      </div>
    </div>
  );
}

export default function SoilAnalysis() {
  const [tab, setTab] = useState('analyse');
  const [method, setMethod] = useState('manual');
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [selHist, setSelHist] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ ph: 7.0, nitrogen: 50, phosphorus: 45, potassium: 55, moisture: 50 });
  const fileRef = useRef(null);

  const setImage = (file) => {
    if (!file || !file.type.startsWith('image/')) { toast.error('Please upload an image file'); return; }
    setImgFile(file); setImgPreview(URL.createObjectURL(file));
  };

  const handleAnalyse = async () => {
    setLoading(true); setResult(null);
    try {
      let response;
      if (method === 'image') {
        if (!imgFile) { toast.error('Upload a soil image first'); setLoading(false); return; }
        const fd = new FormData();
        fd.append('image', imgFile);
        response = await api.post('/soil-analysis', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        response = await api.post('/soil-analysis', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setResult(response.data.scan);
      toast.success('Soil analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Try again.');
    }
    setLoading(false);
  };

  const loadHistory = async () => {
    setHistLoading(true);
    try { setHistory((await api.get('/soil-analysis/history')).data); }
    catch {} setHistLoading(false);
  };

  const handleTab = (t) => { setTab(t); if (t === 'history') loadHistory(); };
  const delScan = async (id) => {
    try { await api.delete(`/soil-analysis/${id}`); setHistory(h => h.filter(x => x._id !== id)); if (selHist?._id === id) setSelHist(null); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  const r = result?.result;
  const hcfg = r ? (HEALTH[r.soilHealth] || HEALTH.moderate) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-900 font-display flex items-center gap-2">
            <div className="w-9 h-9 bg-green-700 rounded-xl flex items-center justify-center"><Droplets className="w-5 h-5 text-white" /></div>
            Soil Health Analyser
          </h1>
          <p className="text-gray-500 text-sm mt-1">Enter NPK values or upload a soil image — get fertilizer & crop recommendations</p>
        </div>
        <span className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2 text-xs font-bold text-blue-700 w-fit">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />AI + Rule Engine
        </span>
      </div>

      <div className="flex bg-green-50 border border-green-100 rounded-2xl p-1 w-fit">
        {[['analyse', '🌱 Analyse Soil'], ['history', '📋 Reports']].map(([key, label]) => (
          <button key={key} onClick={() => handleTab(key)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === key ? 'bg-green-700 text-white shadow-sm' : 'text-gray-500 hover:text-green-700'}`}>
            {label}{key === 'history' && history.length > 0 && <span className="ml-1.5 bg-green-600 text-white text-xs w-5 h-5 rounded-full inline-flex items-center justify-center">{history.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'analyse' && (
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
              <p className="text-sm font-bold text-green-900 mb-3">Input Method</p>
              <div className="flex bg-green-50 border border-green-100 rounded-xl p-1">
                {[['manual', '📊 Manual Input'], ['image', '📷 Soil Image']].map(([key, label]) => (
                  <button key={key} onClick={() => setMethod(key)}
                    className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${method === key ? 'bg-green-700 text-white shadow-sm' : 'text-gray-500 hover:text-green-700'}`}>{label}</button>
                ))}
              </div>
            </div>

            {method === 'manual' && (
              <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm space-y-4">
                <p className="text-sm font-bold text-green-900 flex items-center gap-2"><FlaskConical className="w-4 h-4 text-green-600" />Soil Parameters</p>
                {[
                  { key: 'ph', label: 'pH Value', min: 0, max: 14, step: 0.1, unit: '', tip: 'Acidic (0–6) · Neutral (7) · Alkaline (8–14)' },
                  { key: 'nitrogen', label: 'Nitrogen (N)', min: 0, max: 100, step: 1, unit: 'kg/ha', tip: 'Low <30 · Medium 30–70 · High >70' },
                  { key: 'phosphorus', label: 'Phosphorus (P)', min: 0, max: 100, step: 1, unit: 'kg/ha', tip: 'Low <25 · Medium 25–60 · High >60' },
                  { key: 'potassium', label: 'Potassium (K)', min: 0, max: 100, step: 1, unit: 'kg/ha', tip: 'Low <30 · Medium 30–70 · High >70' },
                  { key: 'moisture', label: 'Moisture', min: 0, max: 100, step: 1, unit: '%', tip: 'Dry <25 · Optimal 30–70 · Wet >75' },
                ].map(({ key, label, min, max, step, unit, tip }) => (
                  <div key={key}>
                    <div className="flex justify-between mb-1">
                      <label className="text-xs font-bold text-gray-700">{label}</label>
                      <span className="text-xs font-black text-green-700">{form[key]} {unit}</span>
                    </div>
                    <input type="range" min={min} max={max} step={step} value={form[key]}
                      onChange={e => setForm({ ...form, [key]: parseFloat(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-green-600" />
                    <p className="text-xs text-gray-400 mt-0.5">{tip}</p>
                  </div>
                ))}
              </div>
            )}

            {method === 'image' && (
              <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                <label className="block text-sm font-bold text-green-900 mb-3 flex items-center gap-2"><Upload className="w-4 h-4 text-green-600" />Soil Image</label>
                {imgPreview ? (
                  <div className="relative rounded-xl overflow-hidden">
                    <img src={imgPreview} alt="Soil" className="w-full h-48 object-cover rounded-xl" />
                    <button onClick={() => { setImgFile(null); setImgPreview(null); }} className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-lg font-semibold">Change</button>
                  </div>
                ) : (
                  <div onDrop={e => { e.preventDefault(); setDragging(false); setImage(e.dataTransfer.files[0]); }}
                    onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
                    onClick={() => fileRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer transition-all ${dragging ? 'border-green-500 bg-green-50' : 'border-green-200 hover:border-green-400 hover:bg-green-50/50'}`}>
                    <Upload className="w-10 h-10 text-green-400 mb-3" />
                    <p className="font-bold text-green-900 text-sm">Drop soil image here</p>
                    <p className="text-gray-400 text-xs mt-1">JPG, PNG, WebP</p>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => setImage(e.target.files[0])} />
              </div>
            )}

            <button onClick={handleAnalyse} disabled={loading}
              className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-lg ${!loading ? 'bg-green-700 text-white hover:bg-green-800 hover:-translate-y-0.5' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
              {loading ? <><div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />Analysing...</> : <><Droplets className="w-5 h-5" />Analyse Soil</>}
            </button>
          </div>

          <div className="lg:col-span-3">
            {!result && !loading && (
              <div className="bg-white border border-green-100 rounded-2xl shadow-sm min-h-96 flex flex-col items-center justify-center text-center p-10">
                <div className="text-6xl mb-6">🌱</div>
                <h3 className="text-lg font-bold text-green-900 mb-2">Soil Analysis Ready</h3>
                <p className="text-gray-400 text-sm max-w-xs">Enter soil parameters or upload a soil image to get health status, fertilizer recommendations, and suitable crop suggestions.</p>
              </div>
            )}

            {loading && (
              <div className="bg-white border border-green-100 rounded-2xl shadow-sm p-10 flex flex-col items-center justify-center text-center min-h-96">
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-green-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-green-600 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center text-3xl">🌱</div>
                </div>
                <h3 className="text-lg font-bold text-green-900 mb-2">Analysing Soil...</h3>
                <p className="text-gray-400 text-sm">Processing soil composition and nutrient levels</p>
              </div>
            )}

            {result && r && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {/* Health card */}
                <div className={`rounded-2xl border-2 p-5 ${hcfg.bg} ${hcfg.border}`}>
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl ${hcfg.bg}`}>{hcfg.icon}</div>
                    <div className="flex-1">
                      <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Soil Health Report</p>
                      <h2 className={`text-2xl font-black capitalize ${hcfg.color}`}>{r.soilHealth}</h2>
                      <p className="text-sm text-gray-600 font-medium">Type: {r.soilType} · Score: <span className="font-black text-green-700">{r.overallScore}/100</span></p>
                    </div>
                  </div>
                  {/* Score bar */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-gray-500">Overall Health Score</span>
                      <span className={r.overallScore >= 70 ? 'text-green-700' : r.overallScore >= 40 ? 'text-yellow-700' : 'text-red-700'}>{r.overallScore}/100</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${r.overallScore}%` }} transition={{ duration: 1.2 }}
                        className={`h-full rounded-full ${r.overallScore >= 70 ? 'bg-green-500' : r.overallScore >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                    </div>
                  </div>
                  {r.warnings && r.warnings !== 'No critical issues — soil is in good condition' && (
                    <div className="mt-3 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
                      <p className="text-red-700 text-xs font-semibold flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5" />{r.warnings}</p>
                    </div>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2"><FlaskConical className="w-4 h-4 text-green-600" />⚗️ Nutrient Levels (NPK)</h3>
                    <div className="space-y-4">
                      <NBar label="Nitrogen (N)" level={r.nutrients?.nitrogen || 'medium'} />
                      <NBar label="Phosphorus (P)" level={r.nutrients?.phosphorus || 'medium'} />
                      <NBar label="Potassium (K)" level={r.nutrients?.potassium || 'medium'} />
                    </div>
                  </div>
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2"><Sprout className="w-4 h-4 text-green-600" />🌾 Best Crops for This Soil</h3>
                    <div className="flex flex-wrap gap-2">
                      {(r.suitableCrops || []).map((crop, i) => (
                        <span key={i} className="bg-green-50 border border-green-200 text-green-800 text-xs font-bold px-3 py-1.5 rounded-full">{crop}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><FlaskConical className="w-4 h-4 text-blue-600" />💊 Fertilizer</h3>
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                      <p className="font-black text-blue-900">{r.recommendedFertilizer}</p>
                      {r.quantity && <p className="text-blue-700 text-sm mt-1 font-semibold">📦 {r.quantity}</p>}
                    </div>
                  </div>
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><Droplets className="w-4 h-4 text-cyan-600" />💧 Irrigation</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{r.irrigationAdvice}</p>
                  </div>
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><Leaf className="w-4 h-4 text-green-600" />🌿 Organic Amendments</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{r.organicAmendments}</p>
                  </div>
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><Sun className="w-4 h-4 text-yellow-500" />⚖️ pH Advice</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{r.phAdvice}</p>
                  </div>
                </div>

                <button onClick={() => { setResult(null); setImgFile(null); setImgPreview(null); }} className="btn-outline w-full justify-center py-3">
                  <RefreshCw className="w-4 h-4" />Analyse Another Sample
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-5">
          {histLoading ? <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
            : history.length === 0 ? (
              <div className="text-center py-20 bg-white border border-green-100 rounded-2xl">
                <div className="text-5xl mb-4">🌱</div>
                <h3 className="text-lg font-bold text-gray-500 mb-2">No soil reports yet</h3>
                <button onClick={() => handleTab('analyse')} className="btn-primary text-sm mt-2"><Droplets className="w-4 h-4" />Analyse Soil</button>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 gap-5">
                <div className="lg:col-span-1 space-y-3">
                  <p className="font-bold text-green-900 text-sm">Saved Reports ({history.length})</p>
                  {history.map(scan => (
                    <div key={scan._id} onClick={() => setSelHist(selHist?._id === scan._id ? null : scan)}
                      className={`bg-white border-2 rounded-xl p-4 cursor-pointer transition-all ${selHist?._id === scan._id ? 'border-green-500 shadow-md' : 'border-green-100 hover:border-green-300'}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${HEALTH[scan.result?.soilHealth]?.bg || 'bg-green-50'}`}>{HEALTH[scan.result?.soilHealth]?.icon || '🌱'}</div>
                          <div>
                            <p className="font-bold text-green-900 text-sm capitalize">{scan.result?.soilHealth} Soil</p>
                            <p className="text-gray-400 text-xs capitalize">{scan.result?.soilType} · {scan.inputMethod}</p>
                            <p className="text-xs text-green-600 font-semibold">Score: {scan.result?.overallScore}/100</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <p className="text-xs text-gray-400">{new Date(scan.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                          <button onClick={e => { e.stopPropagation(); delScan(scan._id); }} className="p-1 hover:bg-red-50 rounded-lg"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-2">
                  <AnimatePresence mode="wait">
                    {selHist ? (
                      <motion.div key={selHist._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="bg-white border border-green-100 rounded-2xl p-6 shadow-sm space-y-4">
                        <div>
                          <p className="text-xs text-gray-400">{new Date(selHist.createdAt).toLocaleString('en-IN')}</p>
                          <h2 className="text-xl font-bold text-green-900 capitalize">{selHist.result?.soilHealth} Soil — {selHist.result?.soilType}</h2>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <NBar label="N" level={selHist.result?.nutrients?.nitrogen || 'medium'} />
                          <NBar label="P" level={selHist.result?.nutrients?.phosphorus || 'medium'} />
                          <NBar label="K" level={selHist.result?.nutrients?.potassium || 'medium'} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {[{ l: 'Health', v: selHist.result?.soilHealth, bg: 'bg-green-50' }, { l: 'Score', v: `${selHist.result?.overallScore}/100`, bg: 'bg-blue-50' }, { l: 'Fertilizer', v: selHist.result?.recommendedFertilizer, bg: 'bg-purple-50' }, { l: 'Qty', v: selHist.result?.quantity, bg: 'bg-yellow-50' }].map((item, i) => (
                            <div key={i} className={`${item.bg} rounded-xl p-3`}><p className="text-xs text-gray-500 mb-1">{item.l}</p><p className="font-bold text-green-900 text-xs capitalize">{item.v}</p></div>
                          ))}
                        </div>
                        <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                          <p className="text-xs font-bold text-green-700 mb-2">🌾 Suitable Crops</p>
                          <div className="flex flex-wrap gap-1.5">
                            {selHist.result?.suitableCrops?.map((c, i) => <span key={i} className="bg-white border border-green-200 text-green-800 text-xs font-semibold px-2.5 py-1 rounded-full">{c}</span>)}
                          </div>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-xl">
                          <p className="text-xs font-bold text-gray-600 mb-1">💧 Irrigation Advice</p>
                          <p className="text-gray-700 text-xs">{selHist.result?.irrigationAdvice}</p>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="bg-white border border-green-100 rounded-2xl p-10 flex flex-col items-center justify-center text-center min-h-64">
                        <div className="text-4xl mb-4">📋</div>
                        <p className="text-gray-400 font-medium text-sm">Select a report to view details</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
