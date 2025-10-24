import LotteryResultCard from "./lottery-result-card"

export default function LotteryResultsSection() {
  // ข้อมูลหวยต่างประเทศ
  const internationalLotteries = [
    { id: 1, name: "หุ้นเกาหลี", date: "11 May 2023", flag: "/korea-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 2, name: "นิเคอิรอบเช้า", date: "11 May 2023", flag: "/japan-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 3, name: "นิเคอิรอบบ่าย", date: "11 May 2023", flag: "/japan-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 4, name: "หุ้นจีน", date: "11 May 2023", flag: "/china-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 5, name: "หุ้นฮั่งเส็ง", date: "11 May 2023", flag: "/china-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 6, name: "หุ้นอังกฤษ", date: "11 May 2023", flag: "/uk-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 7, name: "หุ้นอียิปต์", date: "11 May 2023", flag: "/placeholder.svg?key=ezz3e", top3: "798", bottom2: "06" },
    { id: 8, name: "หุ้นเยอรมัน", date: "11 May 2023", flag: "/germany-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 9, name: "หุ้นรัสเซีย", date: "11 May 2023", flag: "/russia-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 10, name: "หุ้นอินเดีย", date: "11 May 2023", flag: "/india-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 11, name: "หุ้นดาวโจนส์", date: "11 May 2023", flag: "/american-flag-waving.png", top3: "xxx", bottom2: "xx" },
  ]

  // ข้อมูลหวยมาเลเซีย
  const malaysiaLotteries = [
    { id: 1, name: "หวยมาเลย์", date: "11 May 2023", flag: "/malaysia-flag.png", top3: "651", bottom2: "49" },
    { id: 2, name: "หวยลาว", date: "11 May 2023", flag: "/laos-flag.png", top3: "xxx", bottom2: "xx" },
    { id: 3, name: "หวยลาว Super", date: "11 May 2023", flag: "/laos-flag.png", top3: "773", bottom2: "xx" },
  ]

  // ข้อมูลหวยเวียดนาม
  const vietnamLotteries = [
    { id: 1, name: "หวยเวียดนาม/ฮานอย", date: "11 May 2023", flag: "/vietnam-flag.png", top3: "177", bottom2: "xx" },
    { id: 2, name: "หวยเวียดนาม/ฮานอยพิเศษ", date: "11 May 2023", flag: "/vietnam-flag.png", top3: "320", bottom2: "68" },
    { id: 3, name: "หวยเวียดนาม/ฮานอย VIP", date: "11 May 2023", flag: "/vietnam-flag.png", top3: "xxx", bottom2: "52" },
  ]

  return (
    <div className="space-y-4">
      {/* หวยรัฐบาล */}
      <div className="space-y-2">
        <LotteryResultCard
          flag="/thailand-flag.png"
          name="หวยรัฐบาล"
          date="16 May 2023"
          top3="xxx"
          bottom2="xx"
          showHeader={true}
          headerBgColor="bg-blue-900"
          headerTextColor="text-white"
        />
      </div>

      {/* หวยหุ้นต่างประเทศ */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-blue-500"
          >
            <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"></path>
            <path d="M8.5 8.5v.01"></path>
            <path d="M16 15.5v.01"></path>
            <path d="M12 12v.01"></path>
            <path d="M11 17v.01"></path>
            <path d="M7 14v.01"></path>
          </svg>
          <h3 className="font-bold">หวยหุ้นต่างประเทศ</h3>
          <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">11 May 2023</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
          {internationalLotteries.map((lottery) => (
            <LotteryResultCard
              key={lottery.id}
              flag={lottery.flag}
              name={lottery.name}
              date={lottery.date}
              top3={lottery.top3}
              bottom2={lottery.bottom2}
            />
          ))}
        </div>
      </div>

      {/* หวยมาเลเซีย และลาว */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {malaysiaLotteries.map((lottery) => (
            <LotteryResultCard
              key={lottery.id}
              flag={lottery.flag}
              name={lottery.name}
              date={lottery.date}
              top3={lottery.top3}
              bottom2={lottery.bottom2}
            />
          ))}
        </div>
      </div>

      {/* หวยเวียดนาม */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {vietnamLotteries.map((lottery) => (
            <LotteryResultCard
              key={lottery.id}
              flag={lottery.flag}
              name={lottery.name}
              date={lottery.date}
              top3={lottery.top3}
              bottom2={lottery.bottom2}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
