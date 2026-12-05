import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AX1S — Before You Visit | CUNY Student Housing",
  description:
    "Search student housing near CUNY campuses with the full cost in front of you: rent, utilities, move-in fees, commute and tenant rights — before you spend a fare to go see it.",
};

export const viewport: Viewport = {
  themeColor: "#155842",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-paper text-ink flex flex-col">
        <a
          href="#results"
          className="sr-only-focusable absolute left-4 top-4 z-50 rounded-lg bg-green px-4 py-2 font-semibold text-white"
        >
          Skip to listings
        </a>
        {children}
      </body>
    </html>
  );
}
