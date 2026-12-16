import { BloomMark } from "./bloom-mark";
import Link from "next/link";
export const repo = "https://github.com/aryan-astra/Modus";
export const download = repo + "/releases/latest";
export const sampleModel = "GPT-6";

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="9" fill="#101115" />
      <path
        fill="white"
        d="M8 8h13v9h-5v14h5v9H8zM40 8H27v9h5v14h-5v9h13zM21.5 18h5v12h-5z"
      />
    </svg>
  );
}

export function Brand({ animate = false }: { animate?: boolean }) {
  return (
    <Link prefetch={false} href="/" className="wordmark" aria-label="Modus home">
      {animate ? <BloomMark /> : <Mark />}
      Modus
    </Link>
  );
}
