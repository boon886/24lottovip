"use client"

import { useState, useEffect } from 'react';
import { Calendar, Clock, Megaphone } from "lucide-react"

const announcements = [
  "ยินดีต้อนรับสู่ MG Lottery! ขอให้ทุกท่านโชคดี",
  "โปรโมชั่นพิเศษ! ฝาก 50 รับ 100 วันนี้วันเดียวเท่านั้น",
  "หวยยี่กีเปิดรับแทงแล้ว! ออกผลทุก 15 นาที",
  "ประกาศผลหวยรัฐบาล เวลา 16:00 น. ขอให้โชคดี!",
  "ระบบฝาก-ถอนออโต้ ใช้งานได้ปกติ 24 ชั่วโมง"
];

export function HomeHeader() {
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    const updateDateTime = () => {
      const now = new Date();
      setCurrentDate(now.toLocaleDateString("th-TH", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }));
      setCurrentTime(now.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      }) + ' น.');
    };

    updateDateTime(); // Initial call
    const dateTimer = setInterval(updateDateTime, 1000);

    const announcementTimer = setInterval(() => {
      setAnnouncementIndex(prevIndex => (prevIndex + 1) % announcements.length);
    }, 5000);

    return () => {
      clearInterval(dateTimer);
      clearInterval(announcementTimer);
    };
  }, []);

  return (
    <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100 shadow-sm">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center bg-white px-3 py-2 rounded-lg border border-blue-200 shadow-sm text-sm min-h-[44px]">
          <Calendar className="h-5 w-5 text-blue-500 mr-2" />
          {isMounted ? <span className="font-medium text-sm">{currentDate}</span> : <div className="h-5 w-48 bg-gray-200 rounded animate-pulse"></div>}
        </div>
        <div className="flex items-center bg-white px-3 py-2 rounded-lg border border-blue-200 shadow-sm text-sm min-h-[44px]">
          <Clock className="h-5 w-5 text-blue-500 mr-2" />
          {isMounted ? <span className="font-medium text-sm">{currentTime}</span> : <div className="h-5 w-20 bg-gray-200 rounded animate-pulse"></div>}
        </div>
      </div>
      <div className="relative bg-white rounded-full border-blue-100 border h-12 flex items-center justify-center overflow-hidden shadow-inner">
        <Megaphone className="absolute left-4 text-blue-500 w-5 h-5 flex-shrink-0" />
        <div className="h-full w-full relative">
          {announcements.map((text, index) => (
            <div
              key={index}
              className="absolute w-full h-full flex items-center justify-center transition-all duration-1000 ease-in-out"
              style={{
                transform: `translateY(${(index - announcementIndex) * 100}%)`,
                opacity: index === announcementIndex ? 1 : 0,
              }}
            >
              <p className="text-sm font-medium text-gray-700 truncate px-12">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 