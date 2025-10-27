"use client";

import React from "react";
import { ThemeProvider } from "@/components/theme-provider";
// import MainNavigation from "@/components/layout/main-navigation"; // Removed per user request
import { Inter } from "next/font/google";
import { NotificationsProvider } from "@/hooks/use-notifications";
import { UserProvider } from "@/hooks/use-user";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

export default function ThemeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <NotificationsProvider>
        <UserProvider>
          {/* MainNavigation removed per user request */}
          <main
            className="container max-w-screen-xl mx-auto px-0 md:px-4 py-2 md:py-3"
            suppressHydrationWarning={true}
          >
            {children}
          </main>
          <footer
            className="bg-gray-50 border-t border-gray-200 py-4 px-2 md:px-4 text-center text-sm text-gray-500"
            suppressHydrationWarning={true}
          >
            <div
              className="container max-w-screen-xl mx-auto"
              suppressHydrationWarning={true}
            >
              <p>
                &copy; {new Date().getFullYear()} MG Lottery.
                สงวนลิขสิทธิ์ทั้งหมด version 1.0.2
              </p>
              <div className="mt-2" suppressHydrationWarning={true}>
                <a href="/terms" className="mx-2 hover:text-blue-600">
                  เงื่อนไขการใช้บริการ
                </a>
                <a href="/privacy" className="mx-2 hover:text-blue-600">
                  นโยบายความเป็นส่วนตัว
                </a>
                <a href="/help" className="mx-2 hover:text-blue-600">
                  ช่วยเหลือ
                </a>
                <a href="/contact" className="mx-2 hover:text-blue-600">
                  ติดต่อเรา
                </a>
              </div>
            </div>
          </footer>
          <Toaster />
        </UserProvider>
      </NotificationsProvider>
    </ThemeProvider>
  );
}
