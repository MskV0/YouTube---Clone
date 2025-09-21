import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { videosAPI, commentsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  Clock, 
  Eye, 
  User,
  Send,
  Edit3,
  Trash2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import './VideoPlayer.css';

const VideoPlayer = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [video, setVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentText, setEditCommentText] = useState('');

  useEffect(() => {
    fetchVideo();
    fetchComments();
  }, [id]);

  const fetchVideo = async () => {
    try {
      setLoading(true);
      const response = await videosAPI.getVideoById(id);
      setVideo(response.data.data.video);
    } catch (err) {
      setError('Failed to load video');
      console.error('Error fetching video:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      setCommentsLoading(true);
      const response = await commentsAPI.getVideoComments(id);
      setComments(response.data.data.comments);
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleLikeVideo = async (action) => {
    if (!isAuthenticated) {
      alert('Please sign in to like videos');
      return;
    }

    try {
      await videosAPI.likeVideo(id, action);
      // Update local state
      setVideo(prev => ({
        ...prev,
        likes: action === 'like' ? prev.likes + 1 : prev.likes,
        dislikes: action === 'dislike' ? prev.dislikes + 1 : prev.dislikes
      }));
    } catch (err) {
      console.error('Error liking video:', err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please sign in to comment');
      return;
    }

    if (!newComment.trim()) return;

    try {
      const response = await commentsAPI.addComment(id, { text: newComment });
      setComments(prev => [response.data.data.comment, ...prev]);
      setNewComment('');
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editCommentText.trim()) return;

    try {
      const response = await commentsAPI.updateComment(commentId, { text: editCommentText });
      setComments(prev => prev.map(comment => 
        comment._id === commentId ? response.data.data.comment : comment
      ));
      setEditingComment(null);
      setEditCommentText('');
    } catch (err) {
      console.error('Error updating comment:', err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await commentsAPI.deleteComment(commentId);
      setComments(prev => prev.filter(comment => comment._id !== commentId));
    } catch (err) {
      console.error('Error deleting comment:', err);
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading video..." />;
  }

  if (error || !video) {
    return (
      <div className="error-container">
        <h2>Video not found</h2>
        <p>The video you're looking for doesn't exist or has been removed.</p>
        <Link to="/" className="back-button">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="video-player-page">
      <div className="video-container">
        <div className="video-wrapper">
          <video
            controls
            className="video-element"
            poster={video.thumbnailUrl}
          >
            <source src={video.videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>

        <div className="video-info">
          <h1 className="video-title">{video.title}</h1>
          
          <div className="video-stats">
            <div className="stats-left">
              <span className="views">
                <Eye size={16} />
                {formatNumber(video.views)} views
              </span>
              <span className="upload-date">
                <Clock size={16} />
                {formatDate(video.createdAt)}
              </span>
            </div>
            
            <div className="stats-right">
              <button
                className="action-button like"
                onClick={() => handleLikeVideo('like')}
              >
                <ThumbsUp size={16} />
                {formatNumber(video.likes)}
              </button>
              <button
                className="action-button dislike"
                onClick={() => handleLikeVideo('dislike')}
              >
                <ThumbsDown size={16} />
                {formatNumber(video.dislikes)}
              </button>
              <button className="action-button share">
                <Share2 size={16} />
                Share
              </button>
            </div>
          </div>

          <div className="video-description">
            <div className="channel-info">
              <Link to={`/channel/${video.channelId._id}`} className="channel-link">
                <img
                  src={video.uploader?.avatar || 'https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=48'}
                  alt={video.channelId?.channelName}
                  className="channel-avatar"
                />
                <div className="channel-details">
                  <h3 className="channel-name">{video.channelId?.channelName}</h3>
                  <p className="subscriber-count">
                    {formatNumber(video.channelId?.subscribers || 0)} subscribers
                  </p>
                </div>
              </Link>
            </div>
            
            <div className="description-text">
              <p>{video.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="comments-section">
        <h2 className="comments-title">
          Comments ({comments.length})
        </h2>

        {isAuthenticated && (
          <form onSubmit={handleAddComment} className="add-comment-form">
            <div className="comment-input-container">
              <img
                src={user?.avatar || 'https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=32'}
                alt={user?.username}
                className="user-avatar"
              />
              <input
                type="text"
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="comment-input"
              />
              <button type="submit" className="send-button">
                <Send size={16} />
              </button>
            </div>
          </form>
        )}

        <div className="comments-list">
          {commentsLoading ? (
            <LoadingSpinner message="Loading comments..." />
          ) : comments.length === 0 ? (
            <p className="no-comments">No comments yet. Be the first to comment!</p>
          ) : (
            comments.map((comment) => (
              <div key={comment._id} className="comment-item">
                <img
                  src={comment.userId?.avatar || 'https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=32'}
                  alt={comment.userId?.username}
                  className="comment-avatar"
                />
                
                <div className="comment-content">
                  <div className="comment-header">
                    <span className="comment-author">{comment.userId?.username}</span>
                    <span className="comment-date">
                      {formatDate(comment.createdAt)}
                      {comment.isEdited && ' (edited)'}
                    </span>
                  </div>
                  
                  {editingComment === comment._id ? (
                    <div className="edit-comment-form">
                      <input
                        type="text"
                        value={editCommentText}
                        onChange={(e) => setEditCommentText(e.target.value)}
                        className="edit-input"
                        autoFocus
                      />
                      <div className="edit-actions">
                        <button
                          onClick={() => handleEditComment(comment._id)}
                          className="save-button"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingComment(null);
                            setEditCommentText('');
                          }}
                          className="cancel-button"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="comment-text">{comment.text}</p>
                  )}
                  
                  {isAuthenticated && user?._id === comment.userId?._id && (
                    <div className="comment-actions">
                      <button
                        onClick={() => {
                          setEditingComment(comment._id);
                          setEditCommentText(comment.text);
                        }}
                        className="action-btn edit"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="action-btn delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
