import { Notification } from '../models/Notification.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { Workspace } from '../models/Workspace.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listTasks = asyncHandler(async (req, res) => {
  const { projectId, status, priority, assignee, search, from, to, page = 1, limit = 100 } =
    req.query;

  const filter = { workspace: req.workspace._id };
  if (projectId) filter.project = projectId;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignee = assignee;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { ticketId: { $regex: search, $options: 'i' } },
    ];
  }
  if (from || to) {
    filter.dueDate = {};
    if (from) filter.dueDate.$gte = new Date(from);
    if (to) filter.dueDate.$lte = new Date(to);
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(200, Math.max(1, Number(limit) || 100));
  const skip = (pageNum - 1) * limitNum;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('project', 'name color tag')
      .populate('assignee', 'name email avatarColor')
      .populate('comments.author', 'name avatarColor')
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: tasks,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const createTask = asyncHandler(async (req, res) => {
  const {
    projectId,
    title,
    description,
    category,
    status,
    priority,
    assignee,
    dueDate,
    order,
    subtasks,
  } = req.body;

  const project = await Project.findOne({ _id: projectId, workspace: req.workspace._id });
  if (!project) {
    throw new AppError('Project not found in this workspace', 404);
  }

  // Atomically increment workspace ticket counter
  const ws = await Workspace.findByIdAndUpdate(
    req.workspace._id,
    { $inc: { nextTicketNumber: 1 } },
    { new: false }
  );
  const ticketNumber = ws?.nextTicketNumber || 101;
  const ticketId = `FS-${ticketNumber}`;

  const task = await Task.create({
    workspace: req.workspace._id,
    project: project._id,
    ticketId,
    title,
    description,
    category: category || project.tag,
    status,
    priority,
    assignee: assignee || null,
    dueDate: dueDate ? new Date(dueDate) : null,
    order: order ?? 0,
    subtasks: subtasks || [],
    createdBy: req.user._id,
  });

  if (assignee && assignee.toString() !== req.user._id.toString()) {
    await Notification.create({
      workspace: req.workspace._id,
      recipient: assignee,
      actor: req.user._id,
      title: `${req.user.name} assigned you “${title}”`,
      projectName: project.name,
      type: 'Mentions',
    });
  }

  await task.populate([
    { path: 'project', select: 'name color tag' },
    { path: 'assignee', select: 'name email avatarColor' },
  ]);

  res.status(201).json({ success: true, data: task });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.taskId,
    workspace: req.workspace._id,
  })
    .populate('project', 'name color tag')
    .populate('assignee', 'name email avatarColor')
    .populate('comments.author', 'name avatarColor');

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if ('dueDate' in updates) {
    updates.dueDate = updates.dueDate ? new Date(updates.dueDate) : null;
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.taskId, workspace: req.workspace._id },
    updates,
    { new: true, runValidators: true }
  )
    .populate('project', 'name color tag')
    .populate('assignee', 'name email avatarColor')
    .populate('comments.author', 'name avatarColor');

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.taskId,
    workspace: req.workspace._id,
  });

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({ success: true, message: 'Task deleted successfully' });
});

export const addComment = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.taskId,
    workspace: req.workspace._id,
  }).populate('project', 'name');

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  task.comments.push({
    author: req.user._id,
    text: req.body.text,
  });
  await task.save();

  if (task.assignee && task.assignee.toString() !== req.user._id.toString()) {
    await Notification.create({
      workspace: req.workspace._id,
      recipient: task.assignee,
      actor: req.user._id,
      title: `${req.user.name} commented on “${task.title}”`,
      projectName: task.project?.name || '',
      type: 'Mentions',
    });
  }

  await task.populate('comments.author', 'name avatarColor');
  res.status(201).json({ success: true, data: task.comments });
});
