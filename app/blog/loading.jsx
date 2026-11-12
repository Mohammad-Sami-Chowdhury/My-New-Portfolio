
export default function BlogLoading() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-pulse">

        {/* Hero Skeleton */}
        <div className="mb-14 text-center">
          <div className="mx-auto mb-6 h-8 w-40 rounded-full bg-[#222]" />

          <div className="mx-auto mb-4 h-12 max-w-xl rounded-lg bg-[#222]" />

          <div className="mx-auto h-4 max-w-md rounded bg-[#222]" />
        </div>

        {/* Search Skeleton */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:justify-between">
          <div className="h-12 w-full max-w-md rounded-xl bg-[#222]" />
          <div className="h-12 w-48 rounded-xl bg-[#222]" />
        </div>

        {/* Blog Cards Skeleton */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#171717]"
            >
              <div className="aspect-[16/10] bg-[#252525]" />

              <div className="space-y-4 p-6">
                <div className="h-3 w-1/3 rounded bg-[#252525]" />
                <div className="h-5 w-4/5 rounded bg-[#252525]" />
                <div className="h-3 w-full rounded bg-[#252525]" />
                <div className="h-3 w-2/3 rounded bg-[#252525]" />
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
