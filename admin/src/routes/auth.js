const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

const router = express.Router();

router.get('/login', (req, res) => {
    return res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
        return res.status(400).render('login', { error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
    }

    // READ ONLY: find user and compare password
    const user = await User.findOne({ username }).lean();
    if (!user) {
        return res.status(401).render('login', { error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    // ในฐานข้อมูลจริง: 'password' คือ bcrypt hash
    const isMatch = user.password ? await bcrypt.compare(password, user.password) : false;
    if (!isMatch) {
        return res.status(401).render('login', { error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    const token = jwt.sign(
        { sub: String(user._id), username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );

    const isSecure = String(process.env.COOKIE_SECURE).toLowerCase() === 'true';
    res.cookie('token', token, {
        httpOnly: true,
        secure: isSecure,
        sameSite: 'lax',
        maxAge: 2 * 60 * 60 * 1000,
    });

    return res.redirect('/');
});

router.post('/logout', (req, res) => {
    res.clearCookie('token');
    return res.redirect('/login');
});

module.exports = router;

