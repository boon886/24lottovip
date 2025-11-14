import type { Express } from 'express'

import SetupRoute from './api/setup'
import CaptchaRoute from './api/captcha'
import UserRoute from './api/user'
import AgentRoute from './api/agent'
import MemberRoute from './api/member'
import LottoRoute from './api/lotto'
import PayRateRoute from './api/payrate'
import AssistantRoute from './api/assistant'
import BillRoute from './api/bill'
import MinMaxRoute from './api/minmax'
import ReportRoute from './api/report'
import PeriodRoute from './api/period'
import ShareRoute from './api/share'
import FinanceRoute from './api/finance'
import LimitRoute from './api/limit'
import ItemsRoute from './api/items'
import ApiKeyRoute from './api/apikey'
import LineOaRoute from './api/line-oa'
import SessionRoute from './session'

export default async function (app: Express) {
  app.use('/api/setup', SetupRoute)
  app.use('/api/captcha', CaptchaRoute)
  app.use('/api/user', UserRoute)
  app.use('/api/agent', AgentRoute)
  app.use('/api/member', MemberRoute)
  app.use('/api/lotto', LottoRoute)
  app.use('/api/payrate', PayRateRoute)
  app.use('/api/assistant', AssistantRoute)
  app.use('/api/bill', BillRoute)
  app.use('/api/minmax', MinMaxRoute)
  app.use('/api/report', ReportRoute)
  app.use('/api/period', PeriodRoute)
  app.use('/api/share', ShareRoute)
  app.use('/api/finance', FinanceRoute)
  app.use('/api/limit', LimitRoute)
  app.use('/api/items', ItemsRoute)
  app.use('/api/api-key', ApiKeyRoute)
  app.use('/api/line-oa', LineOaRoute)
  
  // Session routes (no prefix needed as they're defined with full paths)
  SessionRoute(app)
}
