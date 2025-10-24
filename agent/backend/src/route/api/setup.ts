/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express'
import Role, { RoleType } from '../../models/role'
import { passwordHash } from '../../utils'
import LottoCategory, { Lotto } from '../../models/lotto'
import User from '../../models/user'
import PayRate, { RateNameObject } from '../../models/payRate'
import type { IPayRate } from '../../models/payRate'
import type { IShareRate } from '../../models/shareRate'
import type { IMinMaxRate } from '../../models/minMax'
import type { IEnableLotto } from '../../models/enableLotto'
import type { IUserPayRate } from '../../models/userPayRate'

const route = Router()
const isProd = false
const enableSetup = true

const defaultAdminUsername = process.env.DEFAULT_ADMIN_USERNAME || 'admin'
const defaultAdminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin'


route.get('/fix', async (req, res) => {
  if (!req.query.confirm) {
    return res.send(`Caution: this action will be remove all user data, are you sure?<br><a href="?confirm=1">Yes, I want to continue.</a>`).end()
  }
  const start = Date.now()

  const lottos = await Lotto.find({})
  const payRates = await PayRate.find({})

  // Fix pay rate
  await Promise.all(payRates.map(payRate => {
    payRate.lottos = lottos.map(lotto => {
      return {
        lottoId: lotto._id,
        enabled: true,
        rate: {
          '3บน': 850,
          '3ล่าง': 153,
          '3โต้ด': 133,
          '2บน': 98,
          '2ล่าง': 98,
          '2โต้ด': 0,
          'วิ่งบน': 3,
          'วิ่งล่าง': 4,
        },
        commission: {
          '3บน': 5,
          '3ล่าง': 5,
          '3โต้ด': 7,
          '2บน': 0,
          '2ล่าง': 0,
          '2โต้ด': 0,
          'วิ่งบน': 12,
          'วิ่งล่าง': 12,
        },
      }
    })
    return payRate.save()
  }))

  const admin = await User.findOne({
    type: 'admin',
  })

  if (!admin) return res.send('Error: admin_not_found').end()

  // Fix admin rate
  const adminPayRates = payRates.map(payRate => {
    return {
      rateId: payRate._id,
      name: payRate.name,
      default: payRate.default,
      enabled: payRate.enabled,
      lottos: payRate.lottos.map(lotto => {
        return {
          lottoId: lotto.lottoId,
          enabled: lotto.enabled,
          rate: lotto.rate,
          commission: lotto.commission,
        }
      })
    }
  }) as IUserPayRate[]
  const adminShareRates = [] as IShareRate[]
  const adminMinMaxRates = [] as IMinMaxRate[]
  const adminEnableLottos = [] as IEnableLotto[]

  for (const lotto of lottos) {
    adminShareRates.push({
      lottoId: lotto._id,
      enabled: true,
      receive_rate: 100,
      keep_rate: 0,
      parent_keep_rate: 0,
      downline_rate: 0,
    })

    adminMinMaxRates.push({
      lottoId: lotto._id,
      enabled: true,
      min: RateNameObject(1),
      max: RateNameObject(10000),
    })

    adminEnableLottos.push({
      lottoId: lotto._id,
      enabled: true,
    })
  }

  admin.payRates = adminPayRates as any
  admin.shareRates = adminShareRates as any
  admin.minMaxRates = adminMinMaxRates as any
  admin.enableLottos = adminEnableLottos as any

  await admin.save()

  const users = await User.find({
    _id: {
      $not: {
        $eq: admin?._id,
      }
    }
  })

  await Promise.all(users.map(user => {
    user.payRates = adminPayRates as any
    user.shareRates = adminShareRates as any
    user.minMaxRates = adminMinMaxRates as any
    user.enableLottos = adminEnableLottos as any

    return user.save()
  }))

  const end = Date.now()
  res.send(`Success (In ${(end - start) / 1000}s)`).end()
})

if (!isProd && enableSetup) {
  route.get('/', async (req, res) => {
    // Clear old roles
    await Role.deleteMany({})

    // Create new roles
    const adminRole = await Role.create({
      level: 0,
      name: {
        th: 'ADMIN',
        en: 'ADMIN',
      },
      type: RoleType.ADMIN,
    })

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const superRole = await Role.create({
      level: 1,
      name: {
        th: 'Super',
        en: 'Super',
      },
      type: RoleType.AGENT,
    })

    await Role.create({
      level: 2,
      name: {
        th: 'Master',
        en: 'Master',
      },
      type: RoleType.AGENT,
    })

    for (let i = 1; i <= 9; i++) {
      await Role.create({
        level: 10 + i,
        name: {
          th: 'เอเย่นต์ ' + i,
          en: 'AGENT ' + i,
        },
        type: RoleType.AGENT,
      })
    }

    await Role.create({
      level: 999,
      name: {
        th: 'สมาชิก',
        en: 'MEMBER',
      },
      type: RoleType.MEMBER,
    })

    // Lotto
    await LottoCategory.deleteMany({})
    await Lotto.deleteMany({})

    await LottoCategory.create({
      name: {
        th: 'หวยรัฐบาลไทย',
        en: 'Thai Goverment Lotto',
      },
      items: [
        await Lotto.create({
          name: {
            th: 'หวยรัฐบาลไทย',
            en: 'Thai Goverment',
          },
          timeclose: '15:20',
          interval: 'm116',
        }),
        await Lotto.create({
          name: {
            th: 'หวยออมสิน',
            en: 'หวยออมสิน',
          },
          timeclose: '10:00',
          interval: 'm116',
        }),
        await Lotto.create({
          name: {
            th: 'หวย ธกส',
            en: 'หวย ธกส',
          },
          timeclose: '10:20',
          interval: 'm116',
        })
      ]
    })

    await LottoCategory.create({
      name: {
        th: 'หวยต่างประเทศ',
        en: 'Worldwide Lotto',
      },
      items: [
        await Lotto.create({
          name: {
            th: 'หวยแม่โขง ทูเดย์',
            en: 'หวยแม่โขง ทูเดย์',
          },
          timeclose: '11:15',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยแม่โขงสตาร์',
            en: 'หวยแม่โขงสตาร์',
          },
          timeclose: '15:15',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยฮานอย พิเศษ',
            en: 'หวยฮานอย พิเศษ"',
          },
          timeclose: '17:10',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยแม่โขง พิเศษ',
            en: 'หวยแม่โขง พิเศษ',
          },
          timeclose: '17:15',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยฮานอย',
            en: 'หวยฮานอย',
          },
          timeclose: '18:10',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยแม่โขง',
            en: 'หวยแม่โขง',
          },
          timeclose: '18:15',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยฮานอย VIP',
            en: 'หวยฮานอย VIP',
          },
          timeclose: '19:10',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยแม่โขง VIP',
            en: 'หวยแม่โขง VIP',
          },
          timeclose: '19:15',
          interval: 'dialy',
        }),
        await Lotto.create({
          name: {
            th: 'หวยลาวพัฒนา',
            en: 'หวยลาวพัฒนา',
          },
          timeclose: '20:20',
          interval: 'w135',
        }),
        await Lotto.create({
          name: {
            th: 'หวยแม่โขงพัฒนา',
            en: 'หวยแม่โขงพัฒนา',
          },
          timeclose: '21:15',
          interval: 'dialy',
        }),
      ]
    })

    await LottoCategory.create({
      name: {
        th: 'หวยหุ้น',
        en: 'Stock Lotto',
      },
      items: [
        await Lotto.create({
          name: {
            th: 'นิเคอิ รอบเช้า',
            en: 'นิเคอิ รอบเช้า',
          },
          timeclose: '9:25',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'จีน รอบเช้า',
            en: 'จีน รอบเช้า',
          },
          timeclose: '10:20',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'ฮั่งเส็ง รอบเช้า',
            en: 'ฮั่งเส็ง รอบเช้า',
          },
          timeclose: '10:55',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นไต้หวัน',
            en: 'หุ้นไต้หวัน',
          },
          timeclose: '12:10',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นเกาหลี',
            en: 'หุ้นเกาหลี',
          },
          timeclose: '12:45',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'นิเคอิ รอบบ่าย',
            en: 'นิเคอิ รอบบ่าย',
          },
          timeclose: '12:55',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'จีน รอบบ่าย',
            en: 'จีน รอบบ่าย',
          },
          timeclose: '13:45',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'ฮั่งเส็ง รอบบ่าย',
            en: 'ฮั่งเส็ง รอบบ่าย',
          },
          timeclose: '14:55',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นสิงคโปร์',
            en: 'หุ้นสิงคโปร์',
          },
          timeclose: '15:55',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นไทยปิดเย็น',
            en: 'หุ้นไทยปิดเย็น',
          },
          timeclose: '16:05',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นอินเดีย',
            en: 'หุ้นอินเดีย',
          },
          timeclose: '16:50',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หวยมาเลเซีย',
            en: 'หวยมาเลเซีย',
          },
          timeclose: '18:10',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นเยอรมัน',
            en: 'หุ้นเยอรมัน',
          },
          timeclose: '22:15',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นอังกฤษ',
            en: 'หุ้นอังกฤษ',
          },
          timeclose: '22:15',
          interval: 'w12345',
        }),
        await Lotto.create({
          name: {
            th: 'หุ้นรัสเซีย',
            en: 'หุ้นรัสเซีย',
          },
          timeclose: '22:30',
          interval: 'w12345',
        }),
      ]
    })

    await LottoCategory.create({
      name: {
        th: 'หวยยี่กี่',
        en: 'Yeke Lotto',
      },
      items: [],
    })

    await LottoCategory.create({
      name: {
        th: 'หวยคริปโต',
        en: 'Crypto Lotto',
      },
      items: [],
    })

    // Admin user
    let existAdminUser = await User.findOne({ username: defaultAdminUsername })
    if (!existAdminUser) {
      existAdminUser = await User.create({
        username: defaultAdminUsername,
        password: await passwordHash(defaultAdminPassword),
        role: adminRole._id,
        type: 'admin',
      })
    } else {
      existAdminUser.role = adminRole._id
      await existAdminUser.save()
    }

    // Pay rate
    await PayRate.deleteMany()
    const lottos = await Lotto.find()
    for (const rate of [98, 95, 92, 90, 80, 70, 60]) {
      const rates: IPayRate['lottos'] = []

      for (const lotto of lottos) {
        rates.push({
          lottoId: lotto._id,
          enabled: true,
          rate: {
            '3บน': 850,
            '3ล่าง': 153,
            '3โต้ด': 133,
            '2บน': 98,
            '2ล่าง': 98,
            '2โต้ด': 0,
            'วิ่งบน': 3,
            'วิ่งล่าง': 4,
          },
          commission: {
            '3บน': 5,
            '3ล่าง': 5,
            '3โต้ด': 7,
            '2บน': 0,
            '2ล่าง': 0,
            '2โต้ด': 0,
            'วิ่งบน': 12,
            'วิ่งล่าง': 12,
          },
        })
      }

      await PayRate.create({
        name: {
          th: `บาทละ ${rate}`,
          en: `${rate} per bath`,
        },
        default: true,
        enabled: true,
        lottos: rates,
      })
    }

    res.send('Success').end()
  })

  // route.get('/test', async (req, res) => {
  //   const lottos = await Lotto.find()

  //   res.json(lottos).end()
  // })
}

export default route
