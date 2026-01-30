const { usersDB } = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.id = data._id;
    this.username = data.username;
    this.password = data.password;
    this.role = data.role;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // Compare password
  async comparePassword(password) {
    return await bcrypt.compare(password, this.password);
  }

  // Find user by username
  static async findOne(where) {
    return new Promise((resolve, reject) => {
      usersDB.findOne(where, (err, userData) => {
        if (err) reject(err);
        resolve(userData ? new User(userData) : null);
      });
    });
  }

  // Find user by id
  static async findByPk(id) {
    return new Promise((resolve, reject) => {
      usersDB.findOne({ _id: id }, (err, userData) => {
        if (err) reject(err);
        resolve(userData ? new User(userData) : null);
      });
    });
  }

  // Get all users
  static async findAll(options = {}) {
    return new Promise((resolve, reject) => {
      usersDB.find({}, (err, usersData) => {
        if (err) reject(err);
        resolve(usersData.map(userData => new User(userData)));
      });
    });
  }

  // Create user
  static async create(data) {
    // Hash password
    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
    }
    
    data.createdAt = new Date();
    data.updatedAt = new Date();
    
    return new Promise((resolve, reject) => {
      usersDB.insert(data, (err, userData) => {
        if (err) reject(err);
        resolve(new User(userData));
      });
    });
  }

  // Update user
  async update(data) {
    // Hash password if it's being updated
    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
    }
    
    data.updatedAt = new Date();
    
    return new Promise((resolve, reject) => {
      usersDB.update({ _id: this.id }, { $set: data }, {}, (err) => {
        if (err) reject(err);
        // Reload user data
        usersDB.findOne({ _id: this.id }, (err, updatedUserData) => {
          if (err) reject(err);
          Object.assign(this, new User(updatedUserData));
          resolve(this);
        });
      });
    });
  }

  // Delete user
  async destroy() {
    return new Promise((resolve, reject) => {
      usersDB.remove({ _id: this.id }, {}, (err) => {
        if (err) reject(err);
        resolve();
      });
    });
  }
}

module.exports = User;