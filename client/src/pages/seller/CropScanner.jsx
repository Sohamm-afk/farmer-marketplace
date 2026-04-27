import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Scan, Leaf, AlertTriangle, CheckCircle, XCircle, ShieldCheck, FlaskConical, Sprout, Info, RefreshCw, History, BarChart2, Trash2, Camera, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const CROPS = ['Tomato','Potato','Wheat','Rice','Maize','Mango','Banana','Cotton','Soybean','Groundnut','Onion','Garlic','Broccoli','Spinach','Chilli','Sugarcane','Turmeric','Ginger','Coriander','Grapes','Apple','Other'];
const SEV = { none:{label:'None',color:'text-green-700',bg:'bg-green-50',dot:'bg-green-500'}, low:{label:'Low',color:'text-yellow-700',bg:'bg-yellow-50',dot:'bg-yellow-500'}, medium:{label:'Medium',color:'text-orange-700',bg:'bg-orange-50',dot:'bg-orange-500'}, high:{label:'High',color:'text-red-700',bg:'bg-red-50',dot:'bg-red-500'}, critical:{label:'Critical',color:'text-red-900',bg:'bg-red-100',dot:'bg-red-700'} };
const STEPS = ['Uploading image...','Analysing leaf structure...','Detecting disease patterns...','Generating treatment plan...','Finalising report...'];

export default function CropScanner() {
  const [tab, setTab] = useState('scan');
  const [cropType, setCropType] = useState('Tomato');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [history, setHistory] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState(null);
  const fileRef = useRef(null);
  const camRef = useRef(null);

  const setFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please upload an image file'); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleDrop = useCallback((e) => { e.preventDefault(); setDragging(false); setFile(e.dataTransfer.files[0]); }, []);

  const handleAnalyse = async () => {
    if (!imageFile) { toast.error('Please upload a crop leaf image first'); return; }
    setLoading(true); setResult(null); setStep(0);
    const iv = setInterval(() => setStep(s => Math.min(s + 1, STEPS.length - 1)), 700);
    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      fd.append('cropType', cropType);
      const { data } = await api.post('/crop-scan/analyse', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      clearInterval(iv);
      setResult(data.scan);
      setIsDemo(data.demo);
      if (data.demo) toast('Demo mode — add GEMINI_API_KEY to server/.env for real AI', { icon: '⚠️', duration: 5000 });
      else toast.success('Analysis complete!');
    } catch (err) {
      clearInterval(iv);
      const msg = err.response?.data?.message || 'Analysis failed. Please try again.';
      toast.error(msg);
    }
    setLoading(false);
  };

  const reset = () => { setImageFile(null); setImagePreview(null); setResult(null); if (fileRef.current) fileRef.current.value = ''; };

  const loadHistory = async () => {
    setHistLoading(true);
    try {
      const [h, s] = await Promise.all([api.get('/crop-scan/history'), api.get('/crop-scan/stats')]);
      setHistory(h.data); setStats(s.data);
    } catch {}
    setHistLoading(false);
  };

  const handleTab = (t) => { setTab(t); if (t === 'history') loadHistory(); };

  const delScan = async (id) => {
    try { await api.delete(`/crop-scan/${id}`); setHistory(h => h.filter(x => x._id !== id)); if (selected?._id === id) setSelected(null); toast.success('Deleted'); }
    catch { toast.error('Delete failed'); }
  };

  const r = result?.result;
  const sev = r ? (SEV[r.severity] || SEV.none) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-900 font-display flex items-center gap-2">
            <div className="w-9 h-9 bg-green-700 rounded-xl flex items-center justify-center"><Scan className="w-5 h-5 text-white" /></div>
            AI Crop Disease Scanner
          </h1>
          <p className="text-gray-500 text-sm mt-1">Upload a leaf photo — instantly get disease diagnosis & treatment plan</p>
        </div>
        <span className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-xs font-bold text-green-700 w-fit">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />Gemini Vision AI
        </span>
      </div>

      {/* Tabs */}
      <div className="flex bg-green-50 border border-green-100 rounded-2xl p-1 w-fit">
        {[['scan', 'Scan Crop', Scan], ['history', 'History', History]].map(([key, label, Icon]) => (
          <button key={key} onClick={() => handleTab(key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === key ? 'bg-green-700 text-white shadow-sm' : 'text-gray-500 hover:text-green-700'}`}>
            <Icon className="w-4 h-4" />{label}
            {key === 'history' && history.length > 0 && <span className="bg-green-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{history.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'scan' && (
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
              <label className="block text-sm font-bold text-green-900 mb-3 flex items-center gap-2"><Sprout className="w-4 h-4 text-green-600" />Crop Type</label>
              <select value={cropType} onChange={e => setCropType(e.target.value)} className="input-field font-semibold">
                {CROPS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-bold text-green-900 flex items-center gap-2"><Upload className="w-4 h-4 text-green-600" />Upload Leaf Image</label>
                <button onClick={() => camRef.current?.click()} className="text-xs text-green-600 font-semibold hover:text-green-800 flex items-center gap-1"><Camera className="w-3.5 h-3.5" />Camera</button>
                <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => setFile(e.target.files[0])} />
              </div>

              {imagePreview ? (
                <div className="relative rounded-xl overflow-hidden">
                  <img src={imagePreview} alt="Crop" className="w-full h-52 object-cover rounded-xl" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="text-white text-xs font-bold bg-black/50 px-2 py-1 rounded-lg">{cropType}</span>
                    <button onClick={reset} className="bg-red-500 text-white text-xs px-3 py-1 rounded-lg font-semibold hover:bg-red-600 flex items-center gap-1"><RefreshCw className="w-3 h-3" />Change</button>
                  </div>
                </div>
              ) : (
                <div onDrop={handleDrop} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
                  onClick={() => fileRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl h-52 flex flex-col items-center justify-center cursor-pointer transition-all ${dragging ? 'border-green-500 bg-green-50 scale-[1.02]' : 'border-green-200 hover:border-green-400 hover:bg-green-50/50'}`}>
                  <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-3"><Upload className="w-7 h-7 text-green-600" /></div>
                  <p className="font-bold text-green-900 text-sm">Drag & drop or click to upload</p>
                  <p className="text-gray-400 text-xs mt-1">JPG, PNG, WebP · Max 20MB</p>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => setFile(e.target.files[0])} />
            </div>

            <button onClick={handleAnalyse} disabled={loading || !imageFile}
              className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-lg ${imageFile && !loading ? 'bg-green-700 text-white hover:bg-green-800 hover:-translate-y-0.5' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
              {loading ? <><div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />Analysing...</> : <><Scan className="w-5 h-5" />Analyse Crop</>}
            </button>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs">
              <p className="text-blue-800 font-bold mb-2 flex items-center gap-1.5"><Info className="w-3.5 h-3.5" />Tips for Best Results</p>
              <ul className="text-blue-600 space-y-1">
                {['Close-up of one affected leaf', 'Natural daylight, no flash', 'Focus on the diseased area', 'Avoid blurry or dark images'].map((t, i) => <li key={i}>• {t}</li>)}
              </ul>
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:col-span-3">
            {!result && !loading && (
              <div className="bg-white border border-green-100 rounded-2xl shadow-sm min-h-96 flex flex-col items-center justify-center text-center p-10">
                <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6"><Leaf className="w-12 h-12 text-green-300" /></div>
                <h3 className="text-lg font-bold text-green-900 mb-2">Ready to Detect</h3>
                <p className="text-gray-400 text-sm max-w-xs">Upload a crop leaf photo, select the crop type, and get an instant AI-powered disease diagnosis with treatment plan.</p>
              </div>
            )}

            {loading && (
              <div className="bg-white border border-green-100 rounded-2xl shadow-sm p-10 flex flex-col items-center justify-center text-center min-h-96">
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-green-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-green-600 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center text-3xl">🌿</div>
                </div>
                <h3 className="text-lg font-bold text-green-900 mb-1">Analysing {cropType} Leaf...</h3>
                <p className="text-gray-400 text-sm mb-6">AI is examining for disease patterns</p>
                <div className="w-full max-w-xs space-y-2">
                  {STEPS.map((s, i) => (
                    <div key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${i < step ? 'bg-green-100' : i === step ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                      <div className={`w-2 h-2 rounded-full ${i < step ? 'bg-green-500' : i === step ? 'bg-green-400 animate-pulse' : 'bg-gray-300'}`} />
                      <span className={`text-xs font-semibold ${i <= step ? 'text-green-700' : 'text-gray-400'}`}>{s}</span>
                      {i < step && <CheckCircle className="w-3.5 h-3.5 text-green-500 ml-auto" />}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result && r && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {isDemo && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <p className="text-amber-700 text-xs font-semibold">Demo mode — add <code className="bg-amber-100 px-1 rounded">GEMINI_API_KEY=your_key</code> to <code className="bg-amber-100 px-1 rounded">server/.env</code> for real AI</p>
                  </div>
                )}

                {/* Status banner */}
                <div className={`rounded-2xl border-2 p-5 ${r.status === 'healthy' ? 'bg-green-50 border-green-300' : r.severity === 'critical' || r.severity === 'high' ? 'bg-red-50 border-red-300' : 'bg-orange-50 border-orange-200'}`}>
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${r.status === 'healthy' ? 'bg-green-200' : 'bg-red-200'}`}>{r.status === 'healthy' ? '✅' : '🔴'}</div>
                    <div className="flex-1">
                      <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Diagnosis · {result.cropType}</p>
                      <h2 className="text-xl font-bold text-gray-900 leading-tight">{r.diseaseName}</h2>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${sev.bg} ${sev.color}`}>Severity: {sev.label}</span>
                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${r.status === 'healthy' ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{r.status === 'healthy' ? '✅ Healthy' : '⚠️ Diseased'}</span>
                      </div>
                    </div>
                    <div className={`shrink-0 text-center px-4 py-3 rounded-xl border-2 ${r.safeToSell ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'}`}>
                      {r.safeToSell ? <ShieldCheck className="w-6 h-6 text-green-600 mx-auto mb-1" /> : <XCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />}
                      <p className={`text-xs font-black ${r.safeToSell ? 'text-green-700' : 'text-red-700'}`}>{r.safeToSell ? 'Safe to Sell' : 'Do Not Sell'}</p>
                    </div>
                  </div>
                  {/* Confidence bar */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-gray-500">AI Confidence</span>
                      <span className={r.confidence >= 85 ? 'text-green-700' : r.confidence >= 70 ? 'text-yellow-700' : 'text-orange-700'}>{r.confidence}%</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${r.confidence}%` }} transition={{ duration: 1.2, ease: 'easeOut' }}
                        className={`h-full rounded-full ${r.confidence >= 85 ? 'bg-green-500' : r.confidence >= 70 ? 'bg-yellow-500' : 'bg-orange-500'}`} />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                  <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><Info className="w-4 h-4 text-green-600" />Description</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{r.description}</p>
                </div>

                {/* Treatments */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><Leaf className="w-4 h-4 text-green-600" />🌿 Organic Treatment</h3>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{r.organicTreatment}</p>
                  </div>
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><FlaskConical className="w-4 h-4 text-blue-600" />⚗️ Chemical Treatment</h3>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{r.chemicalTreatment}</p>
                  </div>
                </div>

                {r.prevention && (
                  <div className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-green-600" />🛡️ Prevention Tips</h3>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{r.prevention}</p>
                  </div>
                )}

                <div className={`rounded-2xl p-5 border ${r.safeToSell ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
                  <h3 className={`font-bold mb-2 flex items-center gap-2 ${r.safeToSell ? 'text-green-900' : 'text-amber-900'}`}>
                    {r.safeToSell ? <CheckCircle className="w-4 h-4 text-green-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}💡 Recommendations
                  </h3>
                  <p className={`text-sm leading-relaxed font-semibold ${r.safeToSell ? 'text-green-700' : 'text-amber-700'}`}>{r.recommendations}</p>
                </div>

                <div className="flex gap-3">
                  {r.safeToSell && <Link to="/seller/products/add" className="flex-1 btn-primary justify-center py-3.5"><Sprout className="w-4 h-4" />Add to My Products</Link>}
                  <button onClick={reset} className="flex-1 btn-outline justify-center py-3.5"><RefreshCw className="w-4 h-4" />Scan Another</button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-5">
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[{ l: 'Total Scans', v: stats.total, icon: Scan, c: 'text-green-600', bg: 'bg-green-50' },
                { l: 'Healthy', v: stats.healthy, icon: CheckCircle, c: 'text-green-600', bg: 'bg-green-50' },
                { l: 'Diseased', v: stats.diseased, icon: AlertTriangle, c: 'text-red-600', bg: 'bg-red-50' },
                { l: 'Avg Confidence', v: `${stats.avgConfidence}%`, icon: BarChart2, c: 'text-blue-600', bg: 'bg-blue-50' }
              ].map((s, i) => (
                <div key={i} className="stat-card flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.bg}`}><s.icon className={`w-5 h-5 ${s.c}`} /></div>
                  <div><p className="text-2xl font-bold text-green-900">{s.v}</p><p className="text-gray-500 text-xs">{s.l}</p></div>
                </div>
              ))}
            </div>
          )}

          {histLoading ? <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
            : history.length === 0 ? (
              <div className="text-center py-20 bg-white border border-green-100 rounded-2xl">
                <Scan className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-500 mb-2">No scans yet</h3>
                <button onClick={() => handleTab('scan')} className="btn-primary text-sm mt-2"><Scan className="w-4 h-4" />Start Scanning</button>
              </div>
            ) : (
              <div className="grid lg:grid-cols-5 gap-5">
                <div className="lg:col-span-2 space-y-3">
                  <p className="font-bold text-green-900 text-sm">All Scans ({history.length})</p>
                  {history.map(scan => (
                    <div key={scan._id} onClick={() => setSelected(selected?._id === scan._id ? null : scan)}
                      className={`bg-white border-2 rounded-xl p-4 cursor-pointer transition-all ${selected?._id === scan._id ? 'border-green-500 shadow-md' : 'border-green-100 hover:border-green-300'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${scan.result?.status === 'healthy' ? 'bg-green-100' : 'bg-red-100'}`}>{scan.result?.status === 'healthy' ? '✅' : '🔴'}</div>
                          <div className="min-w-0">
                            <p className="font-bold text-green-900 text-sm">{scan.cropType}</p>
                            <p className="text-gray-500 text-xs truncate">{scan.result?.diseaseName}</p>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${scan.result?.status === 'healthy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{scan.result?.confidence}% confidence</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <p className="text-xs text-gray-400">{new Date(scan.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                          <button onClick={e => { e.stopPropagation(); delScan(scan._id); }} className="p-1 hover:bg-red-50 rounded-lg"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-3">
                  <AnimatePresence mode="wait">
                    {selected ? (
                      <motion.div key={selected._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="bg-white border border-green-100 rounded-2xl p-6 shadow-sm space-y-4">
                        <div className="flex items-start justify-between">
                          <div><p className="text-xs text-gray-400">{new Date(selected.createdAt).toLocaleString('en-IN')}</p><h2 className="text-xl font-bold text-green-900">{selected.cropType}</h2></div>
                          <div className={`text-center px-3 py-2 rounded-xl border-2 ${selected.result?.safeToSell ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
                            {selected.result?.safeToSell ? <ShieldCheck className="w-5 h-5 text-green-600 mx-auto" /> : <XCircle className="w-5 h-5 text-red-600 mx-auto" />}
                            <p className={`text-xs font-black mt-0.5 ${selected.result?.safeToSell ? 'text-green-700' : 'text-red-700'}`}>{selected.result?.safeToSell ? 'Safe' : 'Unsafe'}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          {[{ l: 'Diagnosis', v: selected.result?.diseaseName }, { l: 'Confidence', v: `${selected.result?.confidence}%` }, { l: 'Severity', v: selected.result?.severity }].map((item, i) => (
                            <div key={i} className="bg-green-50 rounded-xl p-3"><p className="text-xs text-gray-500 mb-1">{item.l}</p><p className="font-bold text-green-900 text-xs truncate capitalize">{item.v}</p></div>
                          ))}
                        </div>
                        {[{ t: 'Description', c: selected.result?.description, bg: 'bg-gray-50' }, { t: '🌿 Organic Treatment', c: selected.result?.organicTreatment, bg: 'bg-green-50' }, { t: '⚗️ Chemical Treatment', c: selected.result?.chemicalTreatment, bg: 'bg-blue-50' }, { t: '💡 Recommendations', c: selected.result?.recommendations, bg: selected.result?.safeToSell ? 'bg-green-50' : 'bg-amber-50' }].map((s, i) => (
                          <div key={i} className={`p-4 rounded-xl ${s.bg}`}><p className="text-xs font-bold text-gray-600 mb-1">{s.t}</p><p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{s.c}</p></div>
                        ))}
                        {selected.result?.safeToSell && <Link to="/seller/products/add" className="btn-primary w-full justify-center"><Sprout className="w-4 h-4" />Add to Products</Link>}
                      </motion.div>
                    ) : (
                      <div className="bg-white border border-green-100 rounded-2xl p-10 flex flex-col items-center justify-center text-center min-h-64">
                        <Scan className="w-12 h-12 text-gray-200 mb-4" />
                        <p className="text-gray-400 font-medium text-sm">Select a scan to view details</p>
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
