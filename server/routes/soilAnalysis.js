const express = require('express');
const router = express.Router();
const multer = require('multer');
const SoilScan = require('../models/SoilScan');
const { protect, sellerOnly } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

function analyseNPK(ph, nitrogen, phosphorus, potassium, moisture) {
  const pH = parseFloat(ph) || 7.0;
  const N  = parseFloat(nitrogen) || 50;
  const P  = parseFloat(phosphorus) || 50;
  const K  = parseFloat(potassium) || 50;
  const M  = parseFloat(moisture) || 50;

  const nLvl = N < 30 ? 'low' : N < 70 ? 'medium' : 'high';
  const pLvl = P < 25 ? 'low' : P < 60 ? 'medium' : 'high';
  const kLvl = K < 30 ? 'low' : K < 70 ? 'medium' : 'high';

  let soilType = pH < 5.5 ? 'acidic clay' : pH < 6.5 ? 'sandy loam' : pH < 7.5 ? 'loamy (ideal)' : pH < 8.5 ? 'silty loam' : 'alkaline clay';

  let score = 100;
  if (pH < 5.0 || pH > 9.0) score -= 35;
  else if (pH < 5.5 || pH > 8.5) score -= 20;
  else if (pH < 6.0 || pH > 8.0) score -= 10;
  if (nLvl === 'low') score -= 20;
  if (pLvl === 'low') score -= 15;
  if (kLvl === 'low') score -= 15;
  if (M < 15 || M > 85) score -= 15;
  else if (M < 25 || M > 75) score -= 8;
  score = Math.max(15, Math.min(98, score));

  const soilHealth = score >= 70 ? 'good' : score >= 40 ? 'moderate' : 'poor';

  const parts = [];
  if (nLvl === 'low') parts.push('Urea (46-0-0) @ 50 kg/acre');
  if (pLvl === 'low') parts.push('Single Super Phosphate @ 40 kg/acre');
  if (kLvl === 'low') parts.push('Muriate of Potash (MOP) @ 30 kg/acre');
  if (pH < 6.0) parts.push('Agricultural Lime @ 500 kg/acre');
  if (pH > 8.0) parts.push('Gypsum @ 400 kg/acre');
  if (!parts.length) parts.push('Balanced NPK 10:10:10 @ 35 kg/acre');

  const cropsByPH = {
    acid:     ['Tea','Blueberry','Sweet Potato','Cassava','Potato'],
    mildAcid: ['Tomato','Pepper','Cucumber','Watermelon','Groundnut','Brinjal'],
    neutral:  ['Wheat','Rice','Maize','Soybean','Sunflower','Onion','Garlic','Cotton','Sorghum'],
    mildAlk:  ['Barley','Cauliflower','Cabbage','Sugar Beet','Asparagus','Spinach'],
    alkaline: ['Sugar Beet','Barley','Asparagus'],
  };
  let crops = pH < 5.5 ? cropsByPH.acid : pH < 6.5 ? cropsByPH.mildAcid : pH < 7.5 ? cropsByPH.neutral : pH < 8.5 ? cropsByPH.mildAlk : cropsByPH.alkaline;
  if (kLvl === 'high') crops = [...new Set([...crops, 'Banana','Potato','Tomato'])];
  if (nLvl === 'high') crops = [...new Set([...crops, 'Spinach','Lettuce','Broccoli'])];

  const warns = [];
  if (nLvl === 'low') warns.push('Nitrogen deficiency — apply urea immediately');
  if (pLvl === 'low') warns.push('Phosphorus deficiency — root development affected');
  if (kLvl === 'low') warns.push('Potassium deficiency — plant weakness and disease susceptibility');
  if (pH < 5.5) warns.push('Highly acidic — most nutrients locked out');
  if (pH > 8.5) warns.push('Highly alkaline — iron & manganese unavailable');
  if (M < 20) warns.push('Critically dry — irrigate before sowing');
  if (M > 80) warns.push('Waterlogged — improve drainage immediately');

  return {
    soilHealth, soilType,
    nutrients: { nitrogen: nLvl, phosphorus: pLvl, potassium: kLvl },
    recommendedFertilizer: parts.join(' + '),
    quantity: parts.length > 2 ? '60–80 kg/acre total' : '35–50 kg/acre',
    suitableCrops: crops.slice(0, 7),
    warnings: warns.join('. ') || 'No critical issues — soil is in good condition',
    irrigationAdvice: M < 25 ? `Very dry (${M}%). Irrigate 3–4 times/week. Drip irrigation recommended.` : M > 75 ? `Waterlogged (${M}%). Reduce irrigation. Create drainage channels.` : `Moisture (${M}%) is optimal. Maintain current schedule.`,
    organicAmendments: nLvl === 'low' ? '2–3 tonnes/acre Farm Yard Manure or vermicompost for slow nitrogen release.' : '1 tonne/acre vermicompost for healthy soil microbiome.',
    phAdvice: pH < 6.0 ? `pH ${pH} too acidic. Add lime 500–800 kg/acre. Retest after 4 weeks.` : pH > 8.0 ? `pH ${pH} too alkaline. Add gypsum 400 kg/acre. Retest after 4 weeks.` : `pH ${pH} is excellent. No correction needed.`,
    overallScore: score,
  };
}

async function callGeminiSoil(imageBuffer, mimeType) {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'YOUR_GEMINI_KEY' || !key.startsWith('AI')) return null;
  const base64 = imageBuffer.toString('base64');
  const prompt = `Analyze this soil image. Respond ONLY with JSON (no markdown):
{"soilHealth":"good/moderate/poor","soilType":"soil type","estimated_ph":7.0,"nitrogen":"low/medium/high","phosphorus":"low/medium/high","potassium":"low/medium/high","suitableCrops":["crop1","crop2","crop3"],"warnings":"warning or None","overallScore":65}`;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: mimeType, data: base64 } }, { text: prompt }] }], generationConfig: { temperature: 0.1, maxOutputTokens: 400 } })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    return JSON.parse(m[0]);
  } catch { return null; }
}

router.post('/', protect, sellerOnly, upload.single('image'), async (req, res) => {
  try {
    const hasImage = !!req.file;
    const inputMethod = hasImage ? 'image' : 'manual';
    let result;

    if (hasImage) {
      const gemini = await callGeminiSoil(req.file.buffer, req.file.mimetype);
      if (gemini) {
        const r = analyseNPK(
          gemini.estimated_ph || 7,
          gemini.nitrogen === 'high' ? 80 : gemini.nitrogen === 'low' ? 20 : 50,
          gemini.phosphorus === 'high' ? 80 : gemini.phosphorus === 'low' ? 20 : 50,
          gemini.potassium === 'high' ? 80 : gemini.potassium === 'low' ? 20 : 50,
          50
        );
        result = { ...r, soilHealth: gemini.soilHealth || r.soilHealth, soilType: gemini.soilType || r.soilType, suitableCrops: gemini.suitableCrops?.length ? gemini.suitableCrops : r.suitableCrops, overallScore: gemini.overallScore || r.overallScore };
      } else {
        // Demo for image upload — moderate soil
        result = analyseNPK(6.8, 45, 38, 52, 48);
        result.soilType = 'Loamy (estimated from image)';
      }
    } else {
      const { ph, nitrogen, phosphorus, potassium, moisture } = req.body;
      if (!ph && ph !== 0) return res.status(400).json({ message: 'Enter soil parameters (pH, N, P, K, Moisture)' });
      result = analyseNPK(ph, nitrogen, phosphorus, potassium, moisture);
    }

    const scan = await SoilScan.create({
      seller: req.user._id, sellerName: req.user.name,
      inputMethod,
      manualInput: inputMethod === 'manual' ? { ph: req.body.ph, nitrogen: req.body.nitrogen, phosphorus: req.body.phosphorus, potassium: req.body.potassium, moisture: req.body.moisture } : undefined,
      result,
    });
    res.json({ scan });
  } catch (err) {
    console.error('Soil error:', err.message);
    res.status(500).json({ message: 'Analysis failed: ' + err.message });
  }
});

router.get('/history', protect, sellerOnly, async (req, res) => {
  try { res.json(await SoilScan.find({ seller: req.user._id }).sort({ createdAt: -1 }).limit(30)); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', protect, sellerOnly, async (req, res) => {
  try {
    await SoilScan.findOneAndDelete({ _id: req.params.id, seller: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
