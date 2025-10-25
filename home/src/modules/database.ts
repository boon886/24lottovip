import { MongoClient, Collection } from "mongodb"
import mongoose from 'mongoose'

export async function connectDB() {
  console.log('[Database]', 'Connecting to database....')
  
  // ใช้ external MongoDB connection
  const databaseUrl = process.env.DATABASE_URL || 'mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/max_lotto?authSource=admin'
  const dbName = process.env.DATABASE_DBNAME || 'max_lotto'
  
  try {
    await mongoose.connect(databaseUrl, {
      dbName: dbName,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 5,
      maxIdleTimeMS: 30000,
      retryWrites: true,
      retryReads: true,
    })
    console.log('✅ [Database] Connected to:', databaseUrl, 'DB:', dbName)
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('❌ [Database] Connection failed:', errorMessage)
    // Don't throw error immediately, let the app retry
    setTimeout(() => {
      console.log('🔄 [Database] Retrying connection...')
      connectDB()
    }, 5000)
  }
}

export async function disconnectDB() {
  console.log('[Database]', 'Disconnecting from database....')
  await mongoose.disconnect()
  console.log('[Database]', 'Disconnected')
}

export async function getDBCollection(
  conn: MongoClient,
  collection: string
): Promise<Collection> {
  const dbName = process.env.DATABASE_DBNAME || 'mglotto'
  const db = await conn.db(dbName)
  return db.collection(collection)
}
