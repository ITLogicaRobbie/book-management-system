const User = require('../models/User');

const userController = {
  // 获取所有用户
  getAllUsers: async (req, res) => {
    try {
      const users = await User.findAll({ attributes: { exclude: ['password'] } });
      res.status(200).json(users);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 获取单个用户
  getUserById: async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }
      res.status(200).json(user);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 创建用户
  createUser: async (req, res) => {
    try {
      const { username, password, role } = req.body;
      
      // 检查用户名是否已存在
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ message: 'Username already exists.' });
      }
      
      // 创建新用户
      const user = await User.create({ username, password, role });
      
      // 返回用户信息（不包含密码）
      res.status(201).json({ id: user.id, username: user.username, role: user.role });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 更新用户
  updateUser: async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }
      
      // 检查是否为admin用户（admin只读）
      if (user.role === 'admin') {
        return res.status(403).json({ message: 'Admin user is read-only.' });
      }
      
      // 更新用户信息
      const { username, password, role } = req.body;
      const updateData = {};
      if (username) updateData.username = username;
      if (password) updateData.password = password;
      if (role) updateData.role = role;
      updateData.updatedAt = new Date();
      
      await user.update(updateData);
      
      // 返回更新后的用户信息（不包含密码）
      res.status(200).json({ id: user.id, username: user.username, role: user.role });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 删除用户
  deleteUser: async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }
      
      // 检查是否为admin用户（admin只读）
      if (user.role === 'admin') {
        return res.status(403).json({ message: 'Admin user is read-only.' });
      }
      
      // 删除用户
      await user.destroy();
      res.status(200).json({ message: 'User deleted successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  }
};

module.exports = userController;