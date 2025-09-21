import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Video title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  videoUrl: {
    type: String,
    required: [true, 'Video URL is required']
  },
  thumbnailUrl: {
    type: String,
    default: 'https://via.placeholder.com/320x180/4285f4/ffffff?text=Video+Thumbnail'
  },
  channelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel',
    required: true
  },
  uploader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  dislikes: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Gaming', 'Music', 'Education', 'Entertainment', 'Sports', 'Technology', 'News', 'Comedy', 'Lifestyle', 'Travel', 'Food', 'Science']
  },
  duration: {
    type: String,
    default: '0:00'
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for better query performance
videoSchema.index({ title: 'text', description: 'text', tags: 'text' });
videoSchema.index({ channelId: 1 });
videoSchema.index({ category: 1 });
videoSchema.index({ uploadDate: -1 });
videoSchema.index({ views: -1 });
videoSchema.index({ likes: -1 });

const Video = mongoose.model('Video', videoSchema);

export default Video;


