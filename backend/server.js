import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import videoRoutes from "./routes/videos.js";
import authRoutes from "./routes/auth.js";
import commentRoutes from "./routes/comments.js";
import channelsRoutes from "./routes/channels.js";

// Load environment variables
dotenv.config();

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/videos", videoRoutes);   // <-- mount here
app.use("/api/auth", authRoutes);     // <-- mount here
app.use("/api/comments", commentRoutes); // <-- mount here
app.use("/api/channels", channelsRoutes); // <-- mount here

// Test route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
});
