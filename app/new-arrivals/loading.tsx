export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#D8A73B] border-t-transparent" />
      <p className="text-sm tracking-widest text-[#071B3A]">LOADING NEW ARRIVALS</p>
    </div>
  );
}
