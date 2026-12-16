const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(request, response, next) {
  try {
    const authorization = request.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return response.status(401).json({ message: 'Authentication required' });
    }

    const token = authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return response.status(401).json({ message: 'Invalid authentication token' });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return response.status(401).json({ message: 'User no longer exists' });
    }

    request.user = user;
    next();
  } catch (error) {
    return response.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = protect;
