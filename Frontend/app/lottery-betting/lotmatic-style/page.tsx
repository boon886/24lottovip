"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Trash2, Clock, RefreshCw } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function LotmaticStylePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("3-digit")
  const [selectedNumbers, setSelectedNumbers] = useState<
    { type: string; number: string; amount: number; category: string }[]
  >([
    { type: "2-digit-top", number: "23", amount: 90, category: "2-digit" },
    { type: "2-digit-top", number: "45", amount: 90, category: "2-digit" },
    { type: "2-digit-top", number: "68", amount: 90, category: "2-digit" },
    { type: "2-digit-top", number: "89", amount: 90, category: "2-digit" },
    { type: "3-digit-top", number: "532", amount: 850, category: "3-digit" },
    { type: "3-digit-top", number: "856", amount: 850, category: "3-digit" },
    { type: "3-digit-top", number: "741", amount: 850, category: "3-digit" },
  ])
  const [currentInput, setCurrentInput] = useState<string[]>(["", "", ""])
  const [timeRemaining, setTimeRemaining] = useState({ hours: 4, minutes: 26, seconds: 18 })

  // นับเวลาถอยหลัง
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        let newSeconds = prev.seconds - 1
        let newMinutes = prev.minutes
        let newHours = prev.hours

        if (newSeconds < 0) {
          newSeconds = 59
          newMinutes -= 1
        }

        if (newMinutes < 0) {
          newMinutes = 59
          newHours -= 1
        }

        if (newHours < 0) {
          newHours = 0
          newMinutes = 0
          newSeconds = 0
        }

        return { hours: newHours, minutes: newMinutes, seconds: newSeconds }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // ฟังก์ชันเพิ่มตัวเลข
  const addDigit = (digit: string) => {
    const emptyIndex = currentInput.findIndex((val) => val === "")
    if (emptyIndex !== -1) {
      const newInput = [...currentInput]
      newInput[emptyIndex] = digit
      setCurrentInput(newInput)
    }
  }

  // ฟังก์ชันลบตัวเลขล่าสุด
  const removeLastDigit = () => {
    const lastFilledIndex = currentInput.map((val) => val !== "").lastIndexOf(true)
    if (lastFilledIndex !== -1) {
      const newInput = [...currentInput]
      newInput[lastFilledIndex] = ""
      setCurrentInput(newInput)
    }
  }

  // ฟังก์ชันล้างตัวเลขทั้งหมด
  const clearInput = () => {
    setCurrentInput(["", "", ""])
  }

  // ฟังก์ชันลบรายการที่เลือก
  const removeSelectedNumber = (index: number) => {
    const newSelectedNumbers = [...selectedNumbers]
    newSelectedNumbers.splice(index, 1)
    setSelectedNumbers(newSelectedNumbers)
  }

  // ฟังก์ชันนับจำนวนรายการตามประเภท
  const countByCategory = (category: string) => {
    return selectedNumbers.filter((item) => item.category === category).length
  }

  return (
    <div className="max-w-lg mx-auto bg-gray-100 min-h-screen">
      {/* ส่วนหัวแอปพลิเคชัน */}
      <div className="bg-white p-3 flex items-center justify-between">
        <div className="flex items-center">
          <Image src="/lotmatic-logo.png" alt="Lotmatic" width={40} height={40} />
          <span className="font-bold text-xl ml-1">OTMATIC</span>
        </div>
        <div className="flex items-center">
          <div className="bg-yellow-100 rounded-full px-3 py-1 flex items-center mr-3">
            <Image src="/coin-icon.png" alt="Coin" width={20} height={20} />
            <span className="font-medium ml-1 text-yellow-800">0.60</span>
            <RefreshCw className="h-4 w-4 ml-1 text-gray-500" />
          </div>
          <Button variant="ghost" size="icon" className="text-gray-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-settings"
            >
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Button>
        </div>
      </div>

      {/* ส่วนหัวหวย */}
      <div className="bg-blue-500 p-3 flex justify-between items-center">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-white overflow-hidden mr-2 flex items-center justify-center">
            <Image src="/laos-flag.png" alt="Laos Flag" width={24} height={16} className="object-cover" />
          </div>
          <span className="text-white text-xl font-bold">หวยลาว</span>
        </div>
        <div className="flex items-center text-white">
          <Clock className="h-5 w-5 mr-1" />
          <span className="font-medium">
            {String(timeRemaining.hours).padStart(2, "0")}:{String(timeRemaining.minutes).padStart(2, "0")}:
            {String(timeRemaining.seconds).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* ส่วนเนื้อหา */}
      <div className="flex">
        {/* ส่วนซ้าย - รายการที่เลือก */}
        <div className="w-2/5 bg-blue-50 p-3">
          <div className="text-center font-medium text-blue-800 mb-2">{selectedNumbers.length} รายการ</div>

          {/* 2 ตัวบน */}
          <div className="mb-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-blue-800 font-medium">2 ตัวบน</span>
              <span className="text-gray-500">({countByCategory("2-digit")})</span>
            </div>
            {selectedNumbers
              .filter((item) => item.category === "2-digit")
              .map((item, index) => (
                <div key={`2d-${index}`} className="flex justify-between items-center mb-1">
                  <span className="text-2xl font-bold">{item.number}</span>
                  <div className="flex items-center">
                    <span className="text-blue-400 mr-2">X{item.amount}</span>
                    <button
                      className="text-gray-400 hover:text-red-500"
                      onClick={() => removeSelectedNumber(selectedNumbers.findIndex((n) => n === item))}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>

          {/* 3 ตัวตรง */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-blue-800 font-medium">3 ตัวตรง</span>
              <span className="text-gray-500">({countByCategory("3-digit")})</span>
            </div>
            {selectedNumbers
              .filter((item) => item.category === "3-digit")
              .map((item, index) => (
                <div key={`3d-${index}`} className="flex justify-between items-center mb-1">
                  <span className="text-2xl font-bold">{item.number}</span>
                  <div className="flex items-center">
                    <span className="text-blue-400 mr-2">X{item.amount}</span>
                    <button
                      className="text-gray-400 hover:text-red-500"
                      onClick={() => removeSelectedNumber(selectedNumbers.findIndex((n) => n === item))}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>

          {/* ปุ่มด้านล่าง */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button className="border border-blue-300 rounded-md py-2 px-3 text-blue-600 text-sm bg-white">
              ลบทั้งหมด
              <br />
              <span className="text-xs">({selectedNumbers.length})</span>
            </button>
            <button className="border border-blue-300 rounded-md py-2 px-3 text-blue-600 text-sm bg-white">
              ลบล่าสุด
              <br />
              <span className="text-xs">(1)</span>
            </button>
          </div>
        </div>

        {/* ส่วนขวา - ป้อนตัวเลข */}
        <div className="w-3/5 bg-white p-3">
          {/* ปุ่มด้านบน */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button className="bg-blue-500 text-white rounded-md py-2 font-medium">กดเลือกเอง</button>
            <button className="bg-white border border-gray-300 rounded-md py-2 font-medium text-gray-700">
              ชุดตัวเลข
            </button>
          </div>

          {/* ปุ่มเลือกประเภท */}
          <div className="grid grid-cols-4 gap-2 mb-3">
            <button
              className={`rounded-md py-2 font-medium ${
                selectedCategory === "3-digit"
                  ? "bg-blue-500 text-white"
                  : "bg-white border border-gray-300 text-gray-700"
              }`}
              onClick={() => setSelectedCategory("3-digit")}
            >
              3 ตัว
            </button>
            <button
              className={`rounded-md py-2 font-medium ${
                selectedCategory === "2-digit"
                  ? "bg-blue-500 text-white"
                  : "bg-white border border-gray-300 text-gray-700"
              }`}
              onClick={() => setSelectedCategory("2-digit")}
            >
              2 ตัว
            </button>
            <button
              className={`rounded-md py-2 font-medium ${
                selectedCategory === "run" ? "bg-blue-500 text-white" : "bg-white border border-gray-300 text-gray-700"
              }`}
              onClick={() => setSelectedCategory("run")}
            >
              วิ่ง
            </button>
            <button
              className={`rounded-md py-2 font-medium ${
                selectedCategory === "other"
                  ? "bg-blue-500 text-white"
                  : "bg-white border border-gray-300 text-gray-700"
              }`}
              onClick={() => setSelectedCategory("other")}
            >
              อื่นๆ
            </button>
          </div>

          {/* ปุ่มเลือกประเภทย่อย */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button className="bg-blue-100 border border-blue-200 rounded-md py-2 text-blue-800 text-sm">
              3 ตัวตรง <span className="text-orange-500">X850</span>
            </button>
            <button className="bg-blue-100 border border-blue-200 rounded-md py-2 text-blue-800 text-sm">
              3 ตัวกลับ <span className="text-orange-500">X850</span>
            </button>
            <button className="bg-white border border-gray-300 rounded-md py-2 text-gray-700 text-sm">
              3 ตัวโต๊ด <span className="text-orange-500">X120</span>
            </button>
            <button className="bg-white border border-gray-300 rounded-md py-2 text-gray-700 text-sm">
              3 ตัวตรง/โต๊ด
            </button>
          </div>

          {/* ช่องแสดงตัวเลขที่ป้อน */}
          <div className="border border-gray-300 rounded-md p-2 mb-3 flex justify-center">
            {currentInput.map((digit, index) => (
              <div
                key={index}
                className="w-16 h-16 rounded-full border border-gray-300 mx-1 flex items-center justify-center text-2xl font-bold"
              >
                {digit}
              </div>
            ))}
          </div>

          {/* ปุ่มตัวเลข */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                className="border border-gray-300 rounded-md py-3 text-xl font-bold text-gray-700"
                onClick={() => addDigit(num.toString())}
              >
                {num}
              </button>
            ))}
            <button className="border border-red-300 rounded-md py-3 text-xl font-bold text-red-500 bg-red-50">
              ลบล่าสุด
            </button>
            <button
              className="border border-gray-300 rounded-md py-3 text-xl font-bold text-gray-700"
              onClick={() => addDigit("0")}
            >
              0
            </button>
            <button
              className="border border-red-300 rounded-md py-3 text-xl font-bold text-red-500 bg-red-50"
              onClick={clearInput}
            >
              x
            </button>
          </div>
        </div>
      </div>

      {/* ปุ่มด้านล่าง */}
      <div className="grid grid-cols-2 gap-2 p-3">
        <Link
          href="/lottery-betting"
          className="border border-gray-300 rounded-md py-3 text-center font-medium text-gray-700 bg-white"
        >
          กลับหน้าหลัก
        </Link>
        <button className="bg-blue-500 text-white rounded-md py-3 font-medium">ใส่ราคา</button>
      </div>

      {/* แถบด้านล่าง */}
      <div className="bg-gray-800 p-3 flex justify-center items-center">
        <button className="text-blue-400 mx-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-info"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
        </button>
        <button className="text-gray-500 mx-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-chevron-right"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        <button className="text-blue-400 mx-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-upload"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" x2="12" y1="3" y2="15" />
          </svg>
        </button>
        <button className="text-blue-400 mx-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-book-open"
          >
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
        </button>
        <button className="text-blue-400 mx-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-layout-grid"
          >
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
          </svg>
        </button>
      </div>
    </div>
  )
}
