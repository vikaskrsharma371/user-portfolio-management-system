// MongoDB initialization script
db = db.getSiblingDB('user_portfolio_db');

db.createCollection('users');
db.createCollection('portfolios');
db.createCollection('refresh_tokens');

// Indexes for users
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ fullName: 1 });
db.users.createIndex({ role: 1 });
db.users.createIndex({ createdAt: -1 });

// Indexes for portfolios
db.portfolios.createIndex({ userId: 1 });
db.portfolios.createIndex({ userId: 1, status: 1 });
db.portfolios.createIndex({ createdAt: -1 });

// Indexes for refresh tokens
db.refresh_tokens.createIndex({ token: 1 }, { unique: true });
db.refresh_tokens.createIndex({ userId: 1 });
db.refresh_tokens.createIndex({ expiryDate: 1 }, { expireAfterSeconds: 0 });

print('✅ MongoDB initialized: collections and indexes created.');
