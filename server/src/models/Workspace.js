import mongoose from 'mongoose';

const workspaceMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    permission: {
      type: String,
      enum: ['Owner', 'Manager', 'Member', 'Viewer'],
      default: 'Member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Workspace name is required'],
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    plan: {
      type: String,
      enum: ['Free', 'Pro'],
      default: 'Free',
    },
    nextTicketNumber: {
      type: Number,
      default: 101,
    },
    rolePermissions: {
      type: [
        {
          role: { type: String, enum: ['Owner', 'Manager', 'Member', 'Viewer'], required: true },
          manageTeam: { type: Boolean, default: false },
          manageProjects: { type: Boolean, default: false },
          createTasks: { type: Boolean, default: false },
          fullEdit: { type: Boolean, default: false },
          billing: { type: Boolean, default: false },
        },
      ],
      default: [
        { role: 'Owner', manageTeam: true, manageProjects: true, createTasks: true, fullEdit: true, billing: true },
        { role: 'Manager', manageTeam: true, manageProjects: true, createTasks: true, fullEdit: true, billing: false },
        { role: 'Member', manageTeam: false, manageProjects: false, createTasks: true, fullEdit: true, billing: false },
        { role: 'Viewer', manageTeam: false, manageProjects: false, createTasks: false, fullEdit: false, billing: false },
      ],
    },
    members: [workspaceMemberSchema],
  },
  { timestamps: true }
);

workspaceSchema.index({ 'members.user': 1 });

export const Workspace = mongoose.model('Workspace', workspaceSchema);
