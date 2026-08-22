const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

// .env file se database URL read karein
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

// Adapter pass karke Prisma Client initialize karein
const prisma = new PrismaClient({ adapter });

module.exports = prisma;