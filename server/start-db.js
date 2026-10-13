const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db_data');

if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath);
}

(async () => {
  const mongod = await MongoMemoryServer.create({
    instance: {
      port: 27017,
      ip: '127.0.0.1',
      dbPath: dbPath,
      storageEngine: 'wiredTiger',
    }
  });

  console.log(`MongoDB successfully started on ${mongod.getUri()}`);
  console.log(`Data is persisting in: ${dbPath}`);
  console.log('You can now connect MongoDB Compass to mongodb://127.0.0.1:27017/');
})();
