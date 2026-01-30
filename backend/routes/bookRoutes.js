const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const upload = require('../middleware/upload');

// 获取所有图书（需要认证）
router.get('/', auth, bookController.getAllBooks);

// 获取单个图书（需要认证）
router.get('/:id', auth, bookController.getBookById);

// 创建图书（需要admin权限，支持封面上传）
router.post('/', auth, rbac('admin'), upload.single('coverImage'), bookController.createBook);

// 更新图书（需要admin权限，支持封面上传）
router.put('/:id', auth, rbac('admin'), upload.single('coverImage'), bookController.updateBook);

// 删除图书（需要admin权限）
router.delete('/:id', auth, rbac('admin'), bookController.deleteBook);

module.exports = router;