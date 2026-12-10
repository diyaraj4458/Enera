import User from '../models/User.js';

export const canonicalizeEmail = (email) => {
  const clean = String(email || '').trim().toLowerCase();
  const [local, domain] = clean.split('@');
  if (!domain) return clean;
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return `${local.replace(/\./g, '')}@gmail.com`;
  }
  return clean;
};

export const findUserByEmail = async (email, { includePassword = false } = {}) => {
  const clean = String(email || '').trim().toLowerCase();
  const buildQuery = (filter) =>
    includePassword ? User.findOne(filter).select('+password') : User.findOne(filter);

  const exact = await buildQuery({ email: clean });
  if (exact) return exact;

  const [local, domain] = clean.split('@');
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const bareLocal = local.replace(/\./g, '');
    if (bareLocal.length > 0 && bareLocal.length <= 64) {
      const escapedPattern = bareLocal
        .split('')
        .map((ch) => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('\\.?');
      const regex = new RegExp(`^${escapedPattern}@(gmail|googlemail)\\.com$`, 'i');
      return buildQuery({ email: regex });
    }
  }

  return null;
};
