export default function Loading() {
  return (
    <div className="mx-auto max-w-[1320px] animate-pulse px-4 py-10 sm:px-6 sm:py-14">
      <div className="h-4 w-32 rounded bg-[#ECE4D9]" />
      <div className="mt-4 h-9 w-64 rounded bg-[#ECE4D9]" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-[#E5DDD2] bg-white"
          >
            <div className="aspect-square w-full bg-[#F3ECE2]" />
            <div className="space-y-2.5 p-4">
              <div className="h-3.5 w-3/4 rounded bg-[#ECE4D9]" />
              <div className="h-3 w-1/2 rounded bg-[#F3ECE2]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
