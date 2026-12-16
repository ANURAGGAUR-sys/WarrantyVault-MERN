const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

function cleanUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

async function register(request, response) {
  try {
    const { name, email, password } = request.body;

    if (!name || !email || !password) {
      return response.status(400).json({
        message: 'Name, email and password are required',
      });
    }

    if (password.length < 6) {
      return response.status(400).json({
        message: 'Password must be at least 6 characters',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return response.status(409).json({ message: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: passwordHash,
    });

    return response.status(201).json({
      message: 'Registration successful',
      token: generateToken(user._id),
      user: cleanUser(user),
    });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to register user' });
  }
}

async function login(request, response) {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return response.status(400).json({
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    return response.status(200).json({
      message: 'Login successful',
      token: generateToken(user._id),
      user: cleanUser(user),
    });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to log in' });
  }
}

async function getCurrentUser(request, response) {
  return response.status(200).json({ user: cleanUser(request.user) });
}

async function updateProfile(request, response) {
  try {
    const { name, email } = request.body;

    if (!name || !email) {
      return response.status(400).json({
        message: 'Name and email are required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailOwner = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: request.user._id },
    });

    if (emailOwner) {
      return response.status(409).json({ message: 'Email is already registered' });
    }

    request.user.name = name.trim();
    request.user.email = normalizedEmail;
    await request.user.save();

    return response.status(200).json({
      message: 'Profile updated successfully',
      user: cleanUser(request.user),
    });
  } catch (error) {
    return response.status(500).json({ message: 'Unable to update profile' });
  }
}

module.exports = {
  register,
  login,
  getCurrentUser,
  updateProfile,
};
