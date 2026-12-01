'use client';

export default function PrintButton({ label = 'Print / Save as PDF' }) {
  return (
    <div className="text-center mt-6 print:hidden">
      <button
        onClick={() => window.print()}
        className="bg-[#C2185B] text-[#FFF0F5] border border-[#C2185B] rounded-full px-7 py-2.5 text-sm font-medium tracking-wide transition-colors hover:bg-[#F4C2C2] hover:text-[#3D2932] hover:border-[#F4C2C2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C2C2] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
      >
        {label}
      </button>
    </div>
  );
}