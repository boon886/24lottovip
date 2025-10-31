import { Router } from 'express'
import svgCaptcha from 'svg-captcha'

const route = Router()

route.get('/', async (req, res) => {
  // Prevent any intermediary cache to avoid Set-Cookie being cached/stripped
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0')
  res.setHeader('Pragma', 'no-cache')

  const captcha = svgCaptcha.create({
    charPreset: '1234567890',
    size: 4,
    noise: 5,
    color: true,
  })

  req.session.captcha = captcha.text

  // Debug session id for diagnosing session stickiness
  // consola is not imported here; minimal console.log to avoid import
  // eslint-disable-next-line no-console
  console.log('🔐 Captcha issued:', captcha.text, 'sessionId=', (req as any).sessionID)

  res.type('svg').status(200).send(captcha.data).end()
})


export default route
