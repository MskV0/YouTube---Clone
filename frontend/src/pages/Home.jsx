import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Home.css";

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const categories = [
    "All",
    "Trending",
    "Gaming",
    "Music",
    "Education",
    "Technology",
    "Entertainment",
    "Sports",
    "News",
    "Comedy",
    "Lifestyle",
    "Travel",
    "Food",
    "Science",
  ];

  // Track which videos are hovered for lazy video loading
  const [hoveredVideoId, setHoveredVideoId] = useState(null);

  const fetchVideos = async (category = "All") => {
    setLoading(true);
    setError("");

    try {
      const url =
        category === "All"
          ? "http://localhost:5000/api/videos"
          : `http://localhost:5000/api/videos?category=${category}`;

      const response = await axios.get(url);

      const videoData = Array.isArray(response.data)
        ? response.data
        : response.data.videos;

      setVideos(videoData || []);
    } catch (err) {
      console.error("Error fetching videos:", err);
      setError("Failed to fetch videos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos(activeFilter);
  }, [activeFilter]);

  const formatViews = (views) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  <header className="header">
  <div className="header-left">
    <button
      className="menu-btn"
      onClick={() => setSidebarOpen((prev) => !prev)}
    >
      ☰
    </button>
    <div className="header-logo">YouTube Clone</div>
  </div>
</header>


  const formatDate = (date) => {
    const now = new Date();
    const videoDate = new Date(date);
    const diffTime = Math.abs(now - videoDate);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="home-container">
      {/* Sidebar Filters */}
      <aside className="sidebar">
        <ul>
          {categories.map((cat) => (
            <li
              key={cat}
              className={activeFilter === cat ? "active" : ""}
              onClick={() => setActiveFilter(cat)}
            >
              <span className="category-icon">
                {cat === "All" && "🏠"}
                {cat === "Trending" && "🔥"}
                {cat === "Gaming" && "🎮"}
                {cat === "Music" && "🎵"}
                {cat === "Education" && "📚"}
                {cat === "Technology" && "💻"}
                {cat === "Entertainment" && "🎬"}
                {cat === "Sports" && "⚽"}
                {cat === "News" && "📰"}
                {cat === "Comedy" && "😂"}
                {cat === "Lifestyle" && "✨"}
                {cat === "Travel" && "✈️"}
                {cat === "Food" && "🍔"}
                {cat === "Science" && "🔬"}
              </span>
              {sidebarOpen && <span className="category-name">{cat}</span>}
            </li>
          ))}
        </ul>
      </aside>

      {/* Main Video Grid */}
      <main className="main-content">
        {loading ? (
          <div className="loading">Loading videos...</div>
        ) : (
          <div className="videos-grid">
            {videos.length === 0 ? (
              <p className="no-videos">No videos available in this category</p>
            ) : (
              videos.map((video) => (
                <div
                  key={video._id}
                  className="video-card"
                  onMouseEnter={() => setHoveredVideoId(video._id)}
                  onMouseLeave={() => setHoveredVideoId(null)}
                >
                  {/* Video Preview with Hover Effect */}
                  <div className="video-preview">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="video-thumbnail"
                    />
                    {hoveredVideoId === video._id && (
                      <video
                        src={video.videoUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="hover-video"
                      />
                    )}
                    {video.duration && (
                      <span className="video-duration">{video.duration}</span>
                    )}
                  </div>

                  {/* Video Info Section */}
                  <div className="video-info">
                    <div className="video-channel-icon">
                      {video.channelName?.[0]?.toUpperCase() || "C"}
                    </div>
                    <div className="video-details">
                      <div className="video-title" title={video.title}>
                        {video.title}
                      </div>
                      <div className="video-channel">
                        {video.channelName || "Channel Name"}
                      </div>
                      <div className="video-stats">
                        {formatViews(video.views)} views •{" "}
                        {formatDate(video.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
