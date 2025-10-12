import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { videosAPI, commentsAPI } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Clock,
  Eye,
  User,
  Send,
  Edit3,
  Trash2,
} from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import "./VideoPlayer.css";

const VideoPlayer = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { updateUser } = useAuth();
  const [video, setVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [error, setError] = useState("");
  const [newComment, setNewComment] = useState("");
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentText, setEditCommentText] = useState("");
  const [showDescription, setShowDescription] = useState(false);

  useEffect(() => {
    fetchVideo();
    fetchComments();
    fetchRelatedVideos();
  }, [id]);

  const fetchVideo = async () => {
    try {
      setLoading(true);
      const response = await videosAPI.getVideoById(id);
      setVideo(response.data.data.video);
    } catch (err) {
      setError("Failed to load video");
      console.error("Error fetching video:", err);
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
      console.error("Error fetching comments:", err);
    } finally {
      setCommentsLoading(false);
    }
  };

  const fetchRelatedVideos = async () => {
    try {
      setRelatedLoading(true);
      const params = {
        category: video?.category,
        limit: 6,
      };
      const response = await videosAPI.getAllVideos(params);
      // Filter out current video from related videos
      const filtered =
        response.data?.data?.videos?.filter((v) => v._id !== id) || [];
      setRelatedVideos(filtered.slice(0, 5));
    } catch (err) {
      console.error("Error fetching related videos:", err);
    } finally {
      setRelatedLoading(false);
    }
  };

  const handleLikeVideo = async (action) => {
    if (!isAuthenticated) {
      alert("Please sign in to like videos");
      return;
    }

    try {
      console.log("Liking video:", id, "Action:", action);
      console.log("Token:", localStorage.getItem("token"));
      const res = await videosAPI.likeVideo(id, action);
      console.log("Like response:", res.data);
      const { likes, dislikes } = res.data.data || {};
      // Update local state with backend counts if present
      setVideo((prev) => ({
        ...prev,
        likes:
          typeof likes === "number"
            ? likes
            : prev.likes + (action === "like" ? 1 : 0),
        dislikes:
          typeof dislikes === "number"
            ? dislikes
            : prev.dislikes + (action === "dislike" ? 1 : 0),
      }));
    } catch (err) {
      console.error("Error liking video:", err);
      console.error("Error response:", err.response?.data);
      alert(
        `Failed to like video: ${err.response?.data?.message || err.message}`
      );
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert("Please sign in to comment");
      return;
    }

    if (!newComment.trim()) return;

    try {
      const response = await commentsAPI.addComment(id, { text: newComment });
      setComments((prev) => [response.data.data.comment, ...prev]);
      setNewComment("");
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editCommentText.trim()) return;

    try {
      const response = await commentsAPI.updateComment(commentId, {
        text: editCommentText,
      });
      setComments((prev) =>
        prev.map((comment) =>
          comment._id === commentId ? response.data.data.comment : comment
        )
      );
      setEditingComment(null);
      setEditCommentText("");
    } catch (err) {
      console.error("Error updating comment:", err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?"))
      return;

    try {
      await commentsAPI.deleteComment(commentId);
      setComments((prev) =>
        prev.filter((comment) => comment._id !== commentId)
      );
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // if (loading) {
  //   return <LoadingSpinner message="Loading video..." />;
  // }

  if (error || !video) {
    return (
      <div className="error-container">
        <h2>Video not found</h2>
        <p>The video you're looking for doesn't exist or has been removed.</p>
        <Link to="/" className="back-button">
          Back to Home
        </Link>
      </div>
    );
  }
  console.log("Video URL:", video.videoUrl);
  console.log("Video URL:", video);

  return (
    <div className="video-player-page">
      <div className="main-content">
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
                  onClick={() => handleLikeVideo("like")}
                >
                  <ThumbsUp size={16} />
                  {formatNumber(video.likes)}
                </button>
                <button
                  className="action-button dislike"
                  onClick={() => handleLikeVideo("dislike")}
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
                <Link
                  to={`/channel/${video.channelId?._id}`}
                  className="channel-link"
                >
                  <img
                    src={
                      video.uploader?.avatar ||
                      "https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=48"
                    }
                    alt={video.channelId?.channelName}
                    className="channel-avatar"
                  />
                  <div className="channel-details">
                    <h3 className="channel-name">
                      {video.channelId?.channelName ||
                        video.channelId?._id ||
                        "Unknown Channel"}
                    </h3>
                    <p className="subscriber-count">
                      {formatNumber(video.channelId?.subscribers || 0)}{" "}
                      subscribers
                    </p>
                  </div>
                </Link>
                <div className="channel-actions">
                  <button
                    className="action-button subscribe"
                    onClick={async () => {
                      if (!isAuthenticated) {
                        alert("Please sign in to subscribe");
                        return;
                      }
                      try {
                        const { channelsAPI } = await import("../utils/api");
                        const channelId = video.channelId?._id;
                        console.log(
                          "Channel ID before subscribe:",
                          channelId,
                          typeof channelId
                        );
                        // Ensure we have a valid string ID
                        const channelIdStr = channelId._id;
                        console.log("Channel ID string:", channelIdStr);
                        const resp = await channelsAPI.subscribeToChannel(
                          channelIdStr
                        );
                        const subs = resp.data?.data?.subscribers;
                        setVideo((prev) => ({
                          ...prev,
                          channelId: {
                            ...(prev.channelId || {}),
                            subscribers:
                              typeof subs === "number"
                                ? subs
                                : (prev.channelId?.subscribers || 0) + 1,
                          },
                        }));
                        try {
                          const { authAPI } = await import("../utils/api");
                          const profileResp = await authAPI.getProfile();
                          const freshUser = profileResp.data?.data?.user;
                          if (freshUser) updateUser(freshUser);
                        } catch (e) {
                          console.warn(
                            "Failed to refresh profile after subscribe",
                            e
                          );
                        }
                      } catch (err) {
                        console.error("Subscribe error", err);
                      }
                    }}
                  >
                    Subscribe
                  </button>
                </div>
              </div>

              <div className="description-text">
                <div className="description-header">
                  <span className="description-stats">
                    {formatNumber(video.views)} views •{" "}
                    {formatDate(video.createdAt)}
                  </span>
                  <button
                    className="show-more-btn"
                    onClick={() => setShowDescription(!showDescription)}
                  >
                    {showDescription ? "Show less" : "Show more"}
                  </button>
                </div>
                <div
                  className={`description-content ${
                    showDescription ? "expanded" : "collapsed"
                  }`}
                >
                  <p>{video.description}</p>
                  {video.tags && video.tags.length > 0 && (
                    <div className="video-tags">
                      {video.tags.map((tag, index) => (
                        <span key={index} className="tag">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="comments-section">
          <h2 className="comments-title">Comments ({comments.length})</h2>

          {isAuthenticated && (
            <form onSubmit={handleAddComment} className="add-comment-form">
              <div className="comment-input-container">
                <img
                  src={
                    user?.avatar ||
                    "https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=32"
                  }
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
              <p className="no-comments">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              comments.map((comment) => (
                <div key={comment._id} className="comment-item">
                  <img
                    src={
                      comment.userId?.avatar ||
                      "https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=32"
                    }
                    alt={comment.userId?.username}
                    className="comment-avatar"
                  />

                  <div className="comment-content">
                    <div className="comment-header">
                      <span className="comment-author">
                        {comment.userId?.username}
                      </span>
                      <span className="comment-date">
                        {formatDate(comment.createdAt)}
                        {comment.isEdited && " (edited)"}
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
                              setEditCommentText("");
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

      {/* Sidebar */}
      <div className="video-sidebar">
        {/* Related Videos Section */}
        <div className="related-videos-section">
          <h2 className="related-title">Related Videos</h2>
          {relatedLoading ? (
            <LoadingSpinner message="Loading related videos..." />
          ) : (
            <div className="related-videos-grid">
              {relatedVideos.map((relatedVideo) => (
                <Link
                  key={relatedVideo._id}
                  to={`/video/${relatedVideo._id}`}
                  className="related-video-card"
                >
                  <div className="related-thumbnail">
                    <img
                      src={
                        relatedVideo.thumbnailUrl ||
                        `https://img.youtube.com/vi/${
                          relatedVideo.videoUrl?.match(
                            /embed\/([a-zA-Z0-9_-]+)/
                          )?.[1]
                        }/hqdefault.jpg`
                      }
                      alt={relatedVideo.title}
                    />
                    <span className="related-duration">
                      {relatedVideo.duration || "10:00"}
                    </span>
                  </div>
                  <div className="related-info">
                    <h3 className="related-video-title">
                      {relatedVideo.title}
                    </h3>
                    <p className="related-channel">
                      {relatedVideo.uploader?.username || "Channel"}
                    </p>
                    <div className="related-stats">
                      <span>{formatNumber(relatedVideo.views)} views</span>
                      <span>•</span>
                      <span>{formatDate(relatedVideo.createdAt)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
