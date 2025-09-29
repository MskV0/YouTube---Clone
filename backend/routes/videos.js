import express from "express";
import Video from "../models/Video.js"; // Adjust path as needed

const router = express.Router();

router.get("/", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 6;
  const skip = (page - 1) * limit;
  const category = req.query.category;

  try {
    // Build filter object
    const filter = {};
    
    // If category is provided and not "All", filter by category
    if (category && category !== "All" && category !== "Trending") {
      filter.category = category;
    }

    // For Trending, sort by views (you can customize this logic)
    let query = Video.find(filter).skip(skip).limit(limit);
    
    if (category === "Trending") {
      query = query.sort({ views: -1, createdAt: -1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const videos = await query;
    const total = await Video.countDocuments(filter);

    res.json({
      videos,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalVideos: total,
    });
  } catch (err) {
    console.error("Error fetching videos:", err);
    res.status(500).json({ error: "Failed to fetch videos" });
  }
});

export default router;