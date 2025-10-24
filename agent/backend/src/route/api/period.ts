import { Types } from 'mongoose';
import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import { type IUserDoc, getUser } from '../../models/user'
import { LottoPeriodStatus } from '../../models/lottoPeriod'
import { Lotto } from '../../models/lotto';

const route = Router()

route.get('/available', authMiddleware, async (req, res) => {
  await getUser(req.session.user as IUserDoc)

  const aggregate = Lotto.aggregate()

  if (req.query.lotto) {
    aggregate.match({
      _id: Types.ObjectId.createFromHexString(req.query.lotto.toString())
    })
  }

  aggregate.lookup({
    from: "lotto_periods",
    localField: "_id",
    foreignField: "lottoId",
    pipeline: [
      {
        $match: req.query.all ? {} : {
          status: req.query.closed ? LottoPeriodStatus.CLOSED : LottoPeriodStatus.OPEN
        },
      },
      {
        $sort: {
          closeAt: -1
        }
      }
    ],
    as: "periods"
  })

  aggregate.project({
    _id: 1,
    lottoId: "$_id",
    name: 1,
    periods: {
      $map: {
        input: "$periods",
        as: "period",
        in: {
          periodId: "$$period._id",
          round: "$$period.round",
          status: "$$period.status",
          openAt: "$$period.openAt",
          closeAt: "$$period.closeAt",
          createdAt: "$$period.createdAt",
          result: "$$period.result"
        }
      }
    }
  })

  aggregate.match({
    $expr: {
      $gt: [{ $size: "$periods" }, 0]
    }
  })

  const periods = await aggregate.exec()
  res.json(periods.map(period => ({
    lottoId: period.lottoId,
    name: period.name,
    periods: period.periods,
  })))
})

export default route
