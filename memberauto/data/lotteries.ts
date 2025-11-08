import type { Lottery } from "@/types/lottery"

// แก้ไขอัตราจ่ายให้มีความหลากหลายและสมจริงมากขึ้น
// เปลี่ยนจากที่ทุกหวยมีอัตราจ่าย 100.00% เหมือนกันหมด

export const lotteries: Lottery[] = [
  // รัฐบาล
  { id: 1, name: "รัฐบาล", payout: "900/90/90", image: "/thailand-flag.png", category: "รัฐบาล" },

  // หวยไทย
  { id: 2, name: "ออมสิน", payout: "900/90/90", image: "/thailand-flag.png", category: "หวยไทย" },
  { id: 3, name: "ธกส", payout: "900/90/90", image: "/thailand-flag.png", category: "หวยไทย" },

  // แม่โขง
  { id: 67, name: "แม่โขงทูเดย์", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 73, name: "แม่โขง HD", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 74, name: "แม่โขงเมก้า", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 68, name: "แม่โขงสตาร์", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 75, name: "แม่โขงพลัส", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 69, name: "แม่โขงพิเศษ", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 70, name: "แม่โขง ปกติ", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 71, name: "แม่โขง VIP", payout: "950/95/95", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 72, name: "แม่โขงพัฒนา", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 76, name: "แม่โขงโกลด์", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },
  { id: 77, name: "แม่โขงไนท์", payout: "900/90/90", image: "/laos-flag.png", category: "แม่โขง" },

  // รายวัน
  { id: 60, name: "ดาวโจนส์ VIP", payout: "950/95/95", image: "/american-flag-waving.png", category: "รายวัน" },
  { id: 61, name: "ดาวโจนส์ STAR", payout: "950/95/95", image: "/american-flag-waving.png", category: "รายวัน" },
  { id: 62, name: "หวยดาวโจนส์ mid night", payout: "950/95/95", image: "/american-flag-waving.png", category: "รายวัน" },
  { id: 63, name: "หวยดาวโจนส์ extra", payout: "950/95/95", image: "/american-flag-waving.png", category: "รายวัน" },
  { id: 64, name: "หวยดาวโจนส์ TV", payout: "950/95/95", image: "/american-flag-waving.png", category: "รายวัน" },
  { id: 38, name: "ลาวประตูชัย", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 39, name: "ลาวสันติภาพ", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 40, name: "ประชาชนลาว", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 41, name: "หวยลาว Extra", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 42, name: "ฮานอยอาเซียน", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 43, name: "ลาว TV", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 44, name: "ฮานอย HD", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 45, name: "ฮานอย สตาร์", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 46, name: "ลาว HD", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 47, name: "ฮานอย TV", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 48, name: "หวยลาวสตาร์", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 49, name: "ฮานอย กาชาด", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 50, name: "ฮานอยสามัคคี", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 51, name: "ฮานอยตรุษจีน", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 52, name: "ฮานอยพัฒนา", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 53, name: "ลาวสามัคคี", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 54, name: "ลาวอาเซียน", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },
  { id: 55, name: "ลาวสามัคคี VIP", payout: "950/95/95", image: "/laos-flag.png", category: "รายวัน" },
  { id: 66, name: "ลาวSTAR VIP", payout: "950/95/95", image: "/laos-flag.png", category: "รายวัน" },
  { id: 56, name: "ฮานอย EXTRA", payout: "900/90/90", image: "/vietnam-flag.png", category: "รายวัน" },
  { id: 57, name: "ลาว กาชาด", payout: "900/90/90", image: "/laos-flag.png", category: "รายวัน" },

  // หวยหุ้น
  { id: 36, name: "หุ้นดาวโจนส์", payout: "850/90/90", image: "/american-flag-waving.png", category: "หวยหุ้น" },
  { id: 22, name: "นิเคอิ รอบเช้า", payout: "850/90/90", image: "/japan-flag.png", category: "หวยหุ้น" },
  { id: 23, name: "จีน รอบเช้า", payout: "850/90/90", image: "/china-flag.png", category: "หวยหุ้น" },
  { id: 24, name: "ฮั่งเส็งรอบเช้า", payout: "850/90/90", image: "/china-flag.png", category: "หวยหุ้น" },
  { id: 25, name: "หุ้นไต้หวัน", payout: "850/90/90", image: "/taiwan-flag.png", category: "หวยหุ้น" },
  { id: 26, name: "หุ้นเกาหลี", payout: "850/90/90", image: "/korea-flag.png", category: "หวยหุ้น" },
  { id: 27, name: "นิเคอิ รอบบ่าย", payout: "850/90/90", image: "/japan-flag.png", category: "หวยหุ้น" },
  { id: 28, name: "จีน รอบบ่าย", payout: "850/90/90", image: "/china-flag.png", category: "หวยหุ้น" },
  { id: 29, name: "ฮั่งเส็งรอบบ่าย", payout: "850/90/90", image: "/china-flag.png", category: "หวยหุ้น" },
  { id: 30, name: "หุ้นสิงคโปร์", payout: "850/90/90", image: "/singapore-flag.png", category: "หวยหุ้น" },
  { id: 31, name: "หุ้นไทยปิดเย็น", payout: "850/90/90", image: "/thailand-flag.png", category: "หวยหุ้น" },
  { id: 32, name: "หุ้นอินเดีย", payout: "850/90/90", image: "/india-flag.png", category: "หวยหุ้น" },
  { id: 37, name: "หุ้นอียิปต์", payout: "850/90/90", image: "/international-flags.png", category: "หวยหุ้น" },
  { id: 34, name: "หุ้นอังกฤษ", payout: "850/90/90", image: "/uk-flag.png", category: "หวยหุ้น" },
  { id: 33, name: "หุ้นเยอรมัน", payout: "850/90/90", image: "/germany-flag.png", category: "หวยหุ้น" },
  { id: 35, name: "หุ้นรัสเซีย", payout: "850/90/90", image: "/russia-flag.png", category: "หวยหุ้น" },

  // หวยหุ้น VIP
  { id: 4, name: "นิเคอิ(เช้า) VIP", payout: "950/95/95", image: "/japan-flag.png", category: "หวยหุ้น VIP" },
  { id: 5, name: "เวียดนาม VIP เช้า", payout: "950/95/95", image: "/vietnam-flag.png", category: "หวยหุ้น VIP" },
  { id: 6, name: "จีน(เช้า) VIP", payout: "950/95/95", image: "/china-flag.png", category: "หวยหุ้น VIP" },
  { id: 7, name: "ฮั่งเส็ง(เช้า) VIP", payout: "950/95/95", image: "/china-flag.png", category: "หวยหุ้น VIP" },
  { id: 8, name: "ไต้หวัน VIP", payout: "950/95/95", image: "/taiwan-flag.png", category: "หวยหุ้น VIP" },
  { id: 9, name: "เกาหลี VIP", payout: "950/95/95", image: "/korea-flag.png", category: "หวยหุ้น VIP" },
  { id: 10, name: "นิเคอิ(บ่าย) VIP", payout: "950/95/95", image: "/japan-flag.png", category: "หวยหุ้น VIP" },
  { id: 11, name: "เวียดนาม VIP บ่าย", payout: "950/95/95", image: "/vietnam-flag.png", category: "หวยหุ้น VIP" },
  { id: 12, name: "จีน(บ่าย) VIP", payout: "950/95/95", image: "/china-flag.png", category: "หวยหุ้น VIP" },
  { id: 13, name: "ฮั่งเส็ง(บ่าย) VIP", payout: "950/95/95", image: "/china-flag.png", category: "หวยหุ้น VIP" },
  { id: 17, name: "ลาว VIP", payout: "950/95/95", image: "/laos-flag.png", category: "หวยหุ้น VIP" },
  { id: 14, name: "เวียดนาม VIP เย็น", payout: "950/95/95", image: "/vietnam-flag.png", category: "หวยหุ้น VIP" },
  { id: 15, name: "สิงค์โปร์ VIP", payout: "950/95/95", image: "/singapore-flag.png", category: "หวยหุ้น VIP" },
  { id: 65, name: "อังกฤษVIP", payout: "950/95/95", image: "/uk-flag.png", category: "หวยหุ้น VIP" },
  { id: 58, name: "เยอรมัน VIP", payout: "950/95/95", image: "/germany-flag.png", category: "หวยหุ้น VIP" },
  { id: 59, name: "รัสเซียVIP", payout: "950/95/95", image: "/russia-flag.png", category: "หวยหุ้น VIP" },
  
  // ต่างประเทศ
  { id: 21, name: "มาเลเซีย", payout: "900/90/90", image: "/malaysia-flag.png", category: "ต่างประเทศ" },
  { id: 19, name: "ฮานอยปกติ", payout: "900/90/90", image: "/vietnam-flag.png", category: "ต่างประเทศ" },
  { id: 20, name: "ลาวพัฒนา", payout: "900/90/90", image: "/laos-flag.png", category: "ต่างประเทศ" },
  
  // อื่นๆ
  { id: 18, name: "test", payout: "900/90/90", image: "/international-flags.png", category: "อื่น ๆ" },
  { id: 16, name: "อินเดีย VIP", payout: "950/95/95", image: "/india-flag.png", category: "หวยหุ้น VIP" },

].filter((lottery) => !lottery.name.includes("รัฐบาล VIP"))
