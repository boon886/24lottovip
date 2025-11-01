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
  res.type('svg').status(200).send(captcha.data).end()
})


export default route
