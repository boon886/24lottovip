"use client"

import React from "react"
import { Clock } from "lucide-react"

export interface CountdownTimerProps {
  hours: number;
  minutes: number;
  seconds: number;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "fancy" | "minimal" | "glass";
  showLabels?: boolean;
  showTitle?: boolean;
  title?: string;
  className?: string;
  onComplete?: () => void;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  hours,
  minutes,
  seconds,
  size = "md",
  variant = "default",
  showLabels = true,
  showTitle = true,
  title = "เหลือเวลา",
  className = "",
  onComplete,
}) => {
  // ขนาดต่างๆ ตาม size prop
  const sizes = {
    sm: {
      container: "p-1.5 text-xs",
      digit: "min-w-[1.8rem] px-1.5 py-1",
      label: "text-[0.5rem]",
      colon: "text-sm mx-0.5",
      icon: "h-3.5 w-3.5",
      title: "text-[0.6rem] mb-0.5",
    },
    md: {
      container: "p-2 sm:p-2.5 text-sm sm:text-base",
      digit: "min-w-[2.2rem] sm:min-w-[2.5rem] px-2 py-1.5",
      label: "text-[0.55rem] sm:text-[0.65rem]",
      colon: "text-base sm:text-lg mx-1 sm:mx-1.5",
      icon: "h-4 w-4 sm:h-5 sm:w-5",
      title: "text-xs mb-1",
    },
    lg: {
      container: "p-3 sm:p-4 text-base sm:text-lg",
      digit: "min-w-[2.8rem] sm:min-w-[3.2rem] px-2 py-2",
      label: "text-[0.65rem] sm:text-[0.75rem]",
      colon: "text-xl sm:text-2xl mx-1.5 sm:mx-2",
      icon: "h-5 w-5 sm:h-6 sm:w-6",
      title: "text-sm mb-1.5",
    },
  };

  // สไตล์ต่างๆ ตาม variant prop
  const variants = {
    default: {
      container: "bg-gradient-to-br from-blue-500 to-blue-600 border border-white/10",
      digit: "bg-blue-600/50 border border-blue-400/30 text-white",
      label: "text-blue-100/80",
      colon: "text-blue-200/80",
      iconColor: "text-white",
      titleColor: "text-gray-300",
    },
    fancy: {
      container: "bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 border border-white/10",
      digit: "bg-indigo-900/60 border border-indigo-400/30 text-white",
      label: "text-pink-100/90",
      colon: "text-pink-300/90",
      iconColor: "text-pink-200",
      titleColor: "text-indigo-200",
    },
    minimal: {
      container: "bg-gray-800 border border-gray-700",
      digit: "bg-gray-900/80 border border-gray-700 text-white",
      label: "text-gray-400",
      colon: "text-gray-300",
      iconColor: "text-gray-300",
      titleColor: "text-gray-400",
    },
    glass: {
      container: "bg-white/10 backdrop-blur-md border border-white/20",
      digit: "bg-white/15 backdrop-blur-sm border border-white/25 text-white",
      label: "text-white/70",
      colon: "text-white/80",
      iconColor: "text-white",
      titleColor: "text-white/80",
    },
  };

  // Padding และขนาดตาม prop ที่ได้รับ
  const sizeStyles = sizes[size];
  const variantStyles = variants[variant];

  return (
    <div className={`${className}`}>
      {showTitle && (
        <div className={`text-center ${variantStyles.titleColor} ${sizeStyles.title}`}>
          {title}
        </div>
      )}
      <div
        className={`flex items-center justify-center rounded-xl shadow-lg transition-all duration-300 
        ease-in-out hover:shadow-xl hover:scale-[1.02] ${variantStyles.container} ${sizeStyles.container}`}
        role="timer"
        aria-label="นับถอยหลัง"
      >
        <span
          className={`opacity-80 mr-2 sm:mr-2.5 transition-all duration-300 ease-in-out 
          animate-pulse ${variantStyles.iconColor} ${sizeStyles.icon}`}
          aria-hidden="true"
        >
          <Clock />
        </span>
        
        <div className="flex items-center justify-center font-medium">
          {/* ชั่วโมง */}
          <div className="relative flex flex-col items-center transition-all duration-300 ease-in-out">
            <div
              className={`rounded-lg shadow-inner text-center font-bold flex items-center justify-center 
              transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg 
              ${variantStyles.digit} ${sizeStyles.digit}`}
            >
              {String(hours).padStart(2, "0")}
            </div>
            {showLabels && (
              <span
                className={`mt-0.5 font-medium tracking-wide sm:mt-1 text-center w-full 
                ${variantStyles.label} ${sizeStyles.label}`}
              >
                ชม.
              </span>
            )}
          </div>

          {/* จุดคั่น */}
          <span
            className={`font-bold animate-pulse ${variantStyles.colon} ${sizeStyles.colon}`}
          >
            :
          </span>

          {/* นาที */}
          <div className="relative flex flex-col items-center transition-all duration-300 ease-in-out">
            <div
              className={`rounded-lg shadow-inner text-center font-bold flex items-center justify-center 
              transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg 
              ${variantStyles.digit} ${sizeStyles.digit}`}
            >
              {String(minutes).padStart(2, "0")}
            </div>
            {showLabels && (
              <span
                className={`mt-0.5 font-medium tracking-wide sm:mt-1 text-center w-full 
                ${variantStyles.label} ${sizeStyles.label}`}
              >
                นาที
              </span>
            )}
          </div>

          {/* จุดคั่น */}
          <span
            className={`font-bold animate-pulse ${variantStyles.colon} ${sizeStyles.colon}`}
          >
            :
          </span>

          {/* วินาที */}
          <div className="relative flex flex-col items-center transition-all duration-300 ease-in-out">
            <div
              className={`rounded-lg shadow-inner text-center font-bold flex items-center justify-center 
              transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg 
              ${variantStyles.digit} ${sizeStyles.digit}`}
            >
              {String(seconds).padStart(2, "0")}
            </div>
            {showLabels && (
              <span
                className={`mt-0.5 font-medium tracking-wide sm:mt-1 text-center w-full 
                ${variantStyles.label} ${sizeStyles.label}`}
              >
                วิ
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 