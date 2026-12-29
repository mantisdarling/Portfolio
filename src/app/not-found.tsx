import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6 text-[#161615]">
      <div className="w-full max-w-md rounded-[1.75rem] border border-black/[0.08] bg-white p-8 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.16)]">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[#8a8a85]">
          404 / Not Found
        </p>
        <h1 className="mt-2 text-3xl font-medium tracking-[-0.025em]">
          Page not found.
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-[#8a8a85]">
          The page you requested does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-[#161615] px-5 py-2.5 text-[13px] font-medium text-white transition-opacity hover:opacity-85"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
