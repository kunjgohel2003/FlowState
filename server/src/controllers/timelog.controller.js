import { TimeLog } from '../models/TimeLog.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listTimeLogs = asyncHandler(async (req, res) => {
  const logs = await TimeLog.find({
    workspace: req.workspace._id,
    user: req.user._id,
  })
    .populate('task', 'ticketId title')
    .populate('project', 'name color')
    .sort({ createdAt: -1 })
    .limit(50);

  res.status(200).json({ success: true, data: logs });
});

export const createTimeLog = asyncHandler(async (req, res) => {
  const { taskId, projectId, durationSec, startedAt, endedAt } = req.body;

  const log = await TimeLog.create({
    workspace: req.workspace._id,
    user: req.user._id,
    task: taskId,
    project: projectId,
    durationSec,
    startedAt: startedAt ? new Date(startedAt) : new Date(),
    endedAt: endedAt ? new Date(endedAt) : new Date(),
  });

  await log.populate([
    { path: 'task', select: 'ticketId title' },
    { path: 'project', select: 'name color' },
  ]);

  res.status(201).json({ success: true, data: log });
});

export const deleteTimeLog = asyncHandler(async (req, res) => {
  const log = await TimeLog.findOneAndDelete({
    _id: req.params.logId,
    workspace: req.workspace._id,
    user: req.user._id,
  });

  if (!log) {
    throw new AppError('Time log entry not found', 404);
  }

  res.status(200).json({ success: true, message: 'Time log deleted' });
});
