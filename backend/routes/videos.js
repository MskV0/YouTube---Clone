import express from 'express';
import { 
  getAllVideos, 
  getVideoById, 
  createVideo, 
  updateVideo, 
  deleteVideo, 
  likeVideo 
} from '../controllers/videoController.js';
import { validateVideo } from '../middleware/validation.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', optionalAuth, getAllVideos);
router.get('/:id', optionalAuth, getVideoById);

// Protected routes
router.post('/', authenticateToken, validateVideo, createVideo);
router.put('/:id', authenticateToken, updateVideo);
router.delete('/:id', authenticateToken, deleteVideo);
router.post('/:id/like', authenticateToken, likeVideo);

export default router;