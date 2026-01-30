const Log = require('../models/Log');

const logger = async (req, res, next) => {
  // 记录请求开始时间
  const start = Date.now();
  
  // 捕获原始的res.send方法
  const originalSend = res.send;
  
  // 重写res.send方法
  res.send = function(body) {
    // 计算请求处理时间
    const duration = Date.now() - start;
    
    // 记录操作日志
    if (req.user) {
      const logData = {
        userId: req.user.id,
        username: req.user.username,
        action: req.method,
        resource: req.path,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      };
      
      // 保存日志到数据库
      Log.create(logData).catch(err => console.error('Failed to save log:', err));
    }
    
    // 调用原始的res.send方法
    return originalSend.call(this, body);
  };
  
  next();
};

module.exports = logger;