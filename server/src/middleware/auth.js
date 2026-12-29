import User from '../models/User.js';
import { verifyAccessToken } from '../utils/token.js';

export const protect = async (req, res, next) => {
  try {
    let token = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in to continue.',
      });
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      const msg =
        err.name === 'TokenExpiredError'
          ? 'Your session has expired. Please log in again.'
          : 'Invalid authentication token. Please log in again.';
      return res.status(401).json({
        success: false,
        message: msg,
      });
    }

    const user = await User.findById(decoded.sub).select('+passwordChangedAt');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The account associated with this session no longer exists.',
      });
    }

    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        success: false,
        message: 'Your password was recently changed. Please log in again.',
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
};
