import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://reelgrab.example"),
  title: { default: "ReelGrab — Save videos you are authorized to download", template: "%s | ReelGrab" },
  description: "A focused workspace for retrieving social video where you have the required authorization.",
  keywords: ["video downloader", "Instagram", "Facebook", "TikTok", "authorized media export"],
  openGraph: { title: "ReelGrab — Authorized social video downloads", description: "Save videos when you have the right to download them.", type: "website" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fcfcfb] text-[#17191c]">{children}</body>
    </html>
  );
}
