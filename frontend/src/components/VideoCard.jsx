import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye } from 'lucide-react';
import './VideoCard.css';

const VideoCard = ({ video }) => {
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
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.ceil(diffDays / 30)} months ago`;
    return `${Math.ceil(diffDays / 365)} years ago`;
  };

  return (
    <div className="video-card">
      <Link to={`/video/${video._id}`} className="video-link">
        <div className="video-thumbnail">
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="thumbnail-image"
          />
          <div className="video-duration">
            <Clock size={12} />
            <span>{video.duration || '0:00'}</span>
          </div>
        </div>
      </Link>

      <div className="video-info">
  <Link to={`/channel/${video.channelId?._id || video.channelId}`} className="channel-link">
          <img
            src={video.uploader?.avatar || 'https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=40'}
            alt={video.channelId?.channelName}
            className="channel-avatar"
          />
        </Link>

        <div className="video-details">
          <Link to={`/video/${video._id}`} className="video-title-link">
            <h3 className="video-title" title={video.title}>
              {video.title}
            </h3>
          </Link>

          <Link to={`/channel/${video.channelId?._id || video.channelId}`} className="channel-name-link">
            <p className="channel-name">{video.channelId?.channelName || video.channelId}</p>
          </Link>

          <div className="video-stats">
            <div className="views">
              <Eye size={14} />
              <span>{formatNumber(video.views)} views</span>
            </div>
            <span className="upload-date">{formatDate(video.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
