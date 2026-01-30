const express = require('express');
const router = express.Router();
const bookshelfController = require('../controllers/bookshelfController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

// 获取所有书架（需要认证）
router.get('/', auth, bookshelfController.getAllBookshelves);

// 获取单个书架（需要认证）
router.get('/:id', auth, bookshelfController.getBookshelfById);

// 创建书架（需要admin权限）
router.post('/', auth, rbac('admin'), bookshelfController.createBookshelf);

// 更新书架（需要admin权限）
router.put('/:id', auth, rbac('admin'), bookshelfController.updateBookshelf);

// 删除书架（需要admin权限）
router.delete('/:id', auth, rbac('admin'), bookshelfController.deleteBookshelf);

module.exports = router;