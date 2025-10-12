import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { channelsAPI, videosAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Upload, 
  Users, 
  Calendar,
  Settings
} from 'lucide-react';
import VideoCard from '../components/VideoCard';
import './Channel.css';

const Channel = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showUploadVideo, setShowUploadVideo] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  // Form states
  const [channelForm, setChannelForm] = useState({
    channelName: '',
    description: '',
    channelBanner: ''
  });
  const [videoForm, setVideoForm] = useState({
    title: '',
    description: '',
    videoUrl: '',
    thumbnailUrl: '',
    category: 'Entertainment',
    tags: ''
  });

  useEffect(() => {
    if (id) {
      fetchChannel();
    } else if (isAuthenticated) {
      fetchUserChannels();
    }
  }, [id, isAuthenticated]);

  const fetchChannel = async () => {
    try {
      setLoading(true);
      const response = await channelsAPI.getChannelById(id);
      const { channel: channelData, videos: channelVideos } = response.data.data;
      setChannel(channelData);
      setVideos(channelVideos);
      
      // Check if user is subscribed to this channel
      if (isAuthenticated && user?.subscribedChannels) {
        const subscribed = user.subscribedChannels.some(
          subChannel => subChannel._id === channelData._id || subChannel === channelData._id
        );
        setIsSubscribed(subscribed);
      }
    } catch (err) {
      setError('Failed to load channel');
      console.error('Error fetching channel:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserChannels = async () => {
    try {
      setLoading(true);
      const response = await channelsAPI.getUserChannels();
      const channels = response.data.data.channels;
      if (channels.length > 0) {
        setChannel(channels[0]);
        // Fetch videos for the first channel
        const videoResponse = await channelsAPI.getChannelById(channels[0]._id);
        setVideos(videoResponse.data.data.videos);
      }
    } catch (err) {
      console.error('Error fetching user channels:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    try {
      const response = await channelsAPI.createChannel(channelForm);
      setChannel(response.data.data.channel);
      setShowCreateChannel(false);
      setChannelForm({ channelName: '', description: '', channelBanner: '' });
    } catch (err) {
      console.error('Error creating channel:', err);
    }
  };

  const handleUploadVideo = async (e) => {
    e.preventDefault();
    if (!channel) return;

    try {
      const videoData = {
        ...videoForm,
        channelId: channel._id,
        tags: videoForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      };
      
      const response = await videosAPI.createVideo(videoData);
      setVideos(prev => [response.data.data.video, ...prev]);
      setShowUploadVideo(false);
      setVideoForm({
        title: '',
        description: '',
        videoUrl: '',
        thumbnailUrl: '',
        category: 'Entertainment',
        tags: ''
      });
    } catch (err) {
      console.error('Error uploading video:', err);
    }
  };

  const handleEditVideo = async (videoId, updatedData) => {
    try {
      const response = await videosAPI.updateVideo(videoId, updatedData);
      setVideos(prev => prev.map(video => 
        video._id === videoId ? response.data.data.video : video
      ));
      setEditingVideo(null);
    } catch (err) {
      console.error('Error updating video:', err);
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;

    try {
      await videosAPI.deleteVideo(videoId);
      setVideos(prev => prev.filter(video => video._id !== videoId));
    } catch (err) {
      console.error('Error deleting video:', err);
    }
  };

  const handleSubscribe = async () => {
    if (!isAuthenticated) {
      alert('Please sign in to subscribe to channels');
      return;
    }

    if (isOwner) {
      alert('You cannot subscribe to your own channel');
      return;
    }

    try {
      setSubscribing(true);
      console.log('Channel ID before subscribe:', channel._id, typeof channel._id);
      // Ensure we have a valid string ID
      const channelIdStr = typeof channel._id === 'object' ? channel._id._id || channel._id.id : channel._id;
      console.log('Channel ID string:', channelIdStr);
      const response = await channelsAPI.subscribeToChannel(channelIdStr);
      const { subscribers } = response.data.data;
      
      setChannel(prev => ({
        ...prev,
        subscribers: typeof subscribers === 'number' ? subscribers : prev.subscribers + 1
      }));
      
      setIsSubscribed(true);
      
      // Update user context
      const { authAPI } = await import('../utils/api');
      const profileResp = await authAPI.getProfile();
      const freshUser = profileResp.data?.data?.user;
      if (freshUser) {
        const { updateUser } = useAuth();
        updateUser(freshUser);
      }
    } catch (err) {
      console.error('Error subscribing to channel:', err);
      alert('Failed to subscribe to channel');
    } finally {
      setSubscribing(false);
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  // if (loading) {
  //   return <LoadingSpinner message="Loading channel..." />;
  // }

  if (error) {
    return (
      <div className="error-container">
        <h2>Channel not found</h2>
        <p>The channel you're looking for doesn't exist.</p>
        <Link to="/" className="back-button">Back to Home</Link>
      </div>
    );
  }

  // If user has no channels and is authenticated, show create channel form
  if (!channel && isAuthenticated) {
    return (
      <div className="channel-page">
        <div className="no-channel">
          <h2>Create Your Channel</h2>
          <p>Start sharing your content with the world!</p>
          
          <form onSubmit={handleCreateChannel} className="channel-form">
            <div className="form-group">
              <label htmlFor="channelName">Channel Name</label>
              <input
                type="text"
                id="channelName"
                value={channelForm.channelName}
                onChange={(e) => setChannelForm({...channelForm, channelName: e.target.value})}
                placeholder="Enter channel name"
                required
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={channelForm.description}
                onChange={(e) => setChannelForm({...channelForm, description: e.target.value})}
                placeholder="Describe your channel"
                rows="4"
                className="form-textarea"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="channelBanner">Banner URL (optional)</label>
              <input
                type="url"
                id="channelBanner"
                value={channelForm.channelBanner}
                onChange={(e) => setChannelForm({...channelForm, channelBanner: e.target.value})}
                placeholder="https://example.com/banner.jpg"
                className="form-input"
              />
            </div>
            
            <button type="submit" className="create-button">
              <Plus size={20} />
              Create Channel
            </button>
          </form>
        </div>
      </div>
    );
  }

  const isOwner = isAuthenticated && user?._id === channel?.owner?._id;

  return (
    <div className="channel-page">
      <div className="channel-header">
        <div className="channel-banner">
          <img
            src={channel.channelBanner}
            alt={channel.channelName}
            className="banner-image"
          />
        </div>
        
        <div className="channel-info">
          <div className="channel-details">
            <h1 className="channel-name">{channel.channelName}</h1>
            <p className="channel-description">{channel.description}</p>
            
            <div className="channel-stats">
              <div className="stat">
                <Users size={16} />
                <span>{formatNumber(channel.subscribers)} subscribers</span>
              </div>
              <div className="stat">
                <Calendar size={16} />
                <span>{videos.length} videos</span>
              </div>
            </div>
          </div>
          
          <div className="channel-actions">
            {isOwner ? (
              <>
                <button
                  onClick={() => setShowUploadVideo(true)}
                  className="action-button upload"
                >
                  <Upload size={16} />
                  Upload Video
                </button>
                <button className="action-button settings">
                  <Settings size={16} />
                  Settings
                </button>
              </>
            ) : (
              <button
                onClick={handleSubscribe}
                disabled={subscribing || isSubscribed}
                className={`action-button subscribe ${isSubscribed ? 'subscribed' : ''}`}
              >
                {subscribing ? 'Subscribing...' : isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="channel-content">
        <div className="videos-section">
          <h2 className="section-title">Videos</h2>
          
          {videos.length === 0 ? (
            <div className="no-videos">
              <p>No videos uploaded yet.</p>
              {isOwner && (
                <button
                  onClick={() => setShowUploadVideo(true)}
                  className="upload-first-button"
                >
                  <Upload size={20} />
                  Upload Your First Video
                </button>
              )}
            </div>
          ) : (
            <div className="videos-grid">
              {videos.map((video) => (
                <div key={video._id} className="video-item">
                  <VideoCard video={video} />
                  {isOwner && (
                    <div className="video-actions">
                      <button
                        onClick={() => setEditingVideo(video)}
                        className="edit-button"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteVideo(video._id)}
                        className="delete-button"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload Video Modal */}
      {showUploadVideo && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Upload Video</h3>
              <button
                onClick={() => setShowUploadVideo(false)}
                className="close-button"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleUploadVideo} className="modal-form">
              <div className="form-group">
                <label htmlFor="title">Video Title</label>
                <input
                  type="text"
                  id="title"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({...videoForm, title: e.target.value})}
                  placeholder="Enter video title"
                  required
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={videoForm.description}
                  onChange={(e) => setVideoForm({...videoForm, description: e.target.value})}
                  placeholder="Describe your video"
                  rows="3"
                  className="form-textarea"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="videoUrl">Video URL</label>
                <input
                  type="url"
                  id="videoUrl"
                  value={videoForm.videoUrl}
                  onChange={(e) => setVideoForm({...videoForm, videoUrl: e.target.value})}
                  placeholder="https://example.com/video.mp4"
                  required
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="thumbnailUrl">Thumbnail URL</label>
                <input
                  type="url"
                  id="thumbnailUrl"
                  value={videoForm.thumbnailUrl}
                  onChange={(e) => setVideoForm({...videoForm, thumbnailUrl: e.target.value})}
                  placeholder="https://example.com/thumbnail.jpg"
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={videoForm.category}
                  onChange={(e) => setVideoForm({...videoForm, category: e.target.value})}
                  className="form-select"
                >
                  <option value="Entertainment">Entertainment</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Music">Music</option>
                  <option value="Education">Education</option>
                  <option value="Technology">Technology</option>
                  <option value="Sports">Sports</option>
                  <option value="News">News</option>
                  <option value="Comedy">Comedy</option>
                  <option value="Lifestyle">Lifestyle</option>
                  <option value="Travel">Travel</option>
                  <option value="Food">Food</option>
                  <option value="Science">Science</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="tags">Tags (comma separated)</label>
                <input
                  type="text"
                  id="tags"
                  value={videoForm.tags}
                  onChange={(e) => setVideoForm({...videoForm, tags: e.target.value})}
                  placeholder="react, tutorial, javascript"
                  className="form-input"
                />
              </div>
              
              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowUploadVideo(false)}
                  className="cancel-button"
                >
                  Cancel
                </button>
                <button type="submit" className="submit-button">
                  Upload Video
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Channel;


