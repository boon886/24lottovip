import { MongoClient, Collection } from "mongodb"
import mongoose from 'mongoose'

export async function connectDB() {
  console.log('[Database]', 'Connecting to database....')
  
  // ใช้ MG LOTTO database connection
  const databaseUrl = process.env.DATABASE_URL || 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017'
  const dbName = process.env.DATABASE_DBNAME || 'mglotto'
  
  await mongoose.connect(databaseUrl, {
    dbName: dbName,
  })
  console.log('[Database]', 'Connected to:', databaseUrl, 'DB:', dbName)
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
