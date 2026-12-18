import Skeleton from "@/components/ds/Skeleton";
import Card from "@/components/ds/Card";

export default function MarketingLoading() {
  return (
    <div className="font-inter space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-36 rounded-mh-control" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i}>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-16" />
          </Card>
        ))}
      </div>
      <Card>
        <Skeleton className="h-56 w-full" />
      </Card>
    </div>
  );
}
