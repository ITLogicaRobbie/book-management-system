const { logsDB, usersDB } = require('../config/db');
const User = require('./User');

class Log {
  constructor(data) {
    this.id = data._id;
    this.userId = data.userId;
    this.username = data.username;
    this.action = data.action;
    this.resource = data.resource;
    this.resourceId = data.resourceId;
    this.ipAddress = data.ipAddress;
    this.userAgent = data.userAgent;
    this.createdAt = data.createdAt;
    this.user = data.user;
  }

  // Find log by id
  static async findByPk(id, options = {}) {
    return new Promise((resolve, reject) => {
      logsDB.findOne({ _id: id }, (err, logData) => {
        if (err) reject(err);
        if (!logData) {
          resolve(null);
          return;
        }
        
        // Include user if requested
        if (options.include && options.include.length > 0) {
          usersDB.findOne({ _id: logData.userId }, (err, userData) => {
            if (err) reject(err);
            logData.user = userData;
            resolve(new Log(logData));
          });
        } else {
          resolve(new Log(logData));
        }
      });
    });
  }

  // Get all logs with pagination
  static async findAndCountAll(options = {}) {
    const { where = {}, offset = 0, limit = 10, order = [['createdAt', 'DESC']] } = options;
    
    return new Promise((resolve, reject) => {
      // Count total logs
      logsDB.count(where, (err, total) => {
        if (err) reject(err);
        
        // Find logs with pagination
        logsDB.find(where)
          .sort({ createdAt: -1 })
          .skip(offset)
          .limit(limit)
          .exec((err, logsData) => {
            if (err) reject(err);
            
            // Include user if requested
            if (options.include && options.include.length > 0) {
              const logsWithUser = [];
              let processed = 0;
              
              if (logsData.length === 0) {
                resolve({ rows: [], count: total });
                return;
              }
              
              logsData.forEach(logData => {
                usersDB.findOne({ _id: logData.userId }, (err, userData) => {
                  if (err) reject(err);
                  logData.user = userData;
                  logsWithUser.push(new Log(logData));
                  processed++;
                  
                  if (processed === logsData.length) {
                    resolve({ rows: logsWithUser, count: total });
                  }
                });
              });
            } else {
              resolve({ rows: logsData.map(logData => new Log(logData)), count: total });
            }
          });
      });
    });
  }

  // Create log
  static async create(data) {
    data.createdAt = new Date();
    
    return new Promise((resolve, reject) => {
      logsDB.insert(data, (err, logData) => {
        if (err) reject(err);
        resolve(new Log(logData));
      });
    });
  }
}

module.exports = Log;