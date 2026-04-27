const mongoose = require('mongoose');
const soilScanSchema = new mongoose.Schema({
  seller:      { type: mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  sellerName:  String,
  inputMethod: { type:String, enum:['image','manual'], default:'manual' },
  cropType:    String,
  manualInput: {
    ph:         Number,
    nitrogen:   Number,
    phosphorus: Number,
    potassium:  Number,
    moisture:   Number,
  },
  result: {
    soilHealth:           String,
    soilType:             String,
    nutrients: {
      nitrogen:   String,
      phosphorus: String,
      potassium:  String,
    },
    recommendedFertilizer: String,
    quantity:              String,
    suitableCrops:        [String],
    warnings:             String,
    irrigationAdvice:     String,
    organicAmendments:    String,
    phAdvice:             String,
    overallScore:         Number,
  },
  createdAt: { type:Date, default:Date.now },
});
module.exports = mongoose.model('SoilScan', soilScanSchema);
