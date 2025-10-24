"use client"

import React from "react"
import { CountdownTimer } from "./countdown-timer"

export const CountdownVariants = () => {
  return (
    <div className="space-y-8">
      <h2 className="text-lg font-semibold mb-4">รูปแบบต่างๆ ของนาฬิกานับถอยหลัง</h2>
      
      <div className="space-y-6">
        <h3 className="text-md font-medium">รูปแบบ Default</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดเล็ก (sm)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="default" size="sm" />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดกลาง (md)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="default" size="md" />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดใหญ่ (lg)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="default" size="lg" />
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        <h3 className="text-md font-medium">รูปแบบ Fancy</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดเล็ก (sm)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="fancy" size="sm" />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดกลาง (md)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="fancy" size="md" />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดใหญ่ (lg)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="fancy" size="lg" />
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        <h3 className="text-md font-medium">รูปแบบ Minimal</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดเล็ก (sm)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="minimal" size="sm" />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดกลาง (md)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="minimal" size="md" />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">ขนาดใหญ่ (lg)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="minimal" size="lg" />
          </div>
        </div>
      </div>
      
      <div className="p-8 bg-gray-900 rounded-lg space-y-6">
        <h3 className="text-md font-medium text-white">รูปแบบ Glass (พื้นหลังโปร่งใส)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-300 mb-2">ขนาดเล็ก (sm)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="glass" size="sm" />
          </div>
          <div>
            <p className="text-sm text-gray-300 mb-2">ขนาดกลาง (md)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="glass" size="md" />
          </div>
          <div>
            <p className="text-sm text-gray-300 mb-2">ขนาดใหญ่ (lg)</p>
            <CountdownTimer hours={4} minutes={30} seconds={15} variant="glass" size="lg" />
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        <h3 className="text-md font-medium">รูปแบบอื่นๆ</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-2">ไม่แสดงป้ายชื่อ</p>
            <CountdownTimer 
              hours={4} 
              minutes={30} 
              seconds={15} 
              variant="default" 
              size="md"
              showLabels={false}
            />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">ไม่แสดงหัวข้อ</p>
            <CountdownTimer 
              hours={4} 
              minutes={30} 
              seconds={15} 
              variant="default" 
              size="md"
              showTitle={false}
            />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">หัวข้อกำหนดเอง</p>
            <CountdownTimer 
              hours={4} 
              minutes={30} 
              seconds={15} 
              variant="fancy" 
              size="md"
              title="ออกผลภายใน"
            />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">คลาสเพิ่มเติม</p>
            <CountdownTimer 
              hours={4} 
              minutes={30} 
              seconds={15} 
              variant="default" 
              size="md"
              className="border-4 border-blue-800 rounded-2xl p-1"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default CountdownVariants 