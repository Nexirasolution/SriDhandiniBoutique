export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-white px-6 text-center"
      style={{ color: '#3D2932', fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif" }}
    >
      <h1 className="text-2xl sm:text-3xl font-bold tracking-[3px] uppercase">
        Website Disabled
      </h1>
      <p className="mt-4 text-sm sm:text-base font-light" style={{ color: '#7A6670' }}>
        This website is currently unavailable. Please check back later.
      </p>
    </div>
  );
}
