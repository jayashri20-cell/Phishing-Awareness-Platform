import UrlAnalysis from '../models/UrlAnalysis.js';
import EmailAnalysis from '../models/EmailAnalysis.js';
import QuizResult from '../models/QuizResult.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const sevenDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      urlBreakdownAgg,
      emailBreakdownAgg,
      quizResults,
      recentUrls,
      recentEmails,
      urlTrendAgg,
      emailTrendAgg,
    ] = await Promise.all([
      UrlAnalysis.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
      ]),
      EmailAnalysis.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
      ]),
      QuizResult.find({ user: userId })
        .sort({ createdAt: -1 })
        .select('score totalQuestions percentage passed level durationSeconds createdAt'),
      UrlAnalysis.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(6)
        .select('originalUrl domain riskScore riskLevel createdAt'),
      EmailAnalysis.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(6)
        .select('subject sender riskScore riskLevel createdAt'),
      UrlAnalysis.aggregate([
        { $match: { user: userId, createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      EmailAnalysis.aggregate([
        { $match: { user: userId, createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const urlCounts = { safe: 0, low: 0, suspicious: 0, high: 0 };
    for (const row of urlBreakdownAgg) {
      if (row._id in urlCounts) urlCounts[row._id] = row.count;
    }

    const emailCounts = { safe: 0, low: 0, suspicious: 0, high: 0 };
    for (const row of emailBreakdownAgg) {
      if (row._id in emailCounts) emailCounts[row._id] = row.count;
    }

    const totalUrlsAnalyzed = urlCounts.safe + urlCounts.low + urlCounts.suspicious + urlCounts.high;
    const safeLookingUrls = urlCounts.safe + urlCounts.low;
    const suspiciousUrls = urlCounts.suspicious + urlCounts.high;

    const totalEmailsAnalyzed = emailCounts.safe + emailCounts.low + emailCounts.suspicious + emailCounts.high;
    const suspiciousEmails = emailCounts.suspicious + emailCounts.high;

    const totalQuizzes = quizResults.length;
    const bestQuizScore = totalQuizzes > 0 ? Math.max(...quizResults.map((q) => q.percentage)) : 0;
    const latestQuizScore = totalQuizzes > 0 ? quizResults[0].percentage : null;
    const avgQuizScore =
      totalQuizzes > 0
        ? Math.round(quizResults.reduce((sum, q) => sum + q.percentage, 0) / totalQuizzes)
        : 0;

    // Awareness progress score (0 - 100) weighted across quiz mastery and active tool usage
    const quizComponent = Math.min(60, Math.round(bestQuizScore * 0.6));
    const urlComponent = Math.min(20, totalUrlsAnalyzed * 4);
    const emailComponent = Math.min(20, totalEmailsAnalyzed * 5);
    const awarenessProgress = Math.min(100, quizComponent + urlComponent + emailComponent);

    let awarenessRank = 'New Recruit';
    if (awarenessProgress >= 85) awarenessRank = 'Cyber Guardian';
    else if (awarenessProgress >= 65) awarenessRank = 'Threat Analyst';
    else if (awarenessProgress >= 40) awarenessRank = 'Vigilant Defender';
    else if (awarenessProgress >= 15) awarenessRank = 'Security Learner';

    // 7-day trend array
    const urlTrendMap = new Map(urlTrendAgg.map((d) => [d._id, d.count]));
    const emailTrendMap = new Map(emailTrendAgg.map((d) => [d._id, d.count]));
    const activityTrend = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      activityTrend.push({
        date: key,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: label,
        urls: urlTrendMap.get(key) || 0,
        emails: emailTrendMap.get(key) || 0,
      });
    }

    // Unified recent activities feed (most recent 8 across URLs, Emails, Quizzes)
    const recentActivities = [
      ...recentUrls.map((u) => ({
        id: u._id,
        type: 'url',
        title: u.domain || u.originalUrl,
        subtitle: u.originalUrl,
        riskLevel: u.riskLevel,
        score: u.riskScore,
        createdAt: u.createdAt,
      })),
      ...recentEmails.map((e) => ({
        id: e._id,
        type: 'email',
        title: e.subject,
        subtitle: e.sender || 'Email Content Scan',
        riskLevel: e.riskLevel,
        score: e.riskScore,
        createdAt: e.createdAt,
      })),
      ...quizResults.slice(0, 5).map((q) => ({
        id: q._id,
        type: 'quiz',
        title: `Awareness Quiz (${q.score}/${q.totalQuestions})`,
        subtitle: q.level,
        riskLevel: q.passed ? 'safe' : 'suspicious',
        score: q.percentage,
        createdAt: q.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8);

    const quizHistory = quizResults
      .slice(0, 8)
      .reverse()
      .map((q, idx) => ({
        attempt: `#${Math.max(1, quizResults.length - quizResults.slice(0, 8).length + idx + 1)}`,
        percentage: q.percentage,
        score: q.score,
        total: q.totalQuestions,
        date: new Date(q.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      }));

    return res.status(200).json({
      success: true,
      stats: {
        totalUrlsAnalyzed,
        safeLookingUrls,
        suspiciousUrls,
        totalEmailsAnalyzed,
        suspiciousEmails,
        totalQuizzes,
        bestQuizScore,
        latestQuizScore,
        avgQuizScore,
        awarenessProgress,
        awarenessRank,
      },
      riskDistribution: [
        { name: 'Safe-Looking', value: urlCounts.safe, color: '#10b981' },
        { name: 'Low Risk', value: urlCounts.low, color: '#22d3ee' },
        { name: 'Suspicious', value: urlCounts.suspicious, color: '#f59e0b' },
        { name: 'High Risk', value: urlCounts.high, color: '#f43f5e' },
      ],
      emailRiskCounts: emailCounts,
      activityTrend,
      quizHistory,
      recentActivities,
      progressBreakdown: {
        quizMastery: quizComponent,
        quizMax: 60,
        urlChecks: urlComponent,
        urlMax: 20,
        emailChecks: emailComponent,
        emailMax: 20,
      },
    });
  } catch (err) {
    return next(err);
  }
};
