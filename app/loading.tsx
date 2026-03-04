import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'

export default function HomeLoading() {
    return (
        <div className="min-h-screen bg-background">
            {/* Nav skeleton */}
            <div className="border-b border-border bg-background/80 py-4 px-4">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <Skeleton className="h-7 w-32" />
                    <div className="flex gap-3">
                        <Skeleton className="h-9 w-24" />
                        <Skeleton className="h-9 w-32" />
                    </div>
                </div>
            </div>

            {/* Hero skeleton */}
            <div className="py-20 px-4 flex flex-col items-center gap-4">
                <Skeleton className="h-7 w-72 rounded-full" />
                <Skeleton className="h-14 w-2/3" />
                <Skeleton className="h-14 w-1/2" />
                <Skeleton className="h-5 w-96" />
            </div>

            {/* Filters skeleton */}
            <div className="mx-auto max-w-7xl px-4 pb-6 flex gap-3">
                <Skeleton className="h-10 w-44" />
                <Skeleton className="h-10 w-40" />
                <Skeleton className="h-10 w-36" />
                <Skeleton className="h-10 w-24" />
            </div>

            {/* Drops grid skeleton */}
            <main className="mx-auto max-w-7xl px-4 pb-20">
                <div className="mb-6 flex items-center gap-2">
                    <Skeleton className="h-5 w-5" />
                    <Skeleton className="h-6 w-40" />
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i} className="overflow-hidden">
                            <Skeleton className="aspect-[4/3] w-full rounded-none" />
                            <CardContent className="p-4 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Skeleton className="h-7 w-7 rounded-full" />
                                    <Skeleton className="h-4 w-24" />
                                </div>
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                                <div className="flex justify-between pt-1">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-4 w-16" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </main>
        </div>
    )
}
