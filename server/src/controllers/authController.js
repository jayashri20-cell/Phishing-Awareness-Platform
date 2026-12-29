import User from '../models/User.js';
import UrlAnalysis from '../models/UrlAnalysis.js';
import EmailAnalysis from '../models/EmailAnalysis.js';
import QuizResult from '../models/QuizResult.js';
import { signAccessToken } from '../utils/token.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, organization, jobTitle } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      organization: organization ? String(organization).trim() : '',
      jobTitle: jobTitle ? String(jobTitle).trim() : '',
      lastLoginAt: new Date(),
    });

    const token = signAccessToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signAccessToken(user);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
};

export const logout = async (_req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully. Please clear your local session token.',
  });
};

export const getMe = async (req, res, next) => {
  try {
    const [urlCount, emailCount, quizCount] = await Promise.all([
      UrlAnalysis.countDocuments({ user: req.user._id }),
      EmailAnalysis.countDocuments({ user: req.user._id }),
      QuizResult.countDocuments({ user: req.user._id }),
    ]);

    return res.status(200).json({
      success: true,
      user: req.user.toSafeObject(),
      activitySummary: {
        urlCount,
        emailCount,
        quizCount,
      },
    });
  } catch (err) {
    return next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, organization, jobTitle, bio } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (organization !== undefined) updates.organization = String(organization).trim();
    if (jobTitle !== undefined) updates.jobTitle = String(jobTitle).trim();
    if (bio !== undefined) updates.bio = String(bio).trim();

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password +passwordChangedAt');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from your current password.',
      });
    }

    user.password = newPassword;
    await user.save();

    const token = signAccessToken(user);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
};
