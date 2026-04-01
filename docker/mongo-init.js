db.createCollection('users');
db.createCollection('analyses');
db.createCollection('patterns');

db.users.createIndex({ email: 1 }, { unique: true });
db.analyses.createIndex({ userId: 1 });
db.analyses.createIndex({ createdAt: -1 });
db.patterns.createIndex({ language: 1 });
