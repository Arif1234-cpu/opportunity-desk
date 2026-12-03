import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jsonStore } from '../utils/jsonStore.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'opportunitydesk_super_secret_jwt_key_2026_amu_student_dev';
const ADMIN_SETUP_SECRET = process.env.ADMIN_SETUP_SECRET || 'oppdesk_secure_initial_admin_secret_token_amu_2026';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// POST /api/auth/register - Register student
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address (e.g. student@amu.ac.in).' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existing = jsonStore.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = {
      id: 'usr-' + Date.now(),
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'student',
      profile: {
        institution: 'Aligarh Muslim University',
        state: 'Uttar Pradesh',
        course: '',
        branch: '',
        yearOfStudy: '',
        marksPercent: '',
        annualIncome: '',
        gender: '',
        socialCategory: '',
        parentOccupation: '',
        otherScholarshipMonthly: 0
      },
      savedScholarships: [],
      applications: [],
      createdAt: new Date().toISOString()
    };

    jsonStore.saveUser(newUser);

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        profile: newUser.profile
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed: ' + err.message });
  }
});

// POST /api/auth/login - Login for student or admin
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address (e.g. student@amu.ac.in).' });
    }

    const user = jsonStore.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        savedScholarships: user.savedScholarships || [],
        applications: user.applications || []
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
});

// GET /api/auth/me - Get current user profile
router.get('/me', verifyToken, (req, res) => {
  try {
    const user = jsonStore.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        savedScholarships: user.savedScholarships || [],
        applications: user.applications || []
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user: ' + err.message });
  }
});

// PUT /api/auth/profile - Update student academic profile
router.put('/profile', verifyToken, (req, res) => {
  try {
    const user = jsonStore.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    user.profile = {
      ...(user.profile || {}),
      ...req.body
    };

    jsonStore.saveUser(user);

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      profile: user.profile
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile: ' + err.message });
  }
});

// POST /api/auth/admin-setup - Secure setup of initial administrator
router.post('/admin-setup', async (req, res) => {
  try {
    const { email, password, name, adminSetupSecret } = req.body;

    if (!adminSetupSecret) {
      return res.status(403).json({ error: 'Missing admin setup secret token.' });
    }

    if (adminSetupSecret !== ADMIN_SETUP_SECRET) {
      return res.status(403).json({ error: 'Invalid admin setup secret token.' });
    }

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, name, and password are required to create the administrator.' });
    }

    let user = jsonStore.getUserByEmail(email);
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    if (user) {
      // Promote existing user
      user.role = 'admin';
      user.name = name;
      user.passwordHash = passwordHash;
      jsonStore.saveUser(user);
    } else {
      // Create new admin user
      user = {
        id: 'adm-' + Date.now(),
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: 'admin',
        savedScholarships: [],
        applications: [],
        createdAt: new Date().toISOString()
      };
      jsonStore.saveUser(user);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'admin', name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      success: true,
      message: 'Administrator account configured securely.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Admin setup failed: ' + err.message });
  }
});

export default router;
