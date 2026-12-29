import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: 100,
    },
    tag: {
      type: String,
      trim: true,
      default: 'Product',
    },
    color: {
      type: String,
      default: '#7c3aed',
    },
    status: {
      type: String,
      enum: ['Planning', 'Active', 'Review', 'Completed', 'Archived'],
      default: 'Active',
    },
    health: {
      type: String,
      enum: ['On track', 'At risk', 'On hold'],
      default: 'On track',
    },
    dueDate: {
      type: Date,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({ workspace: 1, status: 1 });

export const Project = mongoose.model('Project', projectSchema);
