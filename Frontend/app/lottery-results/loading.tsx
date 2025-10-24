import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container mx-auto py-6 px-4">
      <div className="text-center mb-6">
        <Skeleton className="h-8 w-1/3 mx-auto mb-2" />
        <Skeleton className="h-4 w-1/2 mx-auto" />
      </div>

      {/* Filter Skeleton */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>

      {/* Results Skeleton */}
      <div className="space-y-8">
        {Array.from({ length: 3 }).map((_, categoryIndex) => (
          <div key={categoryIndex}>
            <Skeleton className="h-8 w-1/4 mb-4" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, cardIndex) => (
                <div key={cardIndex} className="space-y-4">
                  <div className="border rounded-lg p-3">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center">
                        <Skeleton className="w-8 h-8 rounded-full mr-2" />
                        <div>
                          <Skeleton className="h-4 w-20 mb-1" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                      <Skeleton className="h-5 w-16" />
                    </div>

                    <div className="bg-gray-50 rounded-md p-2 mb-2">
                      <div className="flex justify-between">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-3 w-12" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div>
                        <Skeleton className="h-3 w-12 mx-auto mb-1" />
                        <div className="flex justify-center space-x-1">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <Skeleton
                              key={i}
                              className="w-6 h-6 rounded-full"
                            />
                          ))}
                        </div>
                      </div>
                      <div>
                        <Skeleton className="h-3 w-12 mx-auto mb-1" />
                        <div className="flex justify-center space-x-1">
                          {Array.from({ length: 2 }).map((_, i) => (
                            <Skeleton
                              key={i}
                              className="w-6 h-6 rounded-full"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Skeleton className="h-8 flex-1" />
                      <Skeleton className="h-8 flex-1" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
