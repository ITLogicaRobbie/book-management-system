const { bookshelvesDB } = require('../config/db');

class Bookshelf {
  constructor(data) {
    this.id = data._id;
    this.name = data.name;
    this.description = data.description;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // Find bookshelf by name
  static async findOne(where) {
    return new Promise((resolve, reject) => {
      bookshelvesDB.findOne(where, (err, bookshelfData) => {
        if (err) reject(err);
        resolve(bookshelfData ? new Bookshelf(bookshelfData) : null);
      });
    });
  }

  // Find bookshelf by id
  static async findByPk(id) {
    return new Promise((resolve, reject) => {
      bookshelvesDB.findOne({ _id: id }, (err, bookshelfData) => {
        if (err) reject(err);
        resolve(bookshelfData ? new Bookshelf(bookshelfData) : null);
      });
    });
  }

  // Get all bookshelves
  static async findAll() {
    return new Promise((resolve, reject) => {
      bookshelvesDB.find({}, (err, bookshelvesData) => {
        if (err) reject(err);
        resolve(bookshelvesData.map(bookshelfData => new Bookshelf(bookshelfData)));
      });
    });
  }

  // Create bookshelf
  static async create(data) {
    data.createdAt = new Date();
    data.updatedAt = new Date();
    
    return new Promise((resolve, reject) => {
      bookshelvesDB.insert(data, (err, bookshelfData) => {
        if (err) reject(err);
        resolve(new Bookshelf(bookshelfData));
      });
    });
  }

  // Update bookshelf
  async update(data) {
    data.updatedAt = new Date();
    
    return new Promise((resolve, reject) => {
      bookshelvesDB.update({ _id: this.id }, { $set: data }, {}, (err) => {
        if (err) reject(err);
        // Reload bookshelf data
        bookshelvesDB.findOne({ _id: this.id }, (err, updatedBookshelfData) => {
          if (err) reject(err);
          Object.assign(this, new Bookshelf(updatedBookshelfData));
          resolve(this);
        });
      });
    });
  }

  // Delete bookshelf
  async destroy() {
    return new Promise((resolve, reject) => {
      bookshelvesDB.remove({ _id: this.id }, {}, (err) => {
        if (err) reject(err);
        resolve();
      });
    });
  }
}

module.exports = Bookshelf;