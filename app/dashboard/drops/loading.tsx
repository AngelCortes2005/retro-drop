import { Skeleton } from '@/components/ui/skeleton'

export default function DropsLoading() {
    return (
        <div className="p-8">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <Skeleton className="h-8 w-36 mb-2" />
                    <Skeleton className="h-4 w-48" />
                </div>
                <Skeleton className="h-9 w-32" />
            </div>
            <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
                        <Skeleton className="h-5 w-5 rounded-full" />
                        <div className="flex-1">
                            <Skeleton className="h-5 w-48 mb-1.5" />
                            <Skeleton className="h-3.5 w-32" />
                        </div>
                        <div className="flex gap-2">
                            <Skeleton className="h-8 w-20" />
                            <Skeleton className="h-8 w-8" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
