export default function Loading() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="w-12 h-12 rounded-full border-2 border-[#38383A] border-t-[#0A84FF] animate-spin mb-4" />
      <p className="text-[#8E8E93] text-[15px] font-medium animate-pulse">Hämtar din ekonomi...</p>
      
      {/* Skeleton mockup to make it feel like the app is already there */}
      <div className="w-full max-w-lg mt-12 space-y-6 opacity-20">
        <div className="h-32 bg-[#1C1C1E] rounded-2xl w-full" />
        <div className="space-y-3">
          <div className="h-6 bg-[#1C1C1E] rounded-md w-1/3" />
          <div className="h-20 bg-[#1C1C1E] rounded-2xl w-full" />
        </div>
        <div className="space-y-3">
          <div className="h-6 bg-[#1C1C1E] rounded-md w-1/4" />
          <div className="h-20 bg-[#1C1C1E] rounded-2xl w-full" />
        </div>
      </div>
    </div>
  );
}
