import UrlAnalysis from '../models/UrlAnalysis.js';
import { analyzeUrl } from '../utils/urlAnalyzer.js';

export const checkUrl = async (req, res, next) => {
  try {
    const { url } = req.body;
    const analysis = analyzeUrl(url);

    const saved = await UrlAnalysis.create({
      user: req.user._id,
      ...analysis,
    });

    return res.status(201).json({
      success: true,
      message: 'URL analyzed safely using static pattern inspection.',
      analysis: saved,
    });
  } catch (err) {
    return next(err);
  }
};

export const getUrlAnalyses = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };
    if (req.query.riskLevel && ['safe', 'low', 'suspicious', 'high'].includes(req.query.riskLevel)) {
      filter.riskLevel = req.query.riskLevel;
    }

    const [items, total] = await Promise.all([
      UrlAnalysis.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      UrlAnalysis.countDocuments(filter),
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

export const getUrlAnalysisById = async (req, res, next) => {
  try {
    const analysis = await UrlAnalysis.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'URL analysis record not found.',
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

export const deleteUrlAnalysis = async (req, res, next) => {
  try {
    const deleted = await UrlAnalysis.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'URL analysis record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'URL analysis deleted.',
    });
  } catch (err) {
    return next(err);
  }
};
