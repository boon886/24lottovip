import { Router } from 'express'
import svgCaptcha from 'svg-captcha'

const route = Router()

route.get('/', async (req, res) => {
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
