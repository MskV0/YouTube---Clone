import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authAPI, channelsAPI } from '../utils/api';
import { RxAvatar } from 'react-icons/rx';
import { 
  User, 
  Mail, 
  Calendar, 
  Users, 
  Video, 
  Settings,
  Edit3,
  Trash2,
  Eye,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import './Profile.css';

const Profile = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const { theme } = useTheme();
  const [profileData, setProfileData] = useState(null);
  const [userChannels, setUserChannels] = useState([]);
  const [subscribedChannels, setSubscribedChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfileData();
    }
  }, [isAuthenticated]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      
      // Fetch user profile
      const profileResponse = await authAPI.getProfile();
      setProfileData(profileResponse.data.data.user);
      
      // Fetch user's channels
      const channelsResponse = await channelsAPI.getUserChannels();
      setUserChannels(channelsResponse.data.data.channels || []);
      
      // Get subscribed channels from user data
      const subscribed = profileResponse.data.data.user.subscribedChannels || [];
      setSubscribedChannels(subscribed);
      
      } catch (err) {
      console.error('Error fetching profile data:', err);
      setError('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  if (!isAuthenticated) {
    return (
      <div className="profile-page">
        <div className="not-authenticated">
          <h2>Please sign in to view your profile</h2>
          <Link to="/login" className="login-link">Sign In</Link>
        </div>
      </div>
    );
  }

  // if (loading) {
  //   return <LoadingSpinner message="Loading profile..." />;
  // }

  if (error) {
    return (
      <div className="profile-page">
        <div className="error-container">
          <h2>Error loading profile</h2>
          <p>{error}</p>
          <button onClick={fetchProfileData} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`profile-page ${theme}`}>
      <div className="profile-container">
        {/* Welcome Section */}
        <div className="welcome-section">
          <div className="welcome-content">
            <div className="welcome-avatar">
              <img
                src={profileData?.avatar || <RxAvatar />

                }
                alt={profileData?.username}
                className="avatar-image"
              />
            </div>
            <div className="welcome-text">
              <h1>Welcome back, {profileData?.username}!</h1>
              <p>Manage your channels, subscriptions, and account settings</p>
            </div>
          </div>
        </div>

        {/* Profile Stats */}
        <div className="profile-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <h3>{userChannels.length}</h3>
              <p>Channels</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <Video size={24} />
            </div>
            <div className="stat-content">
              <h3>{userChannels.reduce((total, channel) => total + (channel.videos?.length || 0), 0)}</h3>
              <p>Total Videos</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <h3>{subscribedChannels.length}</h3>
              <p>Subscriptions</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <h3>{formatDate(profileData?.createdAt)}</h3>
              <p>Member Since</p>
            </div>
          </div>
        </div>

        {/* User Details */}
        <div className="profile-section">
          <h2 className="section-title">
            <User size={20} />
            Account Details
          </h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Username</label>
              <div className="detail-value">
                <span>{profileData?.username}</span>
                <button className="edit-button">
                  <Edit3 size={16} />
                </button>
              </div>
            </div>
            
            <div className="detail-item">
              <label>Email</label>
              <div className="detail-value">
                <span>{profileData?.email}</span>
                <button className="edit-button">
                  <Edit3 size={16} />
                </button>
              </div>
            </div>
            
            <div className="detail-item">
              <label>Member Since</label>
              <div className="detail-value">
                <span>{formatDate(profileData?.createdAt)}</span>
              </div>
            </div>
        </div>
      </div>

        {/* My Channels */}
        <div className="profile-section">
          <h2 className="section-title">
            <Video size={20} />
            My Channels
          </h2>
          {userChannels.length === 0 ? (
            <div className="empty-state">
              <Video size={48} />
              <h3>No channels yet</h3>
              <p>Create your first channel to start sharing content</p>
              <Link to="/channel" className="create-channel-button">
                Create Channel
              </Link>
            </div>
          ) : (
            <div className="channels-grid">
              {userChannels.map((channel) => (
                <div key={channel._id} className="channel-card">
                  <div className="channel-header">
                    <div className="channel-info">
                      <h3>{channel.channelName}</h3>
                      <p>{channel.subscribers} subscribers</p>
                    </div>
                    <div className="channel-actions">
                      <Link to={`/channel/${channel._id}`} className="view-button">
                        <Eye size={16} />
                        View
                      </Link>
                      <button className="edit-button">
                        <Edit3 size={16} />
                      </button>
                    </div>
                  </div>
                  <p className="channel-description">{channel.description}</p>
                  <div className="channel-stats">
                    <span>{channel.videos?.length || 0} videos</span>
                    <span>•</span>
                    <span>Created {formatDate(channel.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subscriptions */}
        <div className="profile-section">
          <h2 className="section-title">
            <Users size={20} />
            My Subscriptions
          </h2>
          {subscribedChannels.length === 0 ? (
            <div className="empty-state">
              <Users size={48} />
              <h3>No subscriptions yet</h3>
              <p>Subscribe to channels to see their latest videos</p>
              <Link to="/" className="browse-button">
                Browse Channels
              </Link>
            </div>
          ) : (
            <div className="subscriptions-grid">
              {subscribedChannels.map((channel) => (
                <div key={channel._id || channel} className="subscription-card">
                  <div className="subscription-avatar">
                    <img
                      src={channel.avatar || 'https://ui-avatars.com/api/?name=Channel&background=4285f4&color=ffffff&size=48'}
                      alt={channel.channelName || 'Channel'}
                    />
                  </div>
                  <div className="subscription-info">
                    <h3>{channel.channelName || 'Channel'}</h3>
                    <p>{formatNumber(channel.subscribers || 0)} subscribers</p>
                    <span className="subscribed-date">
                      Subscribed {formatDate(channel.subscribedAt || channel.createdAt)}
                    </span>
                  </div>
                  <div className="subscription-actions">
                    <Link to={`/channel/${channel._id || channel}`} className="visit-button">
                      Visit Channel
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Settings */}
        <div className="profile-section">
          <h2 className="section-title">
            <Settings size={20} />
            Account Settings
          </h2>
          <div className="settings-grid">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Change Password</h3>
                <p>Update your account password</p>
              </div>
              <button className="setting-button">Change</button>
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h3>Privacy Settings</h3>
                <p>Manage your privacy preferences</p>
              </div>
              <button className="setting-button">Manage</button>
            </div>
            
            <div className="setting-item">
              <div className="setting-info">
                <h3>Notification Settings</h3>
                <p>Control your notification preferences</p>
              </div>
              <button className="setting-button">Configure</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;