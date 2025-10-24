import { HydratedDocument, ObjectId, Schema, model } from 'mongoose';

export interface NameObject {
  th: string;
  en: string;
}

export interface ILotto {
  _id?: ObjectId;
  code: string;
  name: NameObject;
  openTime: string;
  openInterval: string;
  closeTime: string;
  closeInterval: string;
  timeclose?: string;
  interval?: string;
  sortOrder: number;
  enabled: boolean;
  createdAt?: Date;
  createdBy?: ObjectId;
  updatedAt?: Date;
  updatedBy?: ObjectId;
}

export type ILottoDoc = HydratedDocument<ILotto>;

const lottoSchema = new Schema<ILotto>({
  code: { type: String, index: true },
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  openTime: { type: String, default: '' },
  openInterval: { type: String, default: '' },
  closeTime: { type: String, default: '' },
  closeInterval: { type: String, default: '' },
  timeclose: { type: String, required: false },
  interval: { type: String, required: false },
  sortOrder: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, default: null },
  updatedAt: { type: Date, default: null },
  updatedBy: { type: Schema.Types.ObjectId, default: null },
}, {
  collection: 'lottos' // กำหนดชื่อ collection ที่ต้องการ
});

export const Lotto = model<ILotto>('Lotto', lottoSchema);

export function serializeLotto(lotto: ILottoDoc) {
  return {
    id: lotto._id,
    code: lotto.code,
    name: lotto.name,
    openTime: lotto.openTime,
    openInterval: lotto.openInterval,
    closeTime: lotto.closeTime,
    closeInterval: lotto.closeInterval,
    timeclose: lotto.timeclose,
    interval: lotto.interval,
    sortOrder: lotto.sortOrder,
    enabled: lotto.enabled,
    createdAt: lotto.createdAt,
    createdBy: lotto.createdBy,
    updatedAt: lotto.updatedAt,
    updatedBy: lotto.updatedBy,
  };
}

export function serializeLottos(lottos: ILottoDoc[]) {
  return Promise.all(lottos.map(serializeLotto));
} 