import { CronJob } from 'cron';
import * as DateFNS from 'date-fns'
import consola from 'consola';
import { ILottoDoc } from "../models/lotto";
import LottoPeriod, { LottoPeriodStatus } from "../models/lottoPeriod";

export default class TaskController {

  private cron: CronJob<null, TaskController>
  private cronString: string

  constructor(private lotto: ILottoDoc) {
    this.cronString = interval2Cron(this.lotto.interval, this.lotto.timeclose)
    // this.cron = new CronJob(this.cronString, this.run, null, false, 'Asia/Bangkok', this, false)
    this.cron = CronJob.from({
      cronTime: this.cronString,
      start: false,
      timeZone: 'Asia/Bangkok',
      onTick: this.run.bind(this),
      runOnInit: false,
    })

    this.migrate()
  }

  get isRunning() {
    return this.cron.running
  }

  public async migrate() {
    if (this.lotto.closeInterval === '') {
      this.lotto.openTime = '4:00'

      if (this.lotto.name.th.includes('หวย') && (this.lotto.name.th.includes('ไทย') || this.lotto.name.th.includes('ธกส') || this.lotto.name.th.includes('ออมสิน'))) {
        this.lotto.openInterval = 'before 3 days'
      } else {
        this.lotto.openInterval = this.lotto.interval
      }

      // ['ไทย', 'ธกส', 'ออมสิน'] เปิดก่อน 3 วัน นอกนั้นภายในวันเดียวกัน

      this.lotto.closeTime = this.lotto.timeclose
      this.lotto.closeInterval = this.lotto.interval

      await this.lotto.save()
    }
  }

  public start() {
    consola.success(`Start task of ${this.lotto.name.th}`)
    this.cron.start()
    consola.info('Next run:', this.cron.nextDate().toString())
  }

  public stop() {
    consola.success(`Stop task of ${this.lotto.name.th}`)
    this.cron.stop()
  }

  public async run() {
    // สร้าง openAt เป็น UTC 21:00 (เท่ากับไทย 04:00 วันถัดไป)
    let openDate = new Date()
    openDate.setUTCHours(21, 0, 0, 0)
    
    // สร้าง closeAt เป็น UTC ตามเวลาปิด
    const closeDate = this.cron?.nextDate().toJSDate() || new Date()
    consola.info(`Run task ${this.lotto.name.th}... OpenAt UTC: ${openDate.toISOString()}, CloseAt UTC: ${closeDate.toISOString()}`)

    await LottoPeriod.updateMany({
      lottoId: this.lotto._id,
      $or: [
        { status: LottoPeriodStatus.DRAFT },
        { status: LottoPeriodStatus.OPEN },
      ],
      closeAt: {
        $lte: new Date()
      }
    }, {
      status: LottoPeriodStatus.CLOSED,
    })

    const round = await LottoPeriod.countDocuments({ lottoId: this.lotto._id })
    const period = await LottoPeriod.create({
      lottoId: this.lotto._id,
      name: [this.lotto.name], // แก้ไขให้เป็น Array
      round: round + 1,
      status: LottoPeriodStatus.OPEN,
      openAt: openDate,        // ใช้ UTC โดยตรง
      closeAt: closeDate,      // cron nextDate() ควรเป็น UTC อยู่แล้ว
    })

    consola.success(`Run task ${this.lotto.name.th} finished - Period ID: ${period._id}`)
    consola.info('Next run:', closeDate.toString())
  }
}

export function interval2Cron(interval: string, timeclose: string) {
  // [     0         1         2           3            4           5      ]
  // ['Seconds', 'Minutes', 'Hours', 'Day of month', 'Month', 'Day of week']
  const cron = ['*', '*', '*', '*', '*', '0']

  if (interval === 'dialy') {
    cron[5] = '*'
    cron[4] = '*'
    cron[3] = '*'
  } else if (interval.startsWith('w')) {
    const days = interval.substring(1).split('')
    cron[5] = days.map(n => Number(n)).join(',')
    cron[4] = '*'
    cron[3] = '*'
  } else if (interval.startsWith('m')) {
    const days = interval.substring(1).split('')
    cron[5] = '*'
    cron[4] = '*'
    cron[3] = days.reduce<string[]>((p, c) => {
      if (p.length === 0) return [c]

      const lastIndex = p.length - 1
      const lastNumber = p[lastIndex]
      if (Number(lastNumber) >= Number(c) || lastNumber.length >= 2) {
        p.push(c)
      } else {
        p[lastIndex] = lastNumber.concat(c)
      }

      return p
    }, []).join(',')
  }

  const [hours, minutes] = timeclose.split(':')
  cron[2] = Number(hours).toString()
  cron[1] = Number(minutes).toString()
  cron[0] = '0'

  return cron.join(' ')
}
