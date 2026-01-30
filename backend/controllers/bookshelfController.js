const Bookshelf = require('../models/Bookshelf');

const bookshelfController = {
  // 获取所有书架
  getAllBookshelves: async (req, res) => {
    try {
      const bookshelves = await Bookshelf.findAll();
      res.status(200).json(bookshelves);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 获取单个书架
  getBookshelfById: async (req, res) => {
    try {
      const bookshelf = await Bookshelf.findByPk(req.params.id);
      if (!bookshelf) {
        return res.status(404).json({ message: 'Bookshelf not found.' });
      }
      res.status(200).json(bookshelf);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 创建书架
  createBookshelf: async (req, res) => {
    try {
      const { name, description } = req.body;
      
      // 检查书架名称是否已存在
      const existingBookshelf = await Bookshelf.findOne({ name });
      if (existingBookshelf) {
        return res.status(400).json({ message: 'Bookshelf name already exists.' });
      }
      
      // 创建新书架
      const bookshelf = await Bookshelf.create({ name, description });
      
      res.status(201).json(bookshelf);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 更新书架
  updateBookshelf: async (req, res) => {
    try {
      const { name, description } = req.body;
      
      // 查找书架
      const bookshelf = await Bookshelf.findByPk(req.params.id);
      if (!bookshelf) {
        return res.status(404).json({ message: 'Bookshelf not found.' });
      }
      
      // 检查书架名称是否已存在
      if (name) {
        const existingBookshelf = await Bookshelf.findOne({ name });
        if (existingBookshelf && existingBookshelf.id !== req.params.id) {
          return res.status(400).json({ message: 'Bookshelf name already exists.' });
        }
      }
      
      // 更新书架信息
      const updateData = {};
      if (name) updateData.name = name;
      if (description) updateData.description = description;
      updateData.updatedAt = new Date();
      
      await bookshelf.update(updateData);
      
      res.status(200).json(bookshelf);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 删除书架
  deleteBookshelf: async (req, res) => {
    try {
      // 查找书架
      const bookshelf = await Bookshelf.findByPk(req.params.id);
      if (!bookshelf) {
        return res.status(404).json({ message: 'Bookshelf not found.' });
      }
      
      // 不允许删除默认书架
      if (bookshelf.name === '默认书架') {
        return res.status(403).json({ message: 'Cannot delete default bookshelf.' });
      }
      
      // 删除书架
      await bookshelf.destroy();
      
      res.status(200).json({ message: 'Bookshelf deleted successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  }
};

module.exports = bookshelfController;