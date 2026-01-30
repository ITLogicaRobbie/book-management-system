const Book = require('../models/Book');
const Bookshelf = require('../models/Bookshelf');
const fs = require('fs');

const bookController = {
  // 获取所有图书
  getAllBooks: async (req, res) => {
    try {
      const books = await Book.findAll({ include: [{ model: Bookshelf }] });
      res.status(200).json(books);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 获取单个图书
  getBookById: async (req, res) => {
    try {
      const book = await Book.findByPk(req.params.id, { include: [{ model: Bookshelf }] });
      if (!book) {
        return res.status(404).json({ message: 'Book not found.' });
      }
      res.status(200).json(book);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 创建图书
  createBook: async (req, res) => {
    try {
      const { title, author, isbn, publisher, publishDate, description, bookshelfId } = req.body;
      
      // 创建图书对象
      const bookData = {
        title,
        author,
        isbn,
        publisher,
        publishDate,
        description,
        bookshelfId
      };
      
      // 如果有封面图片上传
      if (req.file) {
        bookData.coverImage = req.file.filename;
      }
      
      // 创建新图书
      const book = await Book.create(bookData);
      
      // 关联书架信息
      const savedBook = await Book.findByPk(book.id, { include: [{ model: Bookshelf }] });
      res.status(201).json(savedBook);
    } catch (error) {
      // 如果有文件上传，删除上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 更新图书
  updateBook: async (req, res) => {
    try {
      const { title, author, isbn, publisher, publishDate, description, bookshelfId } = req.body;
      
      // 查找图书
      const book = await Book.findByPk(req.params.id);
      if (!book) {
        // 如果有文件上传，删除上传的文件
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(404).json({ message: 'Book not found.' });
      }
      
      // 更新图书信息
      const updateData = {};
      if (title) updateData.title = title;
      if (author) updateData.author = author;
      if (isbn) updateData.isbn = isbn;
      if (publisher) updateData.publisher = publisher;
      if (publishDate) updateData.publishDate = publishDate;
      if (description) updateData.description = description;
      if (bookshelfId) updateData.bookshelfId = bookshelfId;
      updateData.updatedAt = new Date();
      
      // 如果有新的封面图片上传
      if (req.file) {
        // 删除旧的封面图片
        if (book.coverImage) {
          const oldImagePath = `./uploads/${book.coverImage}`;
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
        // 设置新的封面图片
        updateData.coverImage = req.file.filename;
      }
      
      await book.update(updateData);
      
      // 关联书架信息
      const updatedBook = await Book.findByPk(book.id, { include: [{ model: Bookshelf }] });
      res.status(200).json(updatedBook);
    } catch (error) {
      // 如果有文件上传，删除上传的文件
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ message: 'Internal server error.' });
    }
  },
  
  // 删除图书
  deleteBook: async (req, res) => {
    try {
      const book = await Book.findByPk(req.params.id);
      if (!book) {
        return res.status(404).json({ message: 'Book not found.' });
      }
      
      // 删除封面图片
      if (book.coverImage) {
        const imagePath = `./uploads/${book.coverImage}`;
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }
      
      // 删除图书
      await book.destroy();
      res.status(200).json({ message: 'Book deleted successfully.' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error.' });
    }
  }
};

module.exports = bookController;