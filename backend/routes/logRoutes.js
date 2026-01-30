const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

// 获取操作日志列表（需要admin权限）
router.get('/', auth, rbac('admin'), logController.getLogs);

// 获取单个操作日志（需要admin权限）
router.get('/:id', auth, rbac('admin'), logController.getLogById);

module.exports = router;