import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PitchIQ — Football Tactical & xG Analysis Workstation",
  description:
    "Next.js 16 football match analytics dashboard featuring interactive 2D shot maps, pass networks, cumulative xG timelines, player radars, and tactical whiteboards.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full bg-[#070B12] font-sans text-slate-100">
        {children}
      </body>
    </html>
  );
}
