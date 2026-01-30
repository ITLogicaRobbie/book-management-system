const Datastore = require('nedb');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

// 创建数据目录
const fs = require('fs');
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 创建数据库实例
const usersDB = new Datastore({ filename: path.join(dataDir, 'users.db'), autoload: true });
const bookshelvesDB = new Datastore({ filename: path.join(dataDir, 'bookshelves.db'), autoload: true });
const booksDB = new Datastore({ filename: path.join(dataDir, 'books.db'), autoload: true });
const logsDB = new Datastore({ filename: path.join(dataDir, 'logs.db'), autoload: true });

// 为_id字段添加索引
usersDB.ensureIndex({ fieldName: '_id', unique: true });
usersDB.ensureIndex({ fieldName: 'username', unique: true });
bookshelvesDB.ensureIndex({ fieldName: '_id', unique: true });
bookshelvesDB.ensureIndex({ fieldName: 'name', unique: true });
booksDB.ensureIndex({ fieldName: '_id', unique: true });
logsDB.ensureIndex({ fieldName: '_id', unique: true });

const connectDB = async () => {
  try {
    console.log('NeDB connected successfully');
    
    // 初始化数据库
    await initDatabase();
    
    return {
      usersDB,
      bookshelvesDB,
      booksDB,
      logsDB
    };
  } catch (error) {
    console.error('NeDB connection error:', error);
    process.exit(1);
  }
};

const initDatabase = async () => {
  try {
    // 初始化用户数据
    await initUsers();
    
    // 初始化书架数据
    await initBookshelves();
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
};

const initUsers = async () => {
  return new Promise((resolve, reject) => {
    usersDB.count({}, (err, count) => {
      if (err) reject(err);
      
      if (count === 0) {
        // 创建默认管理员用户
        const bcrypt = require('bcryptjs');
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync('admin', salt);
        
        usersDB.insert({
          username: 'admin',
          password: hashedPassword,
          role: 'admin',
          createdAt: new Date(),
          updatedAt: new Date()
        }, (err) => {
          if (err) reject(err);
          console.log('Default admin user created: admin/admin');
          resolve();
        });
      } else {
        resolve();
      }
    });
  });
};

const initBookshelves = async () => {
  return new Promise((resolve, reject) => {
    bookshelvesDB.count({}, (err, count) => {
      if (err) reject(err);
      
      if (count === 0) {
        // 创建默认书架
        bookshelvesDB.insert({
          name: '默认书架',
          description: '系统默认书架',
          createdAt: new Date(),
          updatedAt: new Date()
        }, (err) => {
          if (err) reject(err);
          resolve();
        });
      } else {
        resolve();
      }
    });
  });
};

module.exports = {
  connectDB,
  usersDB,
  bookshelvesDB,
  booksDB,
  logsDB
};