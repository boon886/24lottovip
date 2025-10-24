"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X, Delete, RotateCcw, Plus, Minus, AlertCircle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMobile } from "@/hooks/use-mobile"

interface NumberInputProps {
  maxDigits: number
  onNumberSubmit: (number: string, betType: string) => void
  betType: string
  betTypeLabel: string
  payout: number
  className?: string
}

export function NumberInput({ maxDigits, onNumberSubmit, betType, betTypeLabel, payout, className }: NumberInputProps) {
  const [inputValue, setInputValue] = useState<string>("")
  const [isValid, setIsValid] = useState<boolean>(true)
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [showKeypad, setShowKeypad] = useState<boolean>(true)
  const [amount, setAmount] = useState<number>(10)
  const [showAmountInput, setShowAmountInput] = useState<boolean>(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const isMobile = useMobile()

  // ตรวจสอบความถูกต้องของตัวเลขที่ป้อน
  useEffect(() => {
    if (inputValue.length > 0) {
      if (inputValue.length !== maxDigits) {
        setIsValid(false)
        setErrorMessage(`กรุณาป้อนตัวเลข ${maxDigits} หลัก`)
      } else if (!/^\d+$/.test(inputValue)) {
        setIsValid(false)
        setErrorMessage("กรุณาป้อนเฉพาะตัวเลขเท่านั้น")
      } else {
        setIsValid(true)
        setErrorMessage("")
      }
    } else {
      setIsValid(true)
      setErrorMessage("")
    }
  }, [inputValue, maxDigits])

  // ฟังก์ชันเพิ่มตัวเลข
  const addDigit = (digit: string) => {
    if (inputValue.length < maxDigits) {
      setInputValue((prev) => prev + digit)
    }
  }

  // ฟังก์ชันลบตัวเลขล่าสุด
  const removeLastDigit = () => {
    setInputValue((prev) => prev.slice(0, -1))
  }

  // ฟังก์ชันล้างตัวเลขทั้งหมด
  const clearInput = () => {
    setInputValue("")
  }

  // ฟังก์ชันส่งตัวเลข
  const submitNumber = () => {
    if (isValid && inputValue.length === maxDigits) {
      onNumberSubmit(inputValue, betType)
      setInputValue("")
      setShowAmountInput(false)
    }
  }

  // ฟังก์ชันเพิ่มจำนวนเงิน
  const increaseAmount = () => {
    setAmount((prev) => prev + 10)
  }

  // ฟังก์ชันลดจำนวนเงิน
  const decreaseAmount = () => {
    if (amount > 10) {
      setAmount((prev) => prev - 10)
    }
  }

  // ฟังก์ชันสุ่มตัวเลข
  const generateRandomNumber = () => {
    let randomNum = ""
    for (let i = 0; i < maxDigits; i++) {
      randomNum += Math.floor(Math.random() * 10).toString()
    }
    setInputValue(randomNum)
  }

  // ฟังก์ชันจัดการการป้อนตัวเลขจากคีย์บอร์ด
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // อนุญาตเฉพาะตัวเลข, Backspace, Delete, Arrow keys
    if (
      !/^\d$/.test(e.key) &&
      e.key !== "Backspace" &&
      e.key !== "Delete" &&
      !e.key.includes("Arrow") &&
      e.key !== "Tab" &&
      e.key !== "Enter"
    ) {
      e.preventDefault()
    }

    // กดปุ่ม Enter เพื่อส่งตัวเลข
    if (e.key === "Enter" && isValid && inputValue.length === maxDigits) {
      submitNumber()
    }
  }

  // ฟังก์ชันจัดการการเปลี่ยนแปลงค่าในช่องป้อน
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (/^\d*$/.test(value) && value.length <= maxDigits) {
      setInputValue(value)
    }
  }

  // ฟังก์ชันจัดการการเปลี่ยนแปลงจำนวนเงิน
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number.parseInt(e.target.value)
    if (!isNaN(value) && value >= 10) {
      setAmount(value)
    }
  }

  // ฟังก์ชันแสดงปุ่มตัวเลข
  const renderNumberButtons = () => {
    return (
      <div className="grid grid-cols-3 gap-2 mt-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <Button
            key={num}
            type="button"
            variant="outline"
            className="h-14 text-xl font-semibold border-blue-200 hover:bg-blue-50 hover:text-blue-700 shadow-sm"
            onClick={() => addDigit(num.toString())}
          >
            {num}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          className="h-14 text-lg font-medium text-red-500 hover:bg-red-50 border-red-200 shadow-sm"
          onClick={removeLastDigit}
        >
          <Delete className="h-5 w-5" />
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-14 text-xl font-semibold border-blue-200 hover:bg-blue-50 hover:text-blue-700 shadow-sm"
          onClick={() => addDigit("0")}
        >
          0
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-14 text-lg font-medium text-red-500 hover:bg-red-50 border-red-200 shadow-sm"
          onClick={clearInput}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300 px-3 py-1 text-sm font-medium">
            {betTypeLabel}
          </Badge>
          <Badge
            variant="outline"
            className="bg-green-100 text-green-700 border-green-300 px-3 py-1 text-sm font-medium"
          >
            x{payout}
          </Badge>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
          onClick={generateRandomNumber}
        >
          <RotateCcw className="h-4 w-4 mr-1" />
          สุ่มเลข
        </Button>
      </div>

      <div className="relative">
        <div
          className={cn(
            "flex items-center justify-center h-16 rounded-lg border-2 border-dashed transition-colors",
            isValid
              ? "border-blue-300 bg-blue-50/50 hover:border-blue-400"
              : "border-red-300 bg-red-50/50 hover:border-red-400",
          )}
        >
          {inputValue ? (
            <div className="flex justify-center space-x-2">
              {inputValue.split("").map((digit, index) => (
                <div
                  key={index}
                  className="w-12 h-14 flex items-center justify-center text-2xl font-bold bg-white rounded-md border border-blue-200 shadow-sm"
                >
                  {digit}
                </div>
              ))}
              {/* แสดงช่องว่างสำหรับตัวเลขที่ยังไม่ได้ป้อน */}
              {Array.from({ length: maxDigits - inputValue.length }).map((_, index) => (
                <div
                  key={`empty-${index}`}
                  className="w-12 h-14 flex items-center justify-center text-2xl font-bold bg-white/50 rounded-md border border-blue-100 shadow-sm"
                >
                  <span className="text-gray-300">0</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex justify-center space-x-2">
              {Array.from({ length: maxDigits }).map((_, index) => (
                <div
                  key={index}
                  className="w-12 h-14 flex items-center justify-center text-2xl font-bold bg-white/50 rounded-md border border-blue-100 shadow-sm"
                >
                  <span className="text-gray-300">0</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* แสดงข้อความแจ้งเตือนเมื่อป้อนไม่ถูกต้อง */}
        {errorMessage && (
          <div className="absolute -bottom-6 left-0 right-0 text-center">
            <p className="text-xs text-red-500 flex items-center justify-center">
              <AlertCircle className="h-3 w-3 mr-1" />
              {errorMessage}
            </p>
          </div>
        )}

        {/* แสดงข้อความแนะนำเมื่อป้อนถูกต้อง */}
        {isValid && inputValue.length === maxDigits && (
          <div className="absolute -bottom-6 left-0 right-0 text-center">
            <p className="text-xs text-green-500 flex items-center justify-center">
              <CheckCircle className="h-3 w-3 mr-1" />
              ตัวเลขถูกต้อง กดปุ่มเพิ่มเพื่อใส่ราคา
            </p>
          </div>
        )}

        {/* ช่องป้อนที่ซ่อนไว้สำหรับการป้อนจากคีย์บอร์ด */}
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          className="sr-only"
          aria-label={`ป้อนตัวเลข ${maxDigits} หลัก`}
        />
      </div>

      {/* แสดงปุ่มกดตัวเลขเมื่อต้องการ */}
      {showKeypad && renderNumberButtons()}

      {/* ส่วนป้อนจำนวนเงิน */}
      {showAmountInput ? (
        <div className="space-y-3 mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-sm font-medium text-blue-700 mb-2">กรุณาใส่จำนวนเงิน</div>
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-10 w-10 border-blue-200 hover:bg-blue-50 shadow-sm"
              onClick={decreaseAmount}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <input
              type="number"
              value={amount}
              onChange={handleAmountChange}
              min={10}
              step={10}
              className="text-center font-bold h-10 border-blue-200 focus:ring-blue-500 shadow-sm rounded-md w-full"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-10 w-10 border-blue-200 hover:bg-blue-50 shadow-sm"
              onClick={increaseAmount}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[10, 20, 50, 100, 200, 500, 1000, 5000].map((value) => (
              <Button
                key={value}
                type="button"
                variant="outline"
                className="h-10 border-blue-200 hover:bg-blue-50 shadow-sm"
                onClick={() => setAmount(value)}
              >
                ฿{value}
              </Button>
            ))}
          </div>
          <div className="flex space-x-2 mt-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-blue-200 hover:bg-blue-50"
              onClick={() => setShowAmountInput(false)}
            >
              ยกเลิก
            </Button>
            <Button
              type="button"
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
              onClick={submitNumber}
            >
              ยืนยัน
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex space-x-2 mt-4">
          <Button
            type="button"
            variant="outline"
            className="flex-1 border-blue-200 hover:bg-blue-50"
            onClick={clearInput}
          >
            ล้าง
          </Button>
          <Button
            type="button"
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
            disabled={!isValid || inputValue.length !== maxDigits}
            onClick={() => setShowAmountInput(true)}
          >
            เพิ่ม
          </Button>
        </div>
      )}
    </div>
  )
}
