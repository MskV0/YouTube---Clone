import express from "express";
import Video from "../models/Video.js";

const router = express.Router();

// GET videos with pagination
router.get("/", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 6; // number of videos per page
  const skip = (page - 1) * limit;

  try {
    const videos = await Video.find().skip(skip).limit(limit);
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch videos" });
  }
});

export default router;

