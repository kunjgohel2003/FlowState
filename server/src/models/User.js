import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false,
    },
    roleTitle: {
      type: String,
      trim: true,
      default: 'Team Member',
    },
    avatarColor: {
      type: String,
      default: '#7c3aed',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    availability: {
      type: String,
      enum: ['Free', 'Busy', 'Away'],
      default: 'Free',
    },
    capacity: {
      type: Number,
      default: 10,
      min: 1,
      max: 50,
    },
    twoFactor: {
      type: Boolean,
      default: false,
    },
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system',
    },
    notifPrefs: {
      assignments: { type: Boolean, default: true },
      mentions: { type: Boolean, default: true },
      dueReminders: { type: Boolean, default: true },
    },
    passwordUpdatedAt: {
      type: Date,
      default: Date.now,
    },
    refreshTokenHash: {
      type: String,
      select: false,
    },
    prevRefreshTokenHash: {
      type: String,
      select: false,
    },
    prevRefreshTokenExpiresAt: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordUpdatedAt = new Date();
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);
