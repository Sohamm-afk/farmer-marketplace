const mongoose = require('mongoose');

const cropScanSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerName: { type: String },
  cropType: { type: String, required: true },
  imageUrl: { type: String },
  imageBase64: { type: String }, // store thumbnail
  result: {
    status: { type: String, enum: ['healthy', 'diseased', 'unknown'], default: 'unknown' },
    diseaseName: { type: String, default: '' },
    confidence: { type: Number, default: 0 },
    severity: { type: String, enum: ['none', 'low', 'medium', 'high', 'critical'], default: 'none' },
    description: { type: String, default: '' },
    organicTreatment: { type: String, default: '' },
    chemicalTreatment: { type: String, default: '' },
    safeToSell: { type: Boolean, default: false },
    recommendations: { type: String, default: '' },
  },
  rawResponse: { type: String }, // full Gemini response
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('CropScan', cropScanSchema);
