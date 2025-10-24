import { Badge } from "@/components/ui/badge"

// ฟังก์ชันแสดงสถานะของหวย
export const getStatusBadge = (status: string) => {
  switch (status) {
    case "open":
      return (
        <Badge className="bg-green-100 text-green-700 border-green-200 text-xs px-2 py-0.5 whitespace-nowrap">
          เปิดรับแทง
        </Badge>
      )
    case "closed":
      return (
        <Badge className="bg-gray-100 text-gray-700 border-gray-200 text-xs px-2 py-0.5 whitespace-nowrap">
          ปิดรับแทง
        </Badge>
      )
    case "drawing":
      return (
        <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-xs px-2 py-0.5 whitespace-nowrap">
          กำลังออกผล
        </Badge>
      )
    case "upcoming":
      return (
        <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs px-2 py-0.5 whitespace-nowrap">
          เร็วๆ นี้
        </Badge>
      )
    default:
      return (
        <Badge className="bg-gray-100 text-gray-700 border-gray-200 text-xs px-2 py-0.5 whitespace-nowrap">
          {status}
        </Badge>
      )
  }
}

// ฟังก์ชันแสดงความนิยมด้วยดาว
export const renderPopularity = (popularity = 0) => {
  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }).map((_, index) => (
        <svg
          key={index}
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill={index < popularity ? "#FFD700" : "none"}
          stroke={index < popularity ? "#FFD700" : "#CBD5E0"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mr-0.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  )
}

// ฟังก์ชันแสดงธงชาติตามประเภทหวย
export const getLotteryFlag = (lotteryName: string) => {
  // ใช้รูปธงที่มีอยู่แล้วในโฟลเดอร์ public/images/flags
  if (lotteryName.includes("รัฐบาลไทย") || lotteryName.includes("ออมสิน") || lotteryName.includes("ธกส") || lotteryName.includes("ไทย")) {
    return "/images/flags/thailand-flag.png"
  } else if (lotteryName.includes("ฮานอย") || lotteryName.includes("เวียดนาม")) {
    return "/images/flags/vietnam-flag.png"
  } else {
    // ใช้ default-lottery.png สำหรับประเทศอื่นๆ ที่ยังไม่มีรูปธง
    return "/images/default-lottery.png"
  }
  
  // เก็บโค้ดเดิมไว้เป็นคอมเมนต์สำหรับอนาคตเมื่อมีการเพิ่มรูปธงชาติครบทุกประเทศ
  /*
  if (lotteryName.includes("รัฐบาลไทย") || lotteryName.includes("ออมสิน") || lotteryName.includes("ธกส")) {
    return "/thailand-flag.png"
  } else if (lotteryName.includes("ลาว")) {
    return "/laos-flag.png"
  } else if (lotteryName.includes("ฮานอย") || lotteryName.includes("เวียดนาม")) {
    return "/vietnam-flag.png"
  } else if (lotteryName.includes("ดาวโจนส์") || lotteryName.includes("อเมริกา")) {
    return "/american-flag-waving.png"
  } else if (lotteryName.includes("นิเคอิ") || lotteryName.includes("ญี่ปุ่น")) {
    return "/japan-flag.png"
  } else if (lotteryName.includes("ฮั่งเส็ง") || lotteryName.includes("จีน")) {
    return "/china-flag.png"
  } else if (lotteryName.includes("ไต้หวัน")) {
    return "/taiwan-flag.png"
  } else if (lotteryName.includes("สิงคโปร์")) {
    return "/singapore-flag.png"
  } else if (lotteryName.includes("มาเลเซีย")) {
    return "/malaysia-flag.png"
  } else if (lotteryName.includes("อินเดีย")) {
    return "/india-flag.png"
  } else if (lotteryName.includes("อังกฤษ")) {
    return "/uk-flag.png"
  } else if (lotteryName.includes("เยอรมัน")) {
    return "/germany-flag.png"
  } else if (lotteryName.includes("รัสเซีย")) {
    return "/russia-flag.png"
  } else if (lotteryName.includes("แม่โขง")) {
    return "/laos-flag.png"
  } else {
    return "/international-flags.png"
  }
  */
}
