import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getRefreshCookieOptions,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    roleTitle: user.roleTitle,
    avatarColor: user.avatarColor,
    location: user.location,
    bio: user.bio,
    availability: user.availability,
    capacity: user.capacity,
    twoFactor: user.twoFactor,
    theme: user.theme,
    notifPrefs: user.notifPrefs,
    passwordUpdatedAt: user.passwordUpdatedAt,
    createdAt: user.createdAt,
  };
}

function makeSlug(name) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'workspace';
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}

async function issueAuthTokens(user, res, { preservePrev = false } = {}) {
  const accessToken = signAccessToken(user._id.toString());
  const refreshToken = signRefreshToken(user._id.toString());

  if (!preservePrev && user.refreshTokenHash) {
    user.prevRefreshTokenHash = user.refreshTokenHash;
  }
  if (user.prevRefreshTokenHash) {
    user.prevRefreshTokenExpiresAt = new Date(Date.now() + 30 * 1000);
  }
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  return accessToken;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, roleTitle, workspaceName } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    ...(roleTitle && { roleTitle }),
  });

  const wsName = workspaceName || `${name.split(' ')[0]}'s Workspace`;
  const workspace = await Workspace.create({
    name: wsName,
    slug: makeSlug(wsName),
    owner: user._id,
    members: [{ user: user._id, permission: 'Owner' }],
  });

  const accessToken = await issueAuthTokens(user, res);

  res.status(201).json({
    success: true,
    data: {
      user: sanitizeUser(user),
      workspaces: [workspace],
      accessToken,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = await issueAuthTokens(user, res);
  const workspaces = await Workspace.find({ 'members.user': user._id }).select(
    'name slug plan owner members'
  );

  res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(user),
      workspaces,
      accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    throw new AppError('Refresh token missing', 401);
  }

  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.sub).select(
    '+refreshTokenHash +prevRefreshTokenHash +prevRefreshTokenExpiresAt'
  );

  const incomingHash = hashToken(token);
  const matchesCurrent = Boolean(
    user?.refreshTokenHash && user.refreshTokenHash === incomingHash
  );
  const matchesGrace = Boolean(
    user?.prevRefreshTokenHash &&
      user.prevRefreshTokenHash === incomingHash &&
      user.prevRefreshTokenExpiresAt &&
      user.prevRefreshTokenExpiresAt > new Date()
  );

  if (!user || (!matchesCurrent && !matchesGrace)) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const accessToken = await issueAuthTokens(user, res, {
    preservePrev: matchesGrace && !matchesCurrent,
  });

  res.status(200).json({
    success: true,
    data: { accessToken },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      await User.findByIdAndUpdate(decoded.sub, {
        $unset: {
          refreshTokenHash: 1,
          prevRefreshTokenHash: 1,
          prevRefreshTokenExpiresAt: 1,
        },
      });
    } catch {
      // Ignore invalid token on logout; still clear cookie
    }
  }

  const { maxAge: _maxAge, ...clearOpts } = getRefreshCookieOptions();
  res.clearCookie('refreshToken', clearOpts);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const workspaces = await Workspace.find({ 'members.user': req.user._id }).select(
    'name slug plan owner members'
  );

  res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
      workspaces,
    },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = [
    'name',
    'roleTitle',
    'location',
    'bio',
    'availability',
    'twoFactor',
    'theme',
    'notifPrefs',
  ];
  const updates = {};
  for (const key of allowedFields) {
    if (req.body[key] !== undefined) {
      if (key === 'notifPrefs') {
        updates.notifPrefs = { ...req.user.notifPrefs?.toObject?.(), ...req.body.notifPrefs };
      } else {
        updates[key] = req.body[key];
      }
    }
  }

  const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: { user: sanitizeUser(updatedUser) },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect', 401);
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
});
