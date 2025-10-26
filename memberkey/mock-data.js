// Mock data สำหรับทดสอบในกรณีที่ API ไม่พร้อม
export const mockLottoData = [
    {
        name: "หวยรัฐบาล",
        lottodialy: [
            {
                id: "test1",
                lottoName: "หวยรัฐบาลไทย",
                status: "open",
                close_at: Math.floor(Date.now() / 1000) + 3600, // ปิดในอีก 1 ชั่วโมง
                img: "thailand.png"
            },
            {
                id: "test2",
                lottoName: "หวยออมสิน",
                status: "open",
                close_at: Math.floor(Date.now() / 1000) + 7200, // ปิดในอีก 2 ชั่วโมง
                img: "thailand.png"
            }
        ]
    },
    {
        name: "หวยต่างประเทศ",
        lottodialy: [
            {
                id: "test3",
                lottoName: "หวยลาว",
                status: "open",
                close_at: Math.floor(Date.now() / 1000) + 1800, // ปิดในอีก 30 นาที
                img: "laos.png"
            },
            {
                id: "test4",
                lottoName: "หวยเวียดนาม",
                status: "closed",
                close_at: Math.floor(Date.now() / 1000) - 3600, // ปิดไปแล้ว 1 ชั่วโมง
                img: "vietnam.png"
            }
        ]
    }
];
