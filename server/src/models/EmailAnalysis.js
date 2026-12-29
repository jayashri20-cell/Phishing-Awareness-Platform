import mongoose from 'mongoose';

const emailFindingSchema = new mongoose.Schema(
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

const detectedUrlSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    domain: { type: String, default: '' },
    riskScore: { type: Number, required: true, min: 0, max: 100 },
    riskLevel: {
      type: String,
      enum: ['safe', 'low', 'suspicious', 'high'],
      required: true,
    },
    reasons: { type: [String], default: [] },
  },
  { _id: false }
);

const detectedPhraseSchema = new mongoose.Schema(
  {
    phrase: { type: String, required: true },
    category: { type: String, required: true },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true,
    },
    explanation: { type: String, required: true },
  },
  { _id: false }
);

const emailAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '(No subject provided)',
    },
    sender: {
      type: String,
      trim: true,
      maxlength: 254,
      default: '',
    },
    contentPreview: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    contentLength: {
      type: Number,
      default: 0,
    },
    contentHash: {
      type: String,
      required: true,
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
      type: [emailFindingSchema],
      default: [],
    },
    detectedPhrases: {
      type: [detectedPhraseSchema],
      default: [],
    },
    detectedUrls: {
      type: [detectedUrlSchema],
      default: [],
    },
    categoryCounts: {
      urgency: { type: Number, default: 0 },
      credentials: { type: Number, default: 0 },
      threats: { type: Number, default: 0 },
      financial: { type: Number, default: 0 },
      genericGreeting: { type: Number, default: 0 },
      attachments: { type: Number, default: 0 },
      suspiciousLinks: { type: Number, default: 0 },
    },
    recommendations: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'email_analyses',
  }
);

emailAnalysisSchema.index({ user: 1, createdAt: -1 });

const EmailAnalysis = mongoose.model('EmailAnalysis', emailAnalysisSchema);
export default EmailAnalysis;
