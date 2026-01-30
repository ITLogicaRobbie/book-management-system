const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

// 获取所有用户（需要认证）
router.get('/', auth, userController.getAllUsers);

// 获取单个用户（需要认证）
router.get('/:id', auth, userController.getUserById);

// 创建用户（需要admin权限）
router.post('/', auth, rbac('admin'), userController.createUser);

// 更新用户（需要admin权限）
router.put('/:id', auth, rbac('admin'), userController.updateUser);

// 删除用户（需要admin权限）
router.delete('/:id', auth, rbac('admin'), userController.deleteUser);

module.exports = router;