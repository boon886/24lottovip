import consola from 'consola'
import mongoose from 'mongoose'

const mongoURL = process.env.MONGO_URL || 'mongodb://root:root@localhost:27017'

export async function connectDB() {

  try {
    await mongoose.connect(mongoURL, {
      dbName: 'mglotto',
    });
    consola.success('Connection has been established successfully.');
  } catch (error) {
    consola.error('Unable to connect to the database:', error);
  }
}

export async function disconnectDB() {
  await mongoose.connection.close()
}

export default mongoose
