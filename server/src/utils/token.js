import jwt from 'jsonwebtoken';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be set to a strong secret (at least 16 chars) in production.');
    }
    return 'dev_only_insecure_fallback_change_me_in_env';
  }
  return secret;
};

export const signAccessToken = (user) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      expiresIn,
      issuer: 'phishing-awareness-platform',
    }
  );
};

export const verifyAccessToken = (token) =>
  jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: 'phishing-awareness-platform',
  });
