import { Skeleton } from "@/components/ui/skeleton";

export default function NoteLoading() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-4 py-3 md:px-6">
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="flex items-center justify-between border-b px-4 py-3">
        <Skeleton className="h-7 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        <div className="space-y-3 border-b p-4 lg:border-b-0 lg:border-r">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="space-y-3 p-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  );
}
