import express from 'express';
import {
  getVideoComments,
  addComment,
  updateComment,
  deleteComment,
  likeComment
} from '../controllers/commentController.js';
import { validateComment } from '../middleware/validation.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/video/:videoId', getVideoComments);

// Protected routes
router.post('/video/:videoId', authenticateToken, validateComment, addComment);
router.put('/:commentId', authenticateToken, updateComment);
router.delete('/:commentId', authenticateToken, deleteComment);
router.post('/:commentId/like', authenticateToken, likeComment);

export default router;



