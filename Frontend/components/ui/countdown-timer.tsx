"use client"

import React from "react"
import { Clock } from "lucide-react"
import { cn } from "@/lib/utils"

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
  customIcon?: React.ReactNode;
  showIcon?: boolean;
  showSeconds?: boolean;
}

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
}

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
}

// Custom icons for different page types
const icons = {
  default: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  ),
  fancy: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 8v4l3 3"></path>
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M12 2v2"></path>
      <path d="M12 20v2"></path>
      <path d="m4.9 4.9 1.4 1.4"></path>
      <path d="m17.7 17.7 1.4 1.4"></path>
      <path d="M2 12h2"></path>
      <path d="M20 12h2"></path>
      <path d="m6.3 17.7-1.4 1.4"></path>
      <path d="m19.1 4.9-1.4 1.4"></path>
    </svg>
  ),
  betting: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
      <path d="M6 8h.01"></path>
      <path d="M10 8h.01"></path>
      <path d="M14 8h.01"></path>
      <path d="M18 8h.01"></path>
      <rect width="12" height="8" x="6" y="12" rx="1"></rect>
    </svg>
  ),
  results: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 11V8a1 1 0 0 1 1-1h0a1 1 0 0 1 1 1v3"></path>
      <path d="M9 15v-4"></path>
      <rect width="4" height="4" x="14" y="11" rx="1"></rect>
      <rect width="20" height="14" x="2" y="5" rx="2"></rect>
      <path d="M2 10h20"></path>
    </svg>
  ),
  tickets: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 2v5.7a3 3 0 0 0 1.3 2.5l3.4 2.6a3 3 0 0 1 1.3 2.5V22"></path>
      <path d="M20 2v5.7a3 3 0 0 1-1.3 2.5l-3.4 2.6a3 3 0 0 0-1.3 2.5V22"></path>
      <path d="M12 2v20"></path>
      <path d="M8 18.9a8 8 0 0 0 8 0"></path>
    </svg>
  ),
  financial: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M16 8h-6.5a2.5 2.5 0 0 0 0 5h3a2.5 2.5 0 0 1 0 5H6"></path>
      <path d="M12 18v2"></path>
      <path d="M12 4v2"></path>
    </svg>
  ),
}

// Animation styles based on variant
const animations = {
  default: {
    container: "hover:shadow-xl hover:scale-[1.02]",
    icon: "animate-spin-slow",
    separator: "animate-pulse",
    block: "hover:scale-105 hover:shadow-lg",
  },
  fancy: {
    container: "hover:shadow-xl hover:scale-[1.03]",
    icon: "animate-bounce",
    separator: "animate-pulse",
    block: "hover:scale-110 hover:shadow-lg",
  },
  betting: {
    container: "hover:shadow-lg hover:scale-[1.02]",
    icon: "animate-ping-slow",
    separator: "animate-bounce",
    block: "hover:scale-105 hover:shadow-md",
  },
  results: {
    container: "hover:shadow-xl hover:scale-[1.02]",
    icon: "animate-pulse",
    separator: "animate-pulse",
    block: "hover:scale-105 hover:shadow-lg",
  },
  tickets: {
    container: "hover:shadow-lg hover:scale-[1.01]",
    icon: "animate-spin-slow",
    separator: "animate-pulse",
    block: "hover:scale-105 hover:shadow",
  },
  financial: {
    container: "hover:shadow-md hover:scale-[1.01]",
    icon: "animate-pulse",
    separator: "animate-pulse",
    block: "hover:scale-105 hover:shadow",
  },
  dark: {
    container: "hover:shadow-xl hover:scale-[1.02]",
    icon: "animate-spin-slow",
    separator: "animate-pulse",
    block: "hover:scale-105 hover:shadow-lg",
  },
  glass: {
    container: "hover:shadow-xl hover:scale-[1.02]",
    icon: "animate-spin-slow",
    separator: "animate-pulse",
    block: "hover:scale-105 hover:shadow-lg",
  },
  minimal: {
    container: "hover:shadow-md hover:scale-[1.01]",
    icon: "animate-spin-slow",
    separator: "animate-pulse",
    block: "hover:scale-102 hover:shadow",
  },
  accent: {
    container: "hover:shadow-xl hover:scale-[1.02]",
    icon: "animate-spin-slow",
    separator: "animate-pulse",
    block: "hover:scale-105 hover:shadow-lg",
  },
  simple: {
    container: "",
    icon: "",
    separator: "",
    block: "",
  },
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
  customIcon,
  showIcon = true,
  showSeconds = true,
}) => {
  const timeLeft = {
    hours: hours,
    minutes: minutes,
    seconds: seconds,
  };

  const currentVariantKey = variant as keyof typeof variants;
  const currentAnimationKey = variant as keyof typeof animations;

  const style = variants[currentVariantKey] || variants.default;
  const sizeStyle = sizes[size];
  const animation = animations[currentAnimationKey] || animations.default;
  
  const iconToDisplay = customIcon || 
    (icons[currentVariantKey as keyof typeof icons] ? icons[currentVariantKey as keyof typeof icons] : icons.default);

  const containerStyle = cn(
    "flex items-center justify-center rounded-xl shadow-lg transition-all duration-300 ease-in-out",
    animation.container,
    style.container,
    sizeStyle.container,
    className
  );

  const timeBlockOuterStyle = cn(
    "flex items-center justify-center font-medium"
  );
  
  const timeValueStyle = cn(
    "rounded-lg shadow-inner text-center font-bold flex items-center justify-center",
    "transition-all duration-300 ease-in-out transform",
    animation.block,
    style.digit,
    sizeStyle.digit
  );

  const timeLabelStyle = cn(
    "mt-0.5 font-medium tracking-wide",
    showLabels ? "sm:mt-1 text-center w-full" : "",
    style.label,
    sizeStyle.label
  );

  const separatorStyle = cn(
    "font-bold",
    animation.separator,
    style.colon,
    sizeStyle.colon
  );

  const iconContainerStyle = cn(
    "opacity-80 mr-2 sm:mr-3",
    "transition-all duration-300 ease-in-out",
    animation.icon,
    style.iconColor,
    sizeStyle.icon
  );

  return (
    <div className={className}>
      {showTitle && (
        <div className={`text-center ${style.titleColor} ${sizeStyle.title}`}>
          {title}
        </div>
      )}
      <div className={containerStyle} role="timer" aria-label="นับถอยหลัง">
        {showIcon && (
          <span className={iconContainerStyle} aria-hidden="true">
            {iconToDisplay}
          </span>
        )}
        <div className={timeBlockOuterStyle}>
          <div className="relative flex flex-col items-center transition-all duration-300 ease-in-out">
            <div className={timeValueStyle}>
              {String(timeLeft.hours).padStart(2, "0")}
            </div>
            {showLabels && (
              <span className={timeLabelStyle}>ชม.</span>
            )}
          </div>
          <span className={separatorStyle}>:</span>
          <div className="relative flex flex-col items-center transition-all duration-300 ease-in-out">
            <div className={timeValueStyle}>
              {String(timeLeft.minutes).padStart(2, "0")}
            </div>
            {showLabels && (
              <span className={timeLabelStyle}>นาที</span>
            )}
          </div>
          {showSeconds && (
            <>
              <span className={separatorStyle}>:</span>
              <div className="relative flex flex-col items-center transition-all duration-300 ease-in-out">
                <div className={timeValueStyle}>
                  {String(timeLeft.seconds).padStart(2, "0")}
                </div>
                {showLabels && (
                  <span className={timeLabelStyle}>วิ</span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
} 