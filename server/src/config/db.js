import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connect Mongoose to the configured MongoDB URI, or start an in-memory
 * MongoDB instance for zero-config local development when MONGODB_URI is unset.
 */
export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return { mode: memoryServer ? 'memory' : 'external' };
  }

  const hasExternalUri =
    env.mongodbUri &&
    !env.mongodbUri.includes('<username>') &&
    !env.mongodbUri.includes('<cluster>');

  if (hasExternalUri) {
    await mongoose.connect(env.mongodbUri);
    console.log('[DB] Connected to external MongoDB');
    return { mode: 'external' };
  }

  if (env.nodeEnv !== 'production' && env.useInMemoryDb) {
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'autoscan_ai' },
    });
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log('[DB] Connected to local MongoMemoryServer (dev fallback)');
    return { mode: 'memory' };
  }

  throw new Error('MONGODB_URI is not configured and in-memory fallback is disabled.');
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
