"use client"

import { useState, useEffect } from "react"

export function useScreenSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  })

  useEffect(() => {
    // ฟังก์ชันสำหรับอัปเดตขนาดหน้าจอ
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    // เพิ่ม event listener
    window.addEventListener("resize", handleResize)

    // เรียกฟังก์ชันครั้งแรกเพื่อตั้งค่าเริ่มต้น
    handleResize()

    // ลบ event listener เมื่อ component unmount
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return {
    width: windowSize.width,
    height: windowSize.height,
    isMobile: windowSize.width < 640,
    isTablet: windowSize.width >= 640 && windowSize.width < 1024,
    isDesktop: windowSize.width >= 1024,
  }
}
