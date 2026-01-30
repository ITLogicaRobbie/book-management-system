const express = require('express');
const { connectDB } = require('./config/db');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// 配置环境变量
dotenv.config();

// 创建 Express 应用
const app = express();

// 配置中间件
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 应用日志中间件
app.use(require('./middleware/logger'));

// 配置静态文件目录
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 配置速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP限制100个请求
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// 注册路由
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/bookshelves', require('./routes/bookshelfRoutes'));
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/logs', require('./routes/logRoutes'));

// 根路由
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Book Management API' });
});

// 404 路由
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

// 启动服务器
const PORT = process.env.PORT || 5000;

// 连接数据库并启动服务器
const startServer = async () => {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

startServer();