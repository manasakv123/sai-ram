import express from 'express';
import {
  createStory,
  getAllStories,
  getUserStories,
  deleteStory
} from '../controllers/storyController.js';
import { listUploads } from '../controllers/storyController.js';
import { authenticate, tryAuthenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', tryAuthenticate, upload.single('image'), createStory);
router.get('/', getAllStories);
router.get('/uploads', authenticate, listUploads);
router.get('/my-stories', authenticate, getUserStories);
router.delete('/:storyId', authenticate, deleteStory);

export default router;
