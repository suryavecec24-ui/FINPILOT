
import { Router } from 'express';

import {
  register,
  login,
  me,
  updateProfile,
  uploadProfilePicture,
  deleteProfilePicture
} from '../controllers/authController.js';

import { auth } from '../middleware/auth.js';
import uploadProfile from '../middleware/uploadProfile.js';

const r = Router();

r.post('/register', register);
r.post('/login', login);

r.get('/me', auth, me);

r.put('/profile', auth, updateProfile);

r.post(
  '/profile-picture',
  auth,
  uploadProfile.single('profilePicture'),
  uploadProfilePicture
);

r.delete(
  '/profile-picture',
  auth,
  deleteProfilePicture
);

export default r;
