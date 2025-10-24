import { cn } from "@/lib/utils"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Image from "next/image"

type LotteryCategory = {
  id: string
  name: string
  count: number
  icon?: string
  flagSrc?: string
}

interface LotteryCategoryTabsProps {
  categories: LotteryCategory[]
  activeCategory: string
  onChange: (category: string) => void
  className?: string
}

export default function LotteryCategoryTabs({
  categories,
  activeCategory,
  onChange,
  className,
}: LotteryCategoryTabsProps) {
  return (
    <div className={cn("w-full overflow-auto pb-2", className)}>
      <Tabs
        value={activeCategory}
        onValueChange={onChange}
        className="w-max"
      >
        <TabsList className="inline-flex p-1 bg-gray-100 border border-gray-200 rounded-lg shadow-sm">
          {categories.map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.id}
              className={cn(
                "py-1.5 px-3 h-auto text-sm md:text-sm text-gray-700 font-medium whitespace-nowrap transition-all",
                "data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-blue-600",
                "data-[state=active]:text-white data-[state=active]:font-semibold data-[state=active]:shadow-sm",
                "flex items-center space-x-1 rounded-md"
              )}
            >
              {category.flagSrc && (
                <Image
                  src={category.flagSrc}
                  alt={category.name}
                  width={16}
                  height={16}
                  className="rounded-full object-cover border border-gray-200 data-[state=active]:border-white/50"
                />
              )}
              {category.icon && (
                <span className="text-blue-500 data-[state=active]:text-white">{category.icon}</span>
              )}
              <span>{category.name}</span>
              <span className="bg-gray-200 text-gray-700 text-xs py-0.5 px-1.5 rounded-full data-[state=active]:bg-blue-400 data-[state=active]:text-white">
                {category.count}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
} 