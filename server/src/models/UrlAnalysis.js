import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    category: { type: String, required: true },
    severity: {
      type: String,
      enum: ['info', 'low', 'medium', 'high', 'critical'],
      required: true,
    },
    score: { type: Number, required: true, min: 0, max: 100 },
    title: { type: String, required: true },
    description: { type: String, required: true },
    evidence: { type: String, default: '' },
  },
  { _id: false }
);

const urlAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalUrl: {
      type: String,
      required: true,
      maxlength: 2048,
    },
    normalizedUrl: {
      type: String,
      default: '',
      maxlength: 2048,
    },
    protocol: {
      type: String,
      default: '',
    },
    domain: {
      type: String,
      default: '',
      index: true,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['safe', 'low', 'suspicious', 'high'],
      required: true,
      index: true,
    },
    verdict: {
      type: String,
      required: true,
    },
    findings: {
      type: [findingSchema],
      default: [],
    },
    recommendations: {
      type: [String],
      default: [],
    },
    metadata: {
      urlLength: { type: Number, default: 0 },
      subdomainCount: { type: Number, default: 0 },
      hasIpAddress: { type: Boolean, default: false },
      isShortener: { type: Boolean, default: false },
      hasMisleadingChars: { type: Boolean, default: false },
      usesHttps: { type: Boolean, default: false },
      port: { type: String, default: '' },
      tld: { type: String, default: '' },
      pathLength: { type: Number, default: 0 },
      queryParamCount: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    collection: 'url_analyses',
  }
);

urlAnalysisSchema.index({ user: 1, createdAt: -1 });

const UrlAnalysis = mongoose.model('UrlAnalysis', urlAnalysisSchema);
export default UrlAnalysis;
