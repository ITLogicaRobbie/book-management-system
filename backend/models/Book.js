const { booksDB, bookshelvesDB } = require('../config/db');
const Bookshelf = require('./Bookshelf');

class Book {
  constructor(data) {
    this.id = data._id;
    this.title = data.title;
    this.author = data.author;
    this.isbn = data.isbn;
    this.publisher = data.publisher;
    this.publishDate = data.publishDate;
    this.description = data.description;
    this.coverImage = data.coverImage;
    this.bookshelfId = data.bookshelfId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.bookshelf = data.bookshelf;
  }

  // Find book by id
  static async findByPk(id, options = {}) {
    return new Promise((resolve, reject) => {
      booksDB.findOne({ _id: id }, (err, bookData) => {
        if (err) reject(err);
        if (!bookData) {
          resolve(null);
          return;
        }
        
        // Include bookshelf if requested
        if (options.include && options.include.length > 0) {
          bookshelvesDB.findOne({ _id: bookData.bookshelfId }, (err, bookshelfData) => {
            if (err) reject(err);
            bookData.bookshelf = bookshelfData;
            resolve(new Book(bookData));
          });
        } else {
          resolve(new Book(bookData));
        }
      });
    });
  }

  // Get all books
  static async findAll(options = {}) {
    return new Promise((resolve, reject) => {
      booksDB.find({}, (err, booksData) => {
        if (err) reject(err);
        
        // Include bookshelf if requested
        if (options.include && options.include.length > 0) {
          const booksWithBookshelf = [];
          let processed = 0;
          
          if (booksData.length === 0) {
            resolve([]);
            return;
          }
          
          booksData.forEach(bookData => {
            bookshelvesDB.findOne({ _id: bookData.bookshelfId }, (err, bookshelfData) => {
              if (err) reject(err);
              bookData.bookshelf = bookshelfData;
              booksWithBookshelf.push(new Book(bookData));
              processed++;
              
              if (processed === booksData.length) {
                resolve(booksWithBookshelf);
              }
            });
          });
        } else {
          resolve(booksData.map(bookData => new Book(bookData)));
        }
      });
    });
  }

  // Create book
  static async create(data) {
    data.createdAt = new Date();
    data.updatedAt = new Date();
    
    return new Promise((resolve, reject) => {
      booksDB.insert(data, (err, bookData) => {
        if (err) reject(err);
        resolve(new Book(bookData));
      });
    });
  }

  // Update book
  async update(data) {
    data.updatedAt = new Date();
    
    return new Promise((resolve, reject) => {
      booksDB.update({ _id: this.id }, { $set: data }, {}, (err) => {
        if (err) reject(err);
        // Reload book data
        booksDB.findOne({ _id: this.id }, (err, updatedBookData) => {
          if (err) reject(err);
          Object.assign(this, new Book(updatedBookData));
          resolve(this);
        });
      });
    });
  }

  // Delete book
  async destroy() {
    return new Promise((resolve, reject) => {
      booksDB.remove({ _id: this.id }, {}, (err) => {
        if (err) reject(err);
        resolve();
      });
    });
  }
}

module.exports = Book;