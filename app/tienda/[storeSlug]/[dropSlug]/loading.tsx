import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function DropDetailLoading() {
    return (
        <div className="min-h-screen bg-background">
            {/* Nav */}
            <div className="border-b border-border bg-background/80 py-4 px-4">
                <div className="mx-auto flex max-w-5xl items-center justify-between">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-9 w-28" />
                </div>
            </div>

            <main className="mx-auto max-w-5xl px-4 py-8">
                {/* Drop header skeleton */}
                <div className="mb-8">
                    <Skeleton className="aspect-[3/1] w-full rounded-2xl mb-6" />
                    <Skeleton className="h-8 w-64 mb-2" />
                    <Skeleton className="h-5 w-96 mb-2" />
                    <Skeleton className="h-4 w-48" />
                </div>

                {/* Products grid skeleton */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i} className="overflow-hidden">
                            <Skeleton className="aspect-square w-full rounded-none" />
                            <CardContent className="p-4 space-y-2">
                                <Skeleton className="h-5 w-3/4" />
                                <div className="flex gap-2">
                                    <Skeleton className="h-5 w-12 rounded-full" />
                                    <Skeleton className="h-5 w-16" />
                                </div>
                                <Skeleton className="h-4 w-full" />
                                <div className="flex justify-between pt-1">
                                    <Skeleton className="h-6 w-24" />
                                    <Skeleton className="h-9 w-20" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </main>
        </div>
    )
}
