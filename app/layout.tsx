import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VR VIRUNDHU – Authentic South Indian Home Kitchen",
  description: "Order fresh, authentic South Indian homemade food. Pre-book your favourite meals – Biryani, Rice varieties & more delivered to your door.",
  keywords: "South Indian food, home kitchen, biryani, Tamil food, homemade, VR VIRUNDHU",
  openGraph: {
    title: "VR VIRUNDHU – Authentic South Indian Home Kitchen",
    description: "Fresh homemade South Indian meals with pre-booking",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#2D6A4F" />
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
