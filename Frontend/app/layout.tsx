import "@/styles/globals.css";
import React from "react";
import ThemeLayout from "@/components/layout/theme-layout";
import { Sarabun } from "next/font/google";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/contexts/AuthContext";

const sarabun = Sarabun({
  subsets: ["latin", "thai"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
  preload: true,
});

export const metadata = {
  title: "MG Lottery - เว็บแทงหวยออนไลน์อันดับ 1 จ่ายสูง 900 ฿",
  description:
    "เว็บแทงหวยออนไลน์ที่ดีที่สุด จ่ายสูงถึงบาทละ 900 บาท เปิดให้เล่นหวยทุกชนิด หวยรัฐบาล หวยต่างประเทศ หวยหุ้น และหวยจับยี่กีตลอด 24 ชม.",
  keywords:
    "หวยออนไลน์, แทงหวย, หวยรัฐบาล, หวยยี่กี, หวยต่างประเทศ, หวยหุ้น, หวยฮานอย, หวยลาว",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: "https://mglottery.com/",
    siteName: "MG Lottery",
    title: "MG Lottery - เว็บแทงหวยออนไลน์อันดับ 1",
    description:
      "เว็บแทงหวยออนไลน์ที่ดีที่สุด จ่ายสูงถึงบาทละ 900 บาท เปิดให้เล่นหวยทุกชนิด",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "MG Lottery - เว็บแทงหวยออนไลน์",
      },
    ],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" suppressHydrationWarning={true}>
      <head>
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#ffffff" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
            // ลบแอตทริบิวต์ bis_skin_checked ที่ถูกเพิ่มโดย browser extension
            window.addEventListener('DOMContentLoaded', function() {
              const elements = document.querySelectorAll('[bis_skin_checked]');
              elements.forEach(el => {
                el.removeAttribute('bis_skin_checked');
              });
            });
          `,
          }}
        />
      </head>
      <body className={sarabun.className} suppressHydrationWarning={true}>
        <AuthProvider>
          <ThemeLayout>{children}</ThemeLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
