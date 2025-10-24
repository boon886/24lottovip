"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Home,
  BarChart4,
  CircleDollarSign,
  Ticket,
  Settings,
  Menu,
  User,
  Bell,
  Search,
  HelpCircle,
  LogOut,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  Users,
  LifeBuoy,
} from "lucide-react";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import NotificationButton from "@/components/ui/notification-button";
import { useAuth } from "@/contexts/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  subMenu?: NavItem[];
  badge?: string;
  priority?: "high" | "medium" | "low";
  onClick?: () => void;
}

export default function MainNavigation() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showMobileNavBar, setShowMobileNavBar] = useState(true);
  const [lastScrollPosition, setLastScrollPosition] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const { currentUser, logout } = useAuth();

  // ตรวจสอบขนาดหน้าจอหลังจากที่โหลดเพจเสร็จเท่านั้น (แก้ไข hydration error)
  useEffect(() => {
    setIsMobile(window.innerWidth <= 768);

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // สร้างรายการเมนูหลัก - จัดเรียงตามความสำคัญ
  const navItems: NavItem[] = [
    {
      label: "หน้าหลัก",
      href: "/",
      icon: <Home className="h-5 w-5" />,
      priority: "high",
    },
    {
      label: "แทงหวย",
      href: "/lottery-betting",
      icon: <Ticket className="h-5 w-5" />,
      priority: "high",
      subMenu: [
        {
          label: "หวยยี่กี",
          href: "/lottery-yeekee",
          icon: <Ticket className="h-4 w-4" />,
        },
      ],
    },
    {
      label: "โพยหวย",
      href: "/lottery-tickets",
      icon: <Ticket className="h-5 w-5" />,
      priority: "high",
      badge: "ใหม่",
    },
    {
      label: "ผลหวย",
      href: "/lottery-results",
      icon: <BarChart4 className="h-5 w-5" />,
      badge: "ล่าสุด",
      priority: "high",
    },
    {
      label: "การเงิน",
      href: "/financial-summary",
      icon: <CircleDollarSign className="h-5 w-5" />,
      priority: "high",
      subMenu: [
        {
          label: "ฝากเงิน",
          href: "/financial-summary/deposit",
          icon: <ArrowUpRight className="h-4 w-4" />,
        },
        {
          label: "ถอนเงิน",
          href: "/financial-summary/withdraw",
          icon: <ArrowDownLeft className="h-4 w-4" />,
        },
      ],
    },
    {
      label: "โปรไฟล์",
      href: "/profile",
      icon: <Users className="h-5 w-5" />,
      priority: "low",
    },
    {
      label: "ความช่วยเหลือ",
      href: "/help",
      icon: <LifeBuoy className="h-5 w-5" />,
      priority: "low",
    },
    {
      label: "ออกจากระบบ",
      href: "#",
      icon: <LogOut className="h-5 w-5" />,
      priority: "low",
      onClick: () => logout(),
    },
  ];

  // แยกเมนูตามความสำคัญ
  const highPriorityItems = navItems.filter((item) => item.priority === "high");
  const mediumPriorityItems = navItems.filter(
    (item) => item.priority === "medium"
  );
  const lowPriorityItems = navItems.filter((item) => item.priority === "low");

  useEffect(() => {
    // จัดการเหตุการณ์เลื่อนเพื่อซ่อน/แสดงแถบนำทางมือถือ
    const handleScroll = () => {
      const currentScrollPosition = window.scrollY;
      if (
        currentScrollPosition < lastScrollPosition ||
        currentScrollPosition < 20
      ) {
        setShowMobileNavBar(true);
      } else {
        setShowMobileNavBar(false);
      }
      setLastScrollPosition(currentScrollPosition);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // เมนูเดสก์ท็อป
  const desktopMenu = (
    <div
      className="hidden md:flex items-center space-x-1"
      suppressHydrationWarning={true}
    >
      <div className="container mx-auto" suppressHydrationWarning={true}>
        <div
          className="flex items-center justify-between"
          suppressHydrationWarning={true}
        >
          {/* โลโก้ด้านซ้าย */}
          <div
            className="flex items-center space-x-4"
            suppressHydrationWarning={true}
          >
            <Link href="/">
              <div
                className="flex items-center px-2 py-1 rounded-md hover:bg-blue-50"
                suppressHydrationWarning={true}
              >
                <Image src="/logo.svg" alt="Logo" width={40} height={40} />
                <span className="ml-2 font-bold text-lg bg-gradient-to-r from-blue-800 to-blue-600 bg-clip-text text-transparent">
                  MG Lottery
                </span>
              </div>
            </Link>
          </div>

          {/* เมนูตรงกลาง - เน้นแสดงเฉพาะรายการที่สำคัญสูงก่อน */}
          <div
            className="flex items-center space-x-1"
            suppressHydrationWarning={true}
          >
            {[...highPriorityItems, ...mediumPriorityItems].map(
              (item, index) => (
                <div
                  key={index}
                  className="relative group"
                  suppressHydrationWarning={true}
                >
                  {item.subMenu ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className={`px-3 py-2 flex items-center space-x-1 rounded-md text-sm font-medium transition-colors ${
                            (pathname === item.href ||
                              pathname?.startsWith(item.href + "/")) &&
                            item.label !== "แทงหวย"
                              ? "bg-blue-100 text-blue-700"
                              : item.label === "แทงหวย"
                              ? "bg-blue-100 text-blue-700"
                              : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                          }`}
                        >
                          {item.icon}
                          <span className="ml-2">{item.label}</span>
                          {item.badge && (
                            <span className="absolute -right-1 -top-1 px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white">
                              {item.badge}
                            </span>
                          )}
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="ml-1"
                          >
                            <path
                              d="M2.5 4L6 7.5L9.5 4"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56">
                        {item.subMenu.map((subItem, subIndex) => (
                          <Link key={subIndex} href={subItem.href} passHref>
                            <DropdownMenuItem className="cursor-pointer">
                              <div className="flex items-center">
                                {subItem.icon}
                                <span className="ml-2">{subItem.label}</span>
                              </div>
                            </DropdownMenuItem>
                          </Link>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Link
                      href={item.href}
                      className={`px-3 py-2 flex items-center rounded-md text-sm font-medium transition-colors ${
                        pathname === item.href
                          ? "bg-blue-100 text-blue-700"
                          : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                    >
                      {item.icon}
                      <span className="ml-2">{item.label}</span>
                      {item.badge && (
                        <span className="absolute -right-1 -top-1 px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )}
                </div>
              )
            )}
          </div>

          {/* ไอคอนด้านขวา */}
          <div
            className="flex items-center space-x-1"
            suppressHydrationWarning={true}
          >
            <Link href="/search">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Search className="h-5 w-5" />
              </Button>
            </Link>
            <div
              className="px-3 py-2 flex items-center space-x-1 rounded-md bg-gray-50 hover:bg-gray-100"
              suppressHydrationWarning={true}
            >
              <Coins className="h-5 w-5 text-green-600" />
              <span className="text-sm font-semibold text-gray-800">
                ฿{(currentUser?.remainCredit || 0).toLocaleString()}
              </span>
            </div>
            <NotificationButton />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>บัญชีของฉัน</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {lowPriorityItems.map((item, index) =>
                  item.onClick ? (
                    <DropdownMenuItem key={index} onClick={item.onClick}>
                      {item.icon}
                      <span className="ml-2">{item.label}</span>
                    </DropdownMenuItem>
                  ) : (
                    <Link key={index} href={item.href} passHref>
                      <DropdownMenuItem>
                        {item.icon}
                        <span className="ml-2">{item.label}</span>
                      </DropdownMenuItem>
                    </Link>
                  )
                )}
                <DropdownMenuSeparator />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );

  // เมนูมือถือ
  const mobileMenu = (
    <>
      {/* แถบด้านบน */}
      <div
        className="md:hidden flex items-center justify-between p-2 border-b border-gray-200"
        suppressHydrationWarning={true}
      >
        <div className="flex items-center" suppressHydrationWarning={true}>
          <Link href="/">
            <div className="flex items-center" suppressHydrationWarning={true}>
              <Image src="/logo.svg" alt="Logo" width={30} height={30} />
              <span className="ml-1 font-bold text-base bg-gradient-to-r from-blue-800 to-blue-600 bg-clip-text text-transparent">
                MG Lottery
              </span>
            </div>
          </Link>
        </div>
        <div
          className="flex items-center space-x-1"
          suppressHydrationWarning={true}
        >
          <div
            className="px-2 py-1 flex items-center space-x-1 bg-gray-50 rounded-md"
            suppressHydrationWarning={true}
          >
            <Coins className="h-5 w-5 text-green-600" />
            <span className="text-sm font-semibold text-gray-800">
              ฿{(currentUser?.remainCredit || 0).toLocaleString()}
            </span>
          </div>
          <Link href="/search">
            <Button variant="ghost" size="sm" className="px-1">
              <Search className="h-5 w-5" />
            </Button>
          </Link>
          <NotificationButton mobileView={true} />
          <Button
            variant="ghost"
            size="sm"
            className="px-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* ซ่อน/แสดงเมนูมือถือ */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden absolute top-14 left-0 w-full bg-white z-50 border-b border-gray-200 shadow-lg"
          suppressHydrationWarning={true}
        >
          <div className="p-2" suppressHydrationWarning={true}>
            {[
              ...highPriorityItems,
              ...mediumPriorityItems,
              ...lowPriorityItems,
            ].map((item, index) => (
              <div key={index} className="mb-1" suppressHydrationWarning={true}>
                {item.subMenu ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className={`w-full flex items-center justify-between p-2 rounded-md ${
                          pathname === item.href ||
                          pathname?.startsWith(item.href + "/")
                            ? "bg-blue-100 text-blue-700"
                            : "text-gray-700 hover:bg-blue-50"
                        }`}
                      >
                        <div
                          className="flex items-center"
                          suppressHydrationWarning={true}
                        >
                          {item.icon}
                          <span className="ml-2 font-medium">{item.label}</span>
                          {item.badge && (
                            <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M2.5 4L6 7.5L9.5 4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {item.subMenu.map((subItem, subIndex) => (
                        <Link
                          key={subIndex}
                          href={subItem.href}
                          passHref
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <DropdownMenuItem className="cursor-pointer">
                            <div
                              className="flex items-center"
                              suppressHydrationWarning={true}
                            >
                              {subItem.icon}
                              <span className="ml-2">{subItem.label}</span>
                            </div>
                          </DropdownMenuItem>
                        </Link>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : item.onClick ? (
                  <button
                    className={`flex items-center space-x-2 p-2 rounded-md w-full text-left ${
                      pathname === item.href
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-700 hover:bg-blue-50"
                    }`}
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      item.onClick?.();
                    }}
                  >
                    {item.icon}
                    <span className="font-medium ml-2">{item.label}</span>
                    {item.badge && (
                      <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    className={`flex items-center space-x-2 p-2 rounded-md ${
                      pathname === item.href
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-700 hover:bg-blue-50"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.icon}
                    <span className="font-medium ml-2">{item.label}</span>
                    {item.badge && (
                      <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )}
              </div>
            ))}
            <div
              className="border-t border-gray-200 mt-2 pt-2"
              suppressHydrationWarning={true}
            >
              <button
                className="flex items-center w-full justify-center p-2 rounded-md text-red-600 hover:bg-red-50"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  logout();
                }}
              >
                <LogOut className="h-5 w-5 mr-2" />
                <span className="font-medium">ออกจากระบบ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* แถบนำทางด้านล่างสำหรับมือถือ - แสดงเฉพาะเมนูสำคัญ */}
      <div
        className={`md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 transition-transform duration-300 ${
          showMobileNavBar ? "translate-y-0" : "translate-y-full"
        }`}
        suppressHydrationWarning={true}
      >
        <div className="flex justify-around" suppressHydrationWarning={true}>
          {/* แสดงเฉพาะเมนูที่มีความสำคัญสูงเท่านั้น */}
          {highPriorityItems
            .filter((item) => item.href !== "/lottery-betting")
            .map((item, index) => (
              <Link
                key={index}
                href={item.href}
                className={`flex flex-col items-center justify-center py-2 flex-1 ${
                  pathname === item.href ? "text-blue-700" : "text-gray-600"
                }`}
              >
                <div
                  className={`${
                    pathname === item.href ? "text-blue-700" : "text-gray-500"
                  }`}
                  suppressHydrationWarning={true}
                >
                  {item.icon}
                </div>
                <div
                  className="text-[10px] mt-1 font-medium"
                  suppressHydrationWarning={true}
                >
                  {item.label}
                </div>
                {item.badge && (
                  <span className="absolute top-1 px-1 py-0.5 text-[8px] rounded-full bg-red-500 text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
        </div>
      </div>
    </>
  );

  return (
    <>
      <nav
        className="bg-white z-50 sticky top-0 w-full shadow-sm px-4 py-1"
        suppressHydrationWarning={true}
      >
        {desktopMenu}
        {mobileMenu}
      </nav>
    </>
  );
}
