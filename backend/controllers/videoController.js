import Video from '../models/Video.js';
import Channel from '../models/Channel.js';
import Comment from '../models/Comment.js';
import { validationResult } from 'express-validator';

export const getAllVideos = async (req, res) => {
  try {
    const { page = 1, limit = 12, category, search, sortBy = 'uploadDate' } = req.query;
    const skip = (page - 1) * limit;

    // Build query
    let query = { isPublic: true };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    let sort = {};
    switch (sortBy) {
      case 'views':
        sort = { views: -1 };
        break;
      case 'likes':
        sort = { likes: -1 };
        break;
      case 'uploadDate':
      default:
        sort = { createdAt: -1 };
        break;
    }

    const videos = await Video.find(query)
      .populate('channelId', 'channelName subscribers')
      .populate('uploader', 'username avatar')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Video.countDocuments(query);

    res.json({
      success: true,
      data: {
        videos,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalVideos: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get videos error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const getVideoById = async (req, res) => {
  try {
    const { id } = req.params;

    const video = await Video.findById(id)
      .populate('channelId', 'channelName subscribers owner')
      .populate('uploader', 'username avatar');

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Increment view count
    video.views += 1;
    await video.save();

    res.json({
      success: true,
      data: { video }
    });
  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const createVideo = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, videoUrl, thumbnailUrl, category, tags, channelId } = req.body;

    // Verify channel ownership
    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }

    if (channel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only upload videos to your own channels'
      });
    }

    const video = new Video({
      title,
      description,
      videoUrl,
      thumbnailUrl,
      category,
      tags: tags || [],
      channelId,
      uploader: req.user._id
    });

    await video.save();

    // Add video to channel
    channel.videos.push(video._id);
    await channel.save();

    const populatedVideo = await Video.findById(video._id)
      .populate('channelId', 'channelName subscribers')
      .populate('uploader', 'username avatar');

    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      data: { video: populatedVideo }
    });
  } catch (error) {
    console.error('Create video error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, tags, isPublic } = req.body;

    const video = await Video.findById(id);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check ownership
    if (video.uploader.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own videos'
      });
    }

    // Update fields
    if (title) video.title = title;
    if (description) video.description = description;
    if (category) video.category = category;
    if (tags) video.tags = tags;
    if (typeof isPublic === 'boolean') video.isPublic = isPublic;

    await video.save();

    const updatedVideo = await Video.findById(id)
      .populate('channelId', 'channelName subscribers')
      .populate('uploader', 'username avatar');

    res.json({
      success: true,
      message: 'Video updated successfully',
      data: { video: updatedVideo }
    });
  } catch (error) {
    console.error('Update video error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;

    const video = await Video.findById(id);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Check ownership
    if (video.uploader.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own videos'
      });
    }

    // Remove video from channel
    await Channel.findByIdAndUpdate(video.channelId, {
      $pull: { videos: video._id }
    });

    // Delete all comments for this video
    await Comment.deleteMany({ videoId: video._id });

    // Delete video
    await Video.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Video deleted successfully'
    });
  } catch (error) {
    console.error('Delete video error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export const likeVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'like' or 'dislike'

    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const video = await Video.findById(id);
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Initialize likes/dislikes if they don't exist
    if (typeof video.likes !== 'number') video.likes = 0;
    if (typeof video.dislikes !== 'number') video.dislikes = 0;

    if (action === 'like') {
      video.likes += 1;
    } else if (action === 'dislike') {
      video.dislikes += 1;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "like" or "dislike"'
      });
    }

    await video.save();

    res.json({
      success: true,
      message: `Video ${action}d successfully`,
      data: { likes: video.likes, dislikes: video.dislikes }
    });
  } catch (error) {
    console.error('Like video error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};



