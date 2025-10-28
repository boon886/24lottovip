import { useState, useEffect } from 'react'

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  // สร้าง state สำหรับเก็บค่า
  const [storedValue, setStoredValue] = useState<T>(() => {
    // ตรวจสอบว่าทำงานใน browser หรือไม่ (SSR safe)
    if (typeof window === 'undefined') {
      return initialValue
    }
    
    try {
      // ดึงค่าจาก localStorage
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return initialValue
    }
  })

  // อัพเดท localStorage เมื่อค่าเปลี่ยน
  useEffect(() => {
    // ตรวจสอบว่าทำงานใน browser หรือไม่
    if (typeof window === 'undefined') {
      return
    }
    
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue))
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  }, [key, storedValue])

  return [storedValue, setStoredValue]
} 