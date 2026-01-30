const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// 登录路由
router.post('/login', authController.login);

// 获取当前用户信息路由
router.get('/me', require('../middleware/auth'), authController.getCurrentUser);

module.exports = router;