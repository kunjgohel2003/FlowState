import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listProjects = asyncHandler(async (req, res) => {
  const { status, health, search } = req.query;
  const filter = { workspace: req.workspace._id };

  if (status) filter.status = status;
  if (health) filter.health = health;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const projects = await Project.find(filter)
    .populate('members', 'name email avatarColor')
    .sort({ createdAt: -1 })
    .lean();

  const projectIds = projects.map((p) => p._id);
  const taskStats = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } },
      },
    },
  ]);

  const statsMap = new Map(taskStats.map((s) => [s._id.toString(), s]));

  const enriched = projects.map((p) => {
    const st = statsMap.get(p._id.toString()) || { total: 0, done: 0 };
    const progress = st.total > 0 ? Math.round((st.done / st.total) * 100) : 0;
    return {
      ...p,
      tasksCount: st.total,
      doneTasksCount: st.done,
      progress,
    };
  });

  res.status(200).json({ success: true, data: enriched });
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, tag, color, status, health, dueDate, members } = req.body;

  const project = await Project.create({
    workspace: req.workspace._id,
    name,
    tag,
    color,
    status,
    health,
    dueDate: dueDate ? new Date(dueDate) : undefined,
    members: members && members.length > 0 ? members : [req.user._id],
    createdBy: req.user._id,
  });

  await project.populate('members', 'name email avatarColor');

  res.status(201).json({
    success: true,
    data: { ...project.toObject(), tasksCount: 0, doneTasksCount: 0, progress: 0 },
  });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({
    _id: req.params.projectId,
    workspace: req.workspace._id,
  }).populate('members', 'name email avatarColor');

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const [total, done] = await Promise.all([
    Task.countDocuments({ project: project._id }),
    Task.countDocuments({ project: project._id, status: 'Done' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      ...project.toObject(),
      tasksCount: total,
      doneTasksCount: done,
      progress: total > 0 ? Math.round((done / total) * 100) : 0,
    },
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.dueDate) updates.dueDate = new Date(updates.dueDate);

  const project = await Project.findOneAndUpdate(
    { _id: req.params.projectId, workspace: req.workspace._id },
    updates,
    { new: true, runValidators: true }
  ).populate('members', 'name email avatarColor');

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  res.status(200).json({ success: true, data: project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({
    _id: req.params.projectId,
    workspace: req.workspace._id,
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  await Task.deleteMany({ project: project._id });

  res.status(200).json({
    success: true,
    message: 'Project and its tasks deleted successfully',
  });
});
