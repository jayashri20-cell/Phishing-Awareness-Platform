import EmailAnalysis from '../models/EmailAnalysis.js';
import { analyzeEmail } from '../utils/emailAnalyzer.js';

export const checkEmail = async (req, res, next) => {
  try {
    const { subject, sender, content } = req.body;
    const analysis = analyzeEmail({ subject, sender, content });

    const saved = await EmailAnalysis.create({
      user: req.user._id,
      ...analysis,
    });

    return res.status(201).json({
      success: true,
      message: 'Email content analyzed successfully.',
      analysis: saved,
    });
  } catch (err) {
    return next(err);
  }
};

export const getEmailAnalyses = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };
    if (req.query.riskLevel && ['safe', 'low', 'suspicious', 'high'].includes(req.query.riskLevel)) {
      filter.riskLevel = req.query.riskLevel;
    }

    const [items, total] = await Promise.all([
      EmailAnalysis.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      EmailAnalysis.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    return next(err);
  }
};

export const getEmailAnalysisById = async (req, res, next) => {
  try {
    const analysis = await EmailAnalysis.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Email analysis record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      analysis,
    });
  } catch (err) {
    return next(err);
  }
};

export const deleteEmailAnalysis = async (req, res, next) => {
  try {
    const deleted = await EmailAnalysis.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Email analysis record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Email analysis deleted.',
    });
  } catch (err) {
    return next(err);
  }
};
