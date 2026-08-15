import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rajasthani Lok | Rajasthani Folk Radio",
  description:
    "Listen to Rajasthani folk music, lokgeet and traditional music in one continuous radio experience.",
  applicationName: "Rajasthani Lok",
  keywords: [
    "Rajasthani folk music",
    "Rajasthani lokgeet",
    "Rajasthani songs",
    "Rajasthan folk",
    "Rajasthani Lok",
    "Champa Methi",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}