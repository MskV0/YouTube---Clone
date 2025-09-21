// Home.jsx
import { useState, useEffect } from "react";
import axios from "axios";

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState("");

  const fetchVideos = async () => {
    try {
      const response = await axios.get("YOUR_API_URL_HERE"); // replace with your API URL

      // Log the response to see the actual structure
      console.log("API Response:", response.data);

      // Safe handling for different possible structures
      const videosData =
        response?.data?.data?.videos || // if your old structure
        response?.data?.videos ||       // some APIs have videos directly
        response?.data?.items ||        // YouTube API style
        [];                             // fallback to empty array

      setVideos(videosData);
    } catch (err) {
      console.error("Error fetching videos:", err);
      setError("Failed to fetch videos.");
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  if (error) return <div>{error}</div>;

  return (
    <div className="video-list">
      {videos.length === 0 ? (
        <div>No videos available</div>
      ) : (
        videos.map((video, index) => (
          <div key={video.id || index} className="video-item">
            <h3>{video.title || video.snippet?.title}</h3>
            <video
              src={video.url || video.snippet?.thumbnails?.default?.url}
              controls
            />
          </div>
        ))
      )}
    </div>
  );
};

export default Home;

