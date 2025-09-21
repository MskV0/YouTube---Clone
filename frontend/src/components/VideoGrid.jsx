import { useEffect, useState } from "react";
import axios from "axios";

function VideoGrid() {
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchVideos(page);
  }, [page]);

  const fetchVideos = async (pageNum) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/videos?page=${pageNum}`);
      if (pageNum === 1) {
        setVideos(res.data);
      } else {
        setVideos((prev) => [...prev, ...res.data]); // append new videos
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="video-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
        {videos.map(video => (
          <div key={video._id} className="video-card" style={{ border: "1px solid #ccc", padding: "10px" }}>
            <img src={video.thumbnailUrl} alt={video.title} style={{ width: "100%", borderRadius: "8px" }} />
            <h4>{video.title}</h4>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: "20px" }}>
        <button onClick={() => setPage(page + 1)} style={{ padding: "10px 20px", borderRadius: "5px" }}>
          Load More Videos
        </button>
      </div>
    </div>
  );
}

export default VideoGrid;
