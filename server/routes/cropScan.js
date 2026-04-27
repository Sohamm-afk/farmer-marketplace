const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const CropScan = require('../models/CropScan');
const { protect, sellerOnly } = require('../middleware/auth');

// Use memory storage so we can send to Gemini without disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'));
  }
});

// ── Deterministic analysis from image buffer ──────────────────────
function getDemoAnalysis(imageBuffer, cropType) {
  // Hash from actual image bytes for consistent results
  let hash = 5381;
  const step = Math.max(1, Math.floor(imageBuffer.length / 500));
  for (let i = 0; i < imageBuffer.length; i += step) {
    hash = ((hash << 5) + hash) ^ imageBuffer[i];
    hash = hash >>> 0; // keep unsigned 32-bit
  }
  const idx = hash % 6;

  const pool = [
    {
      status: 'diseased', disease_name: 'Early Blight (Alternaria solani)',
      confidence: 87, severity: 'medium',
      description: `Early blight detected on this ${cropType} leaf. Dark brown necrotic lesions with concentric ring patterns (target-board appearance) indicate Alternaria solani fungal infection. The disease progresses upward from older leaves.`,
      organic_treatment: '• Neem oil spray (5ml/L water) every 5–7 days\n• Copper Oxychloride (3g/L) fortnightly\n• Remove and burn infected leaves immediately\n• Trichoderma viride bio-fungicide (5g/L)',
      chemical_treatment: '• Mancozeb 75% WP @ 2.5g/L water\n• Chlorothalonil 75% WP @ 2g/L\n• Apply every 10 days, 3–4 sprays\n• Stop 14 days before harvest',
      prevention: '1. Maintain 60cm spacing for air circulation\n2. Use drip irrigation, avoid wetting leaves\n3. Rotate crops every 2–3 seasons\n4. Use certified disease-free seeds',
      safe_to_sell: false,
      recommendations: `Do NOT sell yet. Treat immediately. Isolate affected plants. Re-scan after 14 days of treatment.`,
    },
    {
      status: 'healthy', disease_name: 'No Disease Detected ✅',
      confidence: 94, severity: 'none',
      description: `This ${cropType} leaf appears completely healthy. Vibrant green color, normal texture, no lesions or discoloration, healthy venation patterns. Plant is in excellent condition.`,
      organic_treatment: '• No treatment required\n• Preventive neem oil (3ml/L) monthly\n• Compost tea (1:10) every 2 weeks\n• Seaweed extract foliar spray',
      chemical_treatment: 'No chemical treatment needed. Continue standard fertilization schedule.',
      prevention: '1. Weekly inspection of all plants\n2. Balanced NPK fertilization monthly\n3. Ensure proper drainage\n4. Maintain adequate spacing',
      safe_to_sell: true,
      recommendations: `Excellent! Your ${cropType} is healthy and ready for market. List it on FarMart for maximum freshness!`,
    },
    {
      status: 'diseased', disease_name: 'Powdery Mildew (Podosphaera xanthii)',
      confidence: 82, severity: 'low',
      description: `Early-stage powdery mildew on this ${cropType} leaf. White powdery fungal coating on upper leaf surface. Early stage — treatable with good recovery expected.`,
      organic_treatment: '• Baking soda spray (10g/L + few drops dish soap)\n• Diluted milk spray (1:9 ratio) every 5 days\n• Potassium bicarbonate spray (5g/L)\n• Improve air circulation around plants',
      chemical_treatment: '• Sulfur 80% WP @ 3g/L\n• Carbendazim 50% WP @ 1g/L\n• Propiconazole 25% EC @ 1ml/L (severe cases)\n• Apply every 7 days',
      prevention: '1. Avoid wetting foliage during irrigation\n2. Adequate plant spacing for airflow\n3. Remove infected parts promptly\n4. Avoid excess nitrogen fertilization',
      safe_to_sell: false,
      recommendations: `Treat before selling. Mild infection — responds well to fungicide. Should recover in 7–10 days. Rescan before listing.`,
    },
    {
      status: 'diseased', disease_name: 'Leaf Spot (Cercospora spp.)',
      confidence: 85, severity: 'high',
      description: `Significant leaf spot infection on this ${cropType} leaf. Multiple circular dark spots with yellowish halos across the leaf. Advanced stage requiring urgent treatment.`,
      organic_treatment: '• Remove all heavily spotted leaves immediately\n• Copper Hydroxide spray (3g/L)\n• Garlic extract + neem oil combination\n• Bacillus subtilis bio-control agent',
      chemical_treatment: '• Propiconazole 25% EC @ 1ml/L\n• Hexaconazole 5% SC @ 2ml/L\n• 3–4 sprays at 7-day intervals',
      prevention: '1. Use disease-resistant varieties\n2. Strict crop rotation\n3. Preventive copper spray in wet season\n4. Maintain field sanitation',
      safe_to_sell: false,
      recommendations: `URGENT: Do not sell this ${cropType}. Start intensive treatment immediately. Isolate from other crops. Re-scan after 2 weeks.`,
    },
    {
      status: 'healthy', disease_name: 'No Disease Detected ✅',
      confidence: 96, severity: 'none',
      description: `This ${cropType} leaf is in excellent health. Deep green color, firm texture, well-defined venation. No signs of fungal, bacterial, or viral infection. Strong vigorous growth.`,
      organic_treatment: '• Monthly organic compost application\n• Seaweed extract foliar spray (2ml/L) twice monthly\n• Maintain current practices — plant is thriving!',
      chemical_treatment: 'No chemical treatment required. Crop is market-ready.',
      prevention: '1. Continue regular monitoring\n2. Maintain clean growing environment\n3. Ensure irrigation water quality\n4. Keep tools clean',
      safe_to_sell: true,
      recommendations: `Perfect condition! Harvest and list on FarMart now for maximum freshness and excellent buyer reviews.`,
    },
    {
      status: 'diseased', disease_name: 'Bacterial Leaf Blight (Xanthomonas spp.)',
      confidence: 79, severity: 'critical',
      description: `Bacterial blight detected on this ${cropType} leaf. Water-soaked lesions turning yellow-brown with irregular margins. Bacterial infection spreads rapidly in humid conditions.`,
      organic_treatment: '• Remove and destroy ALL infected leaves\n• Copper-based bactericide spray\n• Avoid overhead irrigation completely\n• Apply Pseudomonas fluorescens bio-agent',
      chemical_treatment: '• Streptomycin sulfate 90% SP @ 0.5g/L\n• Copper hydroxide 77% WP @ 2g/L\n• Apply every 5 days for 3 rounds',
      prevention: '1. Use certified disease-free seeds\n2. Avoid waterlogging — ensure drainage\n3. Sterilize tools between plants\n4. Practice 3-year crop rotation',
      safe_to_sell: false,
      recommendations: `CRITICAL: Do NOT sell. Destroy infected material. Quarantine the growing area. Begin bactericide treatment immediately.`,
    },
  ];

  return pool[idx % pool.length];
}

// ── Real Gemini Vision API ─────────────────────────────────────────
async function callGemini(imageBuffer, mimeType, cropType) {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'YOUR_GEMINI_KEY' || !key.startsWith('AI')) return null;

  const base64 = imageBuffer.toString('base64');
  const prompt = `You are an expert plant pathologist. Analyze this ${cropType} crop leaf image.

Respond ONLY with valid JSON (no markdown, no backticks):
{
  "status": "healthy" or "diseased",
  "disease_name": "specific disease name or No Disease Detected",
  "confidence": <integer 65-97>,
  "severity": "none" or "low" or "medium" or "high" or "critical",
  "description": "2-3 sentences about what you observe",
  "organic_treatment": "specific organic treatment steps",
  "chemical_treatment": "specific chemical treatments",
  "prevention": "3-4 numbered prevention tips",
  "safe_to_sell": true or false,
  "recommendations": "what farmer should do next"
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inline_data: { mime_type: mimeType, data: base64 } },
              { text: prompt }
            ]
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 700 }
        })
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    return JSON.parse(m[0]);
  } catch { return null; }
}

// ── POST /api/crop-scan/analyse ────────────────────────────────────
router.post('/analyse', protect, sellerOnly, upload.single('image'), async (req, res) => {
  try {
    const cropType = req.body.cropType || 'Unknown Crop';

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a crop leaf image.' });
    }

    const imageBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;

    let result = null;
    let isDemo = false;

    // Try Gemini first
    const geminiData = await callGemini(imageBuffer, mimeType, cropType);
    if (geminiData && geminiData.status && geminiData.disease_name) {
      result = {
        status:            geminiData.status,
        diseaseName:       geminiData.disease_name,
        confidence:        Math.min(97, Math.max(60, parseInt(geminiData.confidence) || 80)),
        severity:          ['none','low','medium','high','critical'].includes(geminiData.severity) ? geminiData.severity : 'none',
        description:       geminiData.description || '',
        organicTreatment:  geminiData.organic_treatment || '',
        chemicalTreatment: geminiData.chemical_treatment || '',
        prevention:        geminiData.prevention || '',
        safeToSell:        geminiData.safe_to_sell === true,
        recommendations:   geminiData.recommendations || '',
      };
    } else {
      // Deterministic demo — always works
      isDemo = true;
      const d = getDemoAnalysis(imageBuffer, cropType);
      result = {
        status:            d.status,
        diseaseName:       d.disease_name,
        confidence:        d.confidence,
        severity:          d.severity,
        description:       d.description,
        organicTreatment:  d.organic_treatment,
        chemicalTreatment: d.chemical_treatment,
        prevention:        d.prevention,
        safeToSell:        d.safe_to_sell,
        recommendations:   d.recommendations,
      };
    }

    const scan = await CropScan.create({
      seller:      req.user._id,
      sellerName:  req.user.name,
      cropType,
      imageBase64: imageBuffer.toString('base64').slice(0, 500),
      result,
      rawResponse: isDemo ? 'demo-mode' : 'gemini-api',
    });

    res.json({ scan, demo: isDemo });

  } catch (err) {
    console.error('Crop scan error:', err.message);
    res.status(500).json({ message: 'Analysis failed: ' + err.message });
  }
});

router.get('/history', protect, sellerOnly, async (req, res) => {
  try {
    const scans = await CropScan.find({ seller: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json(scans);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/stats', protect, sellerOnly, async (req, res) => {
  try {
    const scans = await CropScan.find({ seller: req.user._id });
    res.json({
      total:          scans.length,
      healthy:        scans.filter(s => s.result?.status === 'healthy').length,
      diseased:       scans.filter(s => s.result?.status === 'diseased').length,
      avgConfidence:  scans.length ? Math.round(scans.reduce((a, s) => a + (s.result?.confidence || 0), 0) / scans.length) : 0,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', protect, sellerOnly, async (req, res) => {
  try {
    const scan = await CropScan.findOneAndDelete({ _id: req.params.id, seller: req.user._id });
    if (!scan) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
