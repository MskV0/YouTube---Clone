import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { videosAPI, channelsAPI } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Home.css";
import { useNavigate } from "react-router-dom";
import { RxAvatar } from "react-icons/rx";
import { MdLightMode } from "react-icons/md";
import { MdDarkMode } from "react-icons/md";

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hoveredVideoId, setHoveredVideoId] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [previewActiveId, setPreviewActiveId] = useState(null);
  const { theme, toggleTheme } = useTheme(); // Use global theme context
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [infiniteScrollEnabled, setInfiniteScrollEnabled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const observerTarget = useRef(null);
  const hoverTimerRef = useRef(null);
  const location = useLocation();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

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

  const fetchVideos = async (
    category = "All",
    pageNum = 1,
    append = false,
    searchTerm = ""
  ) => {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const params = {};
      if (category && category !== "All" && category !== "Trending")
        params.category = category;
      if (category === "Trending") params.sortBy = "views";
      if (searchTerm) params.search = searchTerm;
      if (pageNum > 1) params.page = pageNum;

      const response = await videosAPI.getAllVideos(params);
      const videoData =
        response.data?.data?.videos || response.data?.videos || [];

      if (append) {
        setVideos((prev) => [...prev, ...(videoData || [])]);
      } else {
        setVideos(videoData || []);
      }

      setHasMore((videoData || []).length > 0);

      // Auto-enable infinite scroll after first successful load
      if (!append && (videoData || []).length > 0) {
        console.log("Auto-enabling infinite scroll");
        setInfiniteScrollEnabled(true);
      }

      console.log(
        "Fetched videos:",
        videoData?.length,
        "append:",
        append,
        "page:",
        pageNum
      );
    } catch (err) {
      console.error("Error fetching videos:", err);
      setError("Failed to fetch videos.");
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  // Infinite scroll observer - only active when enabled
  useEffect(() => {
    if (!infiniteScrollEnabled || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !loading &&
          infiniteScrollEnabled
        ) {
          console.log("Infinite scroll triggered, loading page:", page + 1);
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [hasMore, loading, infiniteScrollEnabled, page]);

  // Load more videos when page changes (only if infinite scroll is enabled)
  useEffect(() => {
    if (page > 1 && infiniteScrollEnabled) {
      fetchVideos(activeFilter, page, true, searchQuery);
    }
  }, [page, infiniteScrollEnabled, activeFilter, searchQuery]);

  // Reset when filter changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    setInfiniteScrollEnabled(false);
    setVideos([]); // Clear videos first
    fetchVideos(activeFilter, 1, false, searchQuery);
  }, [activeFilter]);

  // Handle search
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setPage(1);
    setHasMore(true);
    setInfiniteScrollEnabled(false);
    setVideos([]);
    await fetchVideos(activeFilter, 1, false, searchQuery.trim());
    setIsSearching(false);
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery("");
    setPage(1);
    setHasMore(true);
    setInfiniteScrollEnabled(false);
    setVideos([]);
    fetchVideos(activeFilter, 1, false, "");
  };

  // Sync activeFilter with URL query param (so sidebar navigation updates page)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get("category") || "All";
    setActiveFilter(cat);
  }, [location.search]);

  // Initial load will be handled by the activeFilter effect

  // Theme is now managed by global ThemeContext

  const formatViews = (views) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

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

  const getYouTubeVideoId = (url) => {
    const match = url.match(/embed\/([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
  };

  const getThumbnailUrl = (thumbnailUrl, videoUrl) => {
    // First try the provided thumbnail
    if (thumbnailUrl) {
      return thumbnailUrl;
    }
    // Fallback to YouTube thumbnail - use hqdefault as it's most reliable
    const videoId = getYouTubeVideoId(videoUrl);
    if (videoId) {
      return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="480" height="360"%3E%3Crect width="480" height="360" fill="%23181818"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="20" fill="%23999"%3ENo Thumbnail%3C/text%3E%3C/svg%3E';
  };

  const handleVideoClick = (video) => {
    setSelectedVideo(video);
    setVideoError(false);
  };

  const handleMouseEnter = (id) => {
    setHoveredVideoId(id);
    // small delay before starting preview to avoid accidental loads
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setPreviewActiveId(id);
    }, 300);
  };

  const handleMouseLeave = (id) => {
    setHoveredVideoId(null);
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setPreviewActiveId(null);
  };

  const closeVideoPlayer = () => {
    setSelectedVideo(null);
    setVideoError(false);
  };

  const handleVideoError = () => {
    setVideoError(true);
  };

  const openInYouTube = (video) => {
    const videoId = getYouTubeVideoId(video.videoUrl);
    if (videoId) {
      window.open(`https://www.youtube.com/watch?v=${videoId}`, "_blank");
    }
  };

  // toggleTheme is now provided by global ThemeContext

  const handleLoadMore = () => {
    setInfiniteScrollEnabled(true);
    setPage((prev) => prev + 1);
  };

  const handleFilterChange = (cat) => {
    setActiveFilter(cat);
  };

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      if (next === false) {
        document.body.classList.add("collapsed-sidebar");
      } else {
        document.body.classList.remove("collapsed-sidebar");
      }
      return next;
    });
  };

  if (error && videos.length === 0)
    return <div className={`error-message ${theme}`}>{error}</div>;

  return (
    <div className={`home-container ${theme}`}>
      {/* Header */}
      <header className={`header ${theme}`}>
        <div className="header-left">
          <button className="menu-btn" onClick={toggleSidebar}>
            ☰
          </button>
          <div className="header-logo">YouTube Clone</div>
        </div>

        {/* Search Bar */}
        <div className="search-container">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Search videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="clear-search-btn"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={isSearching || !searchQuery.trim()}
              className="search-btn"
            >
              {isSearching ? "..." : "🔍"}
            </button>
          </form>
        </div>
        <div className="header-right">
          <div className="header-profile">
            {user ? (
              <RxAvatar
                size={35}
                className="profile-icon"
                onClick={() => navigate("/profile")}
                style={{ cursor: "pointer" }}
              />
            ) : (
              <button onClick={() => navigate("/login")} className="login-btn">
                Login
              </button>
            )}
          </div>

          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === "light" ? (
              <MdDarkMode color="lightblue" />
            ) : (
              <MdLightMode color="yellow" />
            )}
          </button>
        </div>
      </header>

      <div className={`home-inner ${theme} ${!sidebarOpen ? "full" : ""}`}>
        <div className="videos-grid">
          {videos.length === 0 && !loading ? (
            <p className="no-videos">No videos available in this category</p>
          ) : (
            videos.map((video) => (
              <div
                key={video._id}
                className="video-card glow-on-hover"
                onClick={() => handleVideoClick(video)}
                onMouseEnter={() => handleMouseEnter(video._id)}
                onMouseLeave={() => handleMouseLeave(video._id)}
              >
                <div className="video-preview">
                  {previewActiveId === video._id ? (
                    // show preview: use HTML5 video for direct files or YouTube embed when applicable
                    getYouTubeVideoId(video.videoUrl) ? (
                      <iframe
                        className="preview-iframe"
                        src={`https://www.youtube.com/embed/${getYouTubeVideoId(
                          video.videoUrl
                        )}?autoplay=1&mute=1&controls=0&rel=0&loop=1&playlist=${getYouTubeVideoId(
                          video.videoUrl
                        )}`}
                        title={`preview-${video._id}`}
                        frameBorder="0"
                        allow="autoplay; encrypted-media; picture-in-picture"
                      />
                    ) : (
                      <video
                        className="preview-video"
                        src={video.videoUrl}
                        muted
                        autoPlay
                        loop
                        playsInline
                      />
                    )
                  ) : (
                    <img
                      src={getThumbnailUrl(video.thumbnailUrl, video.videoUrl)}
                      alt={video.title}
                      className="thumbnail-image"
                      onError={(e) => {
                        const videoId = getYouTubeVideoId(video.videoUrl);
                        if (videoId && !e.target.dataset.fallbackAttempted) {
                          e.target.dataset.fallbackAttempted = "true";
                          // Try standard quality thumbnail
                          e.target.src = `https://img.youtube.com/vi/${videoId}/sddefault.jpg`;
                        } else if (
                          videoId &&
                          e.target.dataset.fallbackAttempted === "true" &&
                          !e.target.dataset.secondAttempt
                        ) {
                          e.target.dataset.secondAttempt = "true";
                          // Try medium quality
                          e.target.src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
                        } else if (!e.target.dataset.finalFallback) {
                          e.target.dataset.finalFallback = "true";
                          // Final fallback to a placeholder
                          e.target.src =
                            'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="480" height="360"%3E%3Crect width="480" height="360" fill="%23181818"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="20" fill="%23999"%3ENo Thumbnail%3C/text%3E%3C/svg%3E';
                        }
                      }}
                    />
                  )}
                  {video.duration && (
                    <span className="video-duration">{video.duration}</span>
                  )}
                  {hoveredVideoId === video._id &&
                    previewActiveId !== video._id && (
                      <div className="play-icon">▶</div>
                    )}
                </div>

                <div className="video-info">
                  <div className="video-channel-icon">
                    {video.channelId?.[0]?.toUpperCase() || "C"}
                  </div>
                  <div className="video-details">
                    <div className="video-title" title={video.title}>
                      {video.title}
                    </div>
                    <div className="video-channel">
                      {video.uploader?.username || "Channel Name"}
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

        {/* Load More Button - Shows only when there are videos and infinite scroll is not enabled */}
        {videos.length > 0 && !infiniteScrollEnabled && !loading && hasMore && (
          <div className="load-more-container">
            <button className="load-more-btn" onClick={handleLoadMore}>
              Load More Videos
            </button>
          </div>
        )}

        {/* Infinite scroll status message */}
        {infiniteScrollEnabled && !loading && videos.length > 0 && (
          <div className="infinite-scroll-status">
            <p>✨ Scroll down to load more videos automatically</p>
          </div>
        )}

        {/* Intersection observer target - only visible when infinite scroll is enabled */}
        {infiniteScrollEnabled && (
          <div ref={observerTarget} className="scroll-trigger"></div>
        )}
      </div>

      {/* Video Player Modal */}
      {selectedVideo && (
        <div className="video-modal" onClick={closeVideoPlayer}>
          <div
            className="video-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close-btn" onClick={closeVideoPlayer}>
              ✕
            </button>

            <>
              <div className="video-player-container">
                <iframe
                  src={`${selectedVideo.videoUrl}?autoplay=1&enablejsapi=1`}
                  title={selectedVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  onError={handleVideoError}
                />
              </div>
              <div className="video-modal-info">
                <h2>{selectedVideo.title}</h2>
                <div className="video-modal-stats">
                  <span>{formatViews(selectedVideo.views)} views</span>
                  <span>👍 {formatViews(selectedVideo.likes)}</span>
                  <span>👎 {formatViews(selectedVideo.dislikes)}</span>
                </div>
                <div className="video-modal-channel">
                  <div className="video-channel-icon large">
                    {selectedVideo.channelId?.[0]?.toUpperCase() || "C"}
                  </div>
                  <div>
                    <div className="channel-name">
                      {selectedVideo.uploader?.username || "Unknown Channel"}
                    </div>
                    <div className="video-date">
                      {formatDate(selectedVideo.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="video-description">
                  <p>{selectedVideo.description}</p>
                </div>
                <div className="video-modal-actions">
                  <div className="modal-action-buttons">
                    <button
                      className="modal-btn like"
                      onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          const res = await videosAPI.likeVideo(
                            selectedVideo._id,
                            "like"
                          );
                          const likes = res.data?.data?.likes;
                          const dislikes = res.data?.data?.dislikes;
                          setSelectedVideo((prev) => ({
                            ...prev,
                            likes:
                              typeof likes === "number"
                                ? likes
                                : (prev.likes || 0) + 1,
                            dislikes:
                              typeof dislikes === "number"
                                ? dislikes
                                : prev.dislikes,
                          }));
                          // update videos list entry as well
                          setVideos((prev) =>
                            prev.map((v) =>
                              v._id === selectedVideo._id
                                ? {
                                    ...v,
                                    likes:
                                      typeof likes === "number"
                                        ? likes
                                        : (v.likes || 0) + 1,
                                    dislikes:
                                      typeof dislikes === "number"
                                        ? dislikes
                                        : v.dislikes,
                                  }
                                : v
                            )
                          );
                        } catch (err) {
                          console.error("Like failed", err);
                        }
                      }}
                    >
                      👍 {formatViews(selectedVideo.likes || 0)}
                    </button>

                    <button
                      className="modal-btn dislike"
                      onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          const res = await videosAPI.likeVideo(
                            selectedVideo._id,
                            "dislike"
                          );
                          const likes = res.data?.data?.likes;
                          const dislikes = res.data?.data?.dislikes;
                          setSelectedVideo((prev) => ({
                            ...prev,
                            likes:
                              typeof likes === "number" ? likes : prev.likes,
                            dislikes:
                              typeof dislikes === "number"
                                ? dislikes
                                : (prev.dislikes || 0) + 1,
                          }));
                          setVideos((prev) =>
                            prev.map((v) =>
                              v._id === selectedVideo._id
                                ? {
                                    ...v,
                                    likes:
                                      typeof likes === "number"
                                        ? likes
                                        : v.likes,
                                    dislikes:
                                      typeof dislikes === "number"
                                        ? dislikes
                                        : (v.dislikes || 0) + 1,
                                  }
                                : v
                            )
                          );
                        } catch (err) {
                          console.error("Dislike failed", err);
                        }
                      }}
                    >
                      👎 {formatViews(selectedVideo.dislikes || 0)}
                    </button>

                    <button
                      className="modal-btn subscribe"
                      onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          if (!localStorage.getItem("token")) {
                            window.location.href = "/login";
                            return;
                          }
                          const channelId =
                            selectedVideo.channelId || selectedVideo.channel; // defensive
                          console.log(
                            "Channel ID before subscribe:",
                            channelId,
                            typeof channelId
                          );
                          // Ensure we have a valid string ID
                          const channelIdStr =
                            typeof channelId === "object"
                              ? channelId._id || channelId.id
                              : channelId;
                          console.log("Channel ID string:", channelIdStr);
                          const resp = await channelsAPI.subscribeToChannel(
                            channelIdStr
                          );
                          const subscribers = resp.data?.data?.subscribers;
                          // update local UI
                          setSelectedVideo((prev) => ({
                            ...prev,
                            channelId: {
                              ...(prev.channelId || {}),
                              subscribers:
                                typeof subscribers === "number"
                                  ? subscribers
                                  : (prev.channelId?.subscribers || 0) + 1,
                            },
                          }));
                          // refresh profile and update context/user in localStorage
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
                          console.error("Subscribe failed", err);
                        }
                      }}
                    >
                      Subscribe
                    </button>
                  </div>
                </div>
              </div>
            </>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
