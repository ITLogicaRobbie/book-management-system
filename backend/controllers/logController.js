const Log = require('../models/Log');
const User = require('../models/User');

const logController = {
  // 获取操作日志列表
  getLogs: async (req, res) => {
    try {
      const { page = 1, limit = 10, userId, action, resource } = req.query;
      
      // 构建查询条件
      const where = {};
      if (userId) where.userId = userId;
      if (action) where.action = action;
      if (resource) where.resource = resource;
      
      // 计算跳过的记录数
      const offset = (parseInt(page) - 1) * parseInt(limit);
      
      // 查询日志
      const { rows: logs, count: total } = await Log.findAndCountAll({
        where,
        include: [{ model: User }],
        offset,
        limit: parseInt(limit),
        order: [['createdAt', 'DESC']]
      });
      
      res.status(200).json({
        logs,
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 获取单个操作日志
  getLogById: async (req, res) => {
    try {
      const log = await Log.findByPk(req.params.id, { include: [{ model: User, attributes: ['id', 'username'] }] });
      if (!log) {
        return res.status(404).json({ message: 'Log not found.' });
      }
      res.status(200).json(log);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  }
};

module.exports = logController;