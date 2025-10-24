import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface NumberDisplayProps {
  numbers: string[]
  initialDisplayCount?: number
  className?: string
}

export function NumberDisplay({ 
  numbers, 
  initialDisplayCount = 20,
  className 
}: NumberDisplayProps) {
  const [showAll, setShowAll] = useState(false)
  const displayedNumbers = showAll ? numbers : numbers.slice(0, initialDisplayCount)
  const remainingCount = numbers.length - initialDisplayCount

  return (
    <div className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <h5 className="text-xs font-medium text-gray-500">
          {numbers.length > 0 && `${numbers[0].length} หลัก (${numbers.length} ตัวเลข)`}
        </h5>
        <div className="flex flex-wrap gap-2">
          {displayedNumbers.map((number, index) => (
            <div
              key={`${number}-${index}`}
              className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-blue-500 to-blue-600"
            >
              {number}
            </div>
          ))}
          {!showAll && remainingCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowAll(true)}
              className="bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              +{remainingCount} เพิ่มเติม
            </Button>
          )}
        </div>
      </div>
    </div>
  )
} 