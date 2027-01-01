import { Notification } from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const { type } = req.query;
  const filter = {
    workspace: req.workspace._id,
    recipient: req.user._id,
  };
  if (type) filter.type = type;

  const notifications = await Notification.find(filter)
    .populate('actor', 'name avatarColor')
    .sort({ createdAt: -1 })
    .limit(50);

  res.status(200).json({ success: true, data: notifications });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { workspace: req.workspace._id, recipient: req.user._id, read: false },
    { read: true }
  );

  res.status(200).json({ success: true, message: 'All notifications marked as read' });
});

export const markOneRead = asyncHandler(async (req, res) => {
  const nextRead = typeof req.body?.read === 'boolean' ? req.body.read : true;
  const notification = await Notification.findOneAndUpdate(
    {
      _id: req.params.notificationId,
      workspace: req.workspace._id,
      recipient: req.user._id,
    },
    { read: nextRead },
    { new: true }
  );

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  res.status(200).json({ success: true, data: notification });
});

export const clearReadNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({
    workspace: req.workspace._id,
    recipient: req.user._id,
    read: true,
  });

  res.status(200).json({ success: true, message: 'Read notifications cleared' });
});
