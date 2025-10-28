import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-blue-500 text-white hover:bg-blue-600",
        secondary: "border-transparent bg-blue-100 text-blue-700 hover:bg-blue-200",
        destructive: "border-transparent bg-red-500 text-white hover:bg-red-600",
        outline: "text-gray-800 border-blue-200",
        success: "border-transparent bg-green-100 text-green-700 border-green-200",
        warning: "border-transparent bg-yellow-100 text-yellow-700 border-yellow-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
  suppressHydrationWarning?: boolean
}

function Badge({ className, variant, suppressHydrationWarning, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} suppressHydrationWarning={suppressHydrationWarning} {...props} />
}

export { Badge, badgeVariants }
