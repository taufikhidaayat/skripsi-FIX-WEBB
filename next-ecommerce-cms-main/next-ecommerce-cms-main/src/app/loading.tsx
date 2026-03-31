export default function Loading() {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen gap-4">
      <div className="w-12 h-12 border-t-4 border-b-4 border-gray-500 rounded-full animate-spin" />
      <p className="text-gray-500 text-sm font-medium">Mohon tunggu sebentar...</p>
    </div>
  );
}
