"use client"

import React, { useState, useEffect } from "react"
import { CountdownTimer } from "./countdown-timer"

// Helper function to validate and get a Date object
const getValidatedDate = (dateInput: Date | string | number): Date | null => {
  let d: Date;
  if (dateInput instanceof Date && !isNaN(dateInput.getTime())) {
    d = dateInput;
  } else if (typeof dateInput === 'string' || typeof dateInput === 'number') {
    d = new Date(dateInput);
  } else {
    console.error("LiveCountdownTimer Helper: dateInput is of an unexpected type.", dateInput);
    return null;
  }

  if (isNaN(d.getTime())) {
    console.error("LiveCountdownTimer Helper: dateInput resulted in an invalid date.", dateInput);
    return null;
  }
  return d;
};

// Helper function to calculate remaining time
const calculateRemainingTime = (validTargetDate: Date | null) => {
  if (!validTargetDate) {
    return { hours: 0, minutes: 0, seconds: 0 };
  }
  const now = new Date();
  const difference = validTargetDate.getTime() - now.getTime();

  if (difference <= 0) {
    return { hours: 0, minutes: 0, seconds: 0 };
  }
  const hours = Math.floor(difference / (1000 * 60 * 60));
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((difference % (1000 * 60)) / 1000);
  return { hours, minutes, seconds };
};

interface LiveCountdownTimerProps {
  targetDate: Date | string | number; // Allow string or number for flexibility from props
  size?: "sm" | "md" | "lg";
  variant?: "default" | "fancy" | "minimal" | "glass";
  showLabels?: boolean;
  showTitle?: boolean;
  title?: string;
  className?: string;
  onComplete?: () => void;
  children?: (timeLeft: { hours: number; minutes: number; seconds: number }) => React.ReactNode;
}

const LiveCountdownTimer: React.FC<LiveCountdownTimerProps> = ({
  targetDate,
  size = "md",
  variant = "default",
  showLabels = true,
  showTitle = true,
  title = "เหลือเวลา",
  className = "",
  onComplete,
  children,
}) => {
  const [timeLeft, setTimeLeft] = useState(() => {
    const initialTarget = getValidatedDate(targetDate);
    return calculateRemainingTime(initialTarget);
  });

  useEffect(() => {
    const effectiveTarget = getValidatedDate(targetDate);

    if (!effectiveTarget) {
      // If targetDate is invalid, set time to 0 and don't start interval
      setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      if (onComplete && (timeLeft.hours !== 0 || timeLeft.minutes !== 0 || timeLeft.seconds !== 0)) {
        // Call onComplete if it wasn't already 00:00:00
        // This handles case where an initially valid date becomes invalid
      }
      return;
    }

    // Update timeLeft immediately when targetDate changes or for initial precise calculation
    setTimeLeft(calculateRemainingTime(effectiveTarget));

    const intervalId = setInterval(() => {
      const currentRemaining = calculateRemainingTime(effectiveTarget);
      setTimeLeft(currentRemaining);

      if (currentRemaining.hours === 0 && currentRemaining.minutes === 0 && currentRemaining.seconds === 0) {
        if (onComplete) {
          onComplete();
        }
        clearInterval(intervalId); // Stop interval when time is up
      }
    }, 1000);

    return () => clearInterval(intervalId); // Cleanup interval on unmount or when deps change
  }, [targetDate, onComplete, timeLeft.hours, timeLeft.minutes, timeLeft.seconds]); // Added timeLeft to onComplete condition dependency

  // If children render prop is provided, use it. Otherwise, use CountdownTimer.
  if (children) {
    return <>{children(timeLeft)}</>;
  }

  return (
    <CountdownTimer
      hours={timeLeft.hours}
      minutes={timeLeft.minutes}
      seconds={timeLeft.seconds}
      size={size}
      variant={variant}
      showLabels={showLabels}
      showTitle={showTitle}
      title={title}
      className={className}
      // Pass onComplete to CountdownTimer if it needs to do something visually when timer hits zero
      // onComplete={onComplete} // This might be redundant if handled by LiveCountdownTimer's effect
    />
  );
};

export default LiveCountdownTimer; 