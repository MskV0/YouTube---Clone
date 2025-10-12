import Channel from '../models/Channel.js';
import Video from '../models/Video.js';
import User from '../models/User.js';
import { validationResult } from 'express-validator';

export const createChannel = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { channelName, description, channelBanner } = req.body;

    // Check if user already has a channel with this name
    const existingChannel = await Channel.findOne({
      channelName,
      owner: req.user._id
    });

    if (existingChannel) {
      return res.status(400).json({
        success: false,
        message: 'You already have a channel with this name'
      });
    }

    const channel = new Channel({
      channelName,
      description,
      channelBanner,
      owner: req.user._id
    });

    await channel.save();

    // Add channel to user's channels
    await User.findByIdAndUpdate(req.user._id, {
      $push: { channels: channel._id }
    });

    const populatedChannel = await Channel.findById(channel._id)
      .populate('owner', 'username avatar');

    res.status(201).json({
      success: true,
      message: 'Channel created successfully',
      data: { channel: populatedChannel }
    });
  } catch (error) {
    console.error('Create channel error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const getChannelById = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 12 } = req.query;
    const skip = (page - 1) * limit;

    const channel = await Channel.findById(id)
      .populate('owner', 'username avatar');

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    // Get channel videos
    const videos = await Video.find({ channelId: id, isPublic: true })
      .populate('uploader', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalVideos = await Video.countDocuments({ channelId: id, isPublic: true });

    res.json({
      success: true,
      data: {
        channel,
        videos,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalVideos / limit),
          totalVideos,
          hasNext: page * limit < totalVideos,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get channel error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const getUserChannels = async (req, res) => {
  try {
    const channels = await Channel.find({ owner: req.user._id })
      .populate('owner', 'username avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { channels }
    });
  } catch (error) {
    console.error('Get user channels error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const updateChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const { channelName, description, channelBanner } = req.body;

    const channel = await Channel.findById(id);
    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    // Check ownership
    if (channel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own channels'
      });
    }

    // Update fields
    if (channelName) channel.channelName = channelName;
    if (description) channel.description = description;
    if (channelBanner) channel.channelBanner = channelBanner;

    await channel.save();

    const updatedChannel = await Channel.findById(id)
      .populate('owner', 'username avatar');

    res.json({
      success: true,
      message: 'Channel updated successfully',
      data: { channel: updatedChannel }
    });
  } catch (error) {
    console.error('Update channel error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const deleteChannel = async (req, res) => {
  try {
    const { id } = req.params;

    const channel = await Channel.findById(id);
    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    // Check ownership
    if (channel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own channels'
      });
    }

    // Delete all videos in this channel
    const videos = await Video.find({ channelId: id });
    for (const video of videos) {
      // Delete all comments for each video
      await Comment.deleteMany({ videoId: video._id });
    }
    await Video.deleteMany({ channelId: id });

    // Remove channel from user's channels
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { channels: channel._id }
    });

    // Delete channel
    await Channel.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Channel deleted successfully'
    });
  } catch (error) {
    console.error('Delete channel error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const subscribeToChannel = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Debug logging
    console.log('Subscribe request - Channel ID:', id, 'Type:', typeof id);
    console.log('User ID:', req.user?._id, 'Type:', typeof req.user?._id);

    // Ensure id is a string
    const channelId = String(id);
    
    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    // Check if user is already subscribed
    const user = await User.findById(req.user._id);
    if (user.subscribedChannels.includes(channel._id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already subscribed to this channel'
      });
    }

    // Add to user's subscribed channels
    await User.findByIdAndUpdate(req.user._id, {
      $push: { subscribedChannels: channel._id }
    });

    // Increment subscriber count
    channel.subscribers += 1;
    await channel.save();

    res.json({
      success: true,
      message: 'Subscribed successfully',
      data: { subscribers: channel.subscribers }
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid channel ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};



