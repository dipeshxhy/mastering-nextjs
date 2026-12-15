import "~/styles/globals.css";

import { type Metadata } from "next";
import { Geist, Inter } from "next/font/google";
import { cn } from "~/lib/utils";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "~/components/ui/sidebar";
import { AppSidebar } from "~/components/app-sidebar";
import { Input } from "~/components/ui/input";
import { Search } from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export const metadata: Metadata = {
  title: "Twatch - Movies & TV",
  description: "Discover trailers, trending and upcoming movies and TV shows.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn(geist.variable, "font-sans", inter.variable, "dark")}>
      <body className="min-h-svh bg-background text-foreground antialiased">
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md md:px-6">
              <SidebarTrigger className="-ml-1" />
              <div className="flex flex-1 items-center justify-between gap-4">
                <div className="hidden sm:block">
                  <p className="text-sm font-medium">Discover</p>
                  <p className="text-xs text-muted-foreground">Movies, shows, and people</p>
                </div>
                <div className="relative ml-auto w-full max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search titles or people..."
                    className="h-9 rounded-full bg-muted/40 pl-9"
                    readOnly
                  />
                </div>
              </div>
            </header>
            <div className="flex-1 p-4 md:p-6 lg:p-8">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </body>
    </html>
  );
}
