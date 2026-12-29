import UrlAnalysis from '../models/UrlAnalysis.js';
import EmailAnalysis from '../models/EmailAnalysis.js';
import QuizResult from '../models/QuizResult.js';

export const getHistory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const type = req.query.type || 'all'; // 'all' | 'url' | 'email' | 'quiz'
    const riskLevel = req.query.riskLevel || 'all';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : '';

    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = escapedSearch ? new RegExp(escapedSearch, 'i') : null;

    const validRisk = ['safe', 'low', 'suspicious', 'high'].includes(riskLevel);

    const urlFilter = { user: userId };
    if (validRisk) urlFilter.riskLevel = riskLevel;
    if (searchRegex) {
      urlFilter.$or = [{ originalUrl: searchRegex }, { domain: searchRegex }];
    }

    const emailFilter = { user: userId };
    if (validRisk) emailFilter.riskLevel = riskLevel;
    if (searchRegex) {
      emailFilter.$or = [{ subject: searchRegex }, { sender: searchRegex }, { contentPreview: searchRegex }];
    }

    const quizFilter = { user: userId };
    if (searchRegex) quizFilter.level = searchRegex;

    const [urls, emails, quizzes] = await Promise.all([
      type === 'all' || type === 'url'
        ? UrlAnalysis.find(urlFilter).sort({ createdAt: -1 }).limit(100)
        : Promise.resolve([]),
      type === 'all' || type === 'email'
        ? EmailAnalysis.find(emailFilter).sort({ createdAt: -1 }).limit(100)
        : Promise.resolve([]),
      type === 'all' || type === 'quiz'
        ? QuizResult.find(quizFilter).sort({ createdAt: -1 }).limit(50)
        : Promise.resolve([]),
    ]);

    return res.status(200).json({
      success: true,
      urls,
      emails,
      quizzes,
      counts: {
        urls: urls.length,
        emails: emails.length,
        quizzes: quizzes.length,
      },
    });
  } catch (err) {
    return next(err);
  }
};

export const deleteHistoryItem = async (req, res, next) => {
  try {
    const { type, id } = req.params;
    const userId = req.user._id;

    let deleted = null;
    if (type === 'url') {
      deleted = await UrlAnalysis.findOneAndDelete({ _id: id, user: userId });
    } else if (type === 'email') {
      deleted = await EmailAnalysis.findOneAndDelete({ _id: id, user: userId });
    } else if (type === 'quiz') {
      deleted = await QuizResult.findOneAndDelete({ _id: id, user: userId });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid history record type. Expected url, email, or quiz.',
      });
    }

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'History record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'History record deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
};
