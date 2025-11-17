/**
 * Migration Script: Convert limit_lottos from old structure to new structure
 * 
 * Old Structure: Multiple documents per user (1 document per lottoId)
 *   { userId: ObjectId, lottoId: ObjectId, rates: {...} }
 * 
 * New Structure: Single document per user (all lottos in one object)
 *   { userId: ObjectId, lottos: { "lottoId1": { rates: {...} }, ... } }
 */

import 'dotenv/config'
import mongoose, { Types } from 'mongoose'
import { connectDB, disconnectDB } from '../modules/database'
import LimitLotto from '../models/limitLotto'

interface OldLimitLottoDoc {
  _id: Types.ObjectId
  userId: Types.ObjectId
  lottoId: Types.ObjectId
  rates: Record<string, number>
}


//======================================================
async function migrateLimitLottos() {
  try {
    console.log('🔄 Starting migration of limit_lottos collection...')
    
    await connectDB()
    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection failed')
    }

    const collection = db.collection('limit_lottos')
    
    // 1. ตรวจสอบว่ามีข้อมูลเก่าหรือไม่ (มี lottoId field)
    const oldDocsCount = await collection.countDocuments({ lottoId: { $exists: true } })
    console.log(`📊 Found ${oldDocsCount} old format documents`)
    
    if (oldDocsCount === 0) {
      console.log('✅ No old format documents found. Migration not needed.')
      return
    }

    // 2. ดึงข้อมูลเก่าทั้งหมด
    const oldDocs = await collection.find({ lottoId: { $exists: true } }).toArray() as OldLimitLottoDoc[]
    console.log(`📦 Loaded ${oldDocs.length} old documents`)

    // 3. จัดกลุ่มตาม userId
    const groupedByUser = new Map<string, OldLimitLottoDoc[]>()
    
    for (const doc of oldDocs) {
      const userIdStr = doc.userId.toString()
      if (!groupedByUser.has(userIdStr)) {
        groupedByUser.set(userIdStr, [])
      }
      groupedByUser.get(userIdStr)!.push(doc)
    }

    console.log(`👥 Grouped into ${groupedByUser.size} unique users`)

    // 4. สร้างข้อมูลใหม่สำหรับแต่ละ user
    let migratedCount = 0
    let errorCount = 0

    for (const [userIdStr, userDocs] of groupedByUser.entries()) {
      try {
        const userId = new Types.ObjectId(userIdStr)
        
        // สร้าง lottos object จากข้อมูลเก่า
        const lottos: Record<string, { rates: Record<string, number> }> = {}
        
        for (const oldDoc of userDocs) {
          const lottoIdStr = oldDoc.lottoId.toString()
          lottos[lottoIdStr] = {
            rates: oldDoc.rates || {},
          }
        }

        // ตรวจสอบว่ามี document ใหม่อยู่แล้วหรือไม่
        const existingNewDoc = await LimitLotto.findOne({ userId })
        
        if (existingNewDoc) {
          // ถ้ามีอยู่แล้ว ให้ merge ข้อมูล (ไม่ทับข้อมูลใหม่)
          if (existingNewDoc.lottos && typeof existingNewDoc.lottos === 'object') {
            const existingLottos = existingNewDoc.lottos as Record<string, any>
            // เพิ่มข้อมูลเก่าที่ยังไม่มีในข้อมูลใหม่
            for (const [lottoId, item] of Object.entries(lottos)) {
              if (!existingLottos[lottoId]) {
                existingLottos[lottoId] = item
              }
            }
            existingNewDoc.lottos = existingLottos
            existingNewDoc.markModified('lottos')
            await existingNewDoc.save()
            console.log(`✅ Merged old data for user ${userIdStr}`)
          }
        } else {
          // สร้าง document ใหม่
          const newDoc = new LimitLotto({
            userId,
            lottos,
          })
          await newDoc.save()
          console.log(`✅ Created new document for user ${userIdStr} with ${Object.keys(lottos).length} lottos`)
        }

        migratedCount++
      } catch (error) {
        console.error(`❌ Error migrating user ${userIdStr}:`, error)
        errorCount++
      }
    }

    // 5. ลบข้อมูลเก่า (optional - uncomment if you want to delete old data)
    // console.log('🗑️  Deleting old format documents...')
    // const deleteResult = await collection.deleteMany({ lottoId: { $exists: true } })
    // console.log(`✅ Deleted ${deleteResult.deletedCount} old documents`)

    console.log('\n📊 Migration Summary:')
    console.log(`   ✅ Successfully migrated: ${migratedCount} users`)
    console.log(`   ❌ Errors: ${errorCount}`)
    console.log(`   📝 Old documents remaining: ${oldDocsCount} (not deleted - uncomment delete code to remove)`)
    console.log('\n✅ Migration completed!')

  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  } finally {
    await disconnectDB()
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateLimitLottos()
    .then(() => {
      console.log('✅ Migration script completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Migration script failed:', error)
      process.exit(1)
    })
}

export default migrateLimitLottos

