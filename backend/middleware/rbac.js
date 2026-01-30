const rbac = (requiredRole) => {
  return (req, res, next) => {
    try {
      const userRole = req.user.role;
      
      if (!userRole) {
        return res.status(403).json({ message: 'Access denied. No role assigned.' });
      }
      
      if (requiredRole === 'admin' && userRole !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
      }
      
      next();
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  };
};

module.exports = rbac;