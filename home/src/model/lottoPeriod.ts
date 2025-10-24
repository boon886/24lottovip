import { HydratedDocument, ObjectId, Schema, model, Model } from 'mongoose';

export interface NameObject {
  th: string;
  en: string;
}

export enum LottoPeriodStatus {
  DRAFT = 'DRAFT',
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  COMPLETED = 'COMPLETED'
}

export interface ILottoPeriod {
  _id?: ObjectId;
  lottoId: ObjectId;
  name: NameObject;
  round: number;
  status: LottoPeriodStatus;
  openAt: Date;
  closeAt: Date;
  createdAt?: Date;
  result?: any;
  detail?: [{
    img_link?: string;
    [key: string]: any;
  }];
}

export type ILottoPeriodDoc = HydratedDocument<ILottoPeriod>;

interface ILottoPeriodModel extends Model<ILottoPeriod> {
  getTodayPeriods(): Promise<ILottoPeriodDoc[]>;
  getAllPeriods(): Promise<ILottoPeriodDoc[]>;
}

const lottoPeriodSchema = new Schema<ILottoPeriod>({
  lottoId: { type: Schema.Types.ObjectId, ref: 'lottos', required: true },
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  round: { type: Number, required: true },
  status: { 
    type: String, 
    enum: Object.values(LottoPeriodStatus),
    default: LottoPeriodStatus.DRAFT 
  },
  openAt: { type: Date, required: true },
  closeAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  result: { type: Schema.Types.Mixed },
  detail: [{ type: Schema.Types.Mixed }]
}, {
  collection: 'lotto_periods',
  strict: false
});

// Static method เพื่อดึงข้อมูลหวยที่เปิดในวันนี้
lottoPeriodSchema.statics.getTodayPeriods = function() {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  
  return this.find({
    $or: [
      {
        openAt: { $gte: startOfDay, $lt: endOfDay }
      },
      {
        closeAt: { $gte: startOfDay, $lt: endOfDay }
      },
      {
        openAt: { $lt: startOfDay },
        closeAt: { $gt: endOfDay }
      }
    ]
  }).populate('lottoId').sort({ openAt: 1 });
};

// Static method เพื่อดึงข้อมูลหวยทั้งหมด (สำหรับ debug)
lottoPeriodSchema.statics.getAllPeriods = function() {
  return this.find({}).populate('lottoId').sort({ openAt: 1 }).limit(10);
};

// Helper function เพื่อตรวจสอบสถานะปัจจุบัน
export const getCurrentStatus = (period: ILottoPeriod): string => {
  const now = new Date();
  
  if (period.status === LottoPeriodStatus.COMPLETED) {
    return 'COMPLETED';
  }
  
  if (now < period.openAt) {
    return 'WAITING'; // รอเปิด
  }
  
  if (now >= period.openAt && now <= period.closeAt) {
    return 'OPEN'; // เปิดรับแทง
  }
  
  if (now > period.closeAt) {
    return 'CLOSED'; // ปิดรับแทง
  }
  
  return period.status;
};

export const LottoPeriod = model<ILottoPeriod>('lotto_period', lottoPeriodSchema);

// Helper function สำหรับแปลงข้อมูลให้เหมาะกับ frontend
export const serializeLottoPeriods = async (lottoPeriods: ILottoPeriodDoc[]) => {
  return lottoPeriods.map(period => {
    const periodObj = period.toObject ? period.toObject() : period;
    
    // ดึงรูปภาพจาก detail[0].img_link
    const imageLink = periodObj.detail && periodObj.detail[0] && periodObj.detail[0].img_link 
      ? periodObj.detail[0].img_link 
      : null;
    
    return {
      ...periodObj,
      id: periodObj._id?.toString(),
      currentStatus: getCurrentStatus(periodObj),
      imageLink,
      openTime: periodObj.openAt ? new Date(periodObj.openAt).toLocaleTimeString('th-TH', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }) : '',
      closeTime: periodObj.closeAt ? new Date(periodObj.closeAt).toLocaleTimeString('th-TH', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }) : '',
      openDate: periodObj.openAt ? new Date(periodObj.openAt).toLocaleDateString('th-TH') : '',
      closeDate: periodObj.closeAt ? new Date(periodObj.closeAt).toLocaleDateString('th-TH') : ''
    };
  });
}; 