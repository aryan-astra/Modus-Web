import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "ChatGPT++ — Performance-first enhancement layer for ChatGPT",
    template: "%s",
  },
  description: "The original ChatGPT++ 3.5.0 website, preserved for reference.",
  robots: { index: false, follow: false },
};

export default function Archive({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain min-h-screen bg-black font-sans text-white">
      {children}
    </div>
  );
}
