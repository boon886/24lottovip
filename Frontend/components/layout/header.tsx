"use client";

import { useState } from "react";
import { Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import SearchInput from "@/components/search-input";

export default function Header() {
  const [notifications, setNotifications] = useState(3);

  return (
    <header className="border-b border-blue-100 bg-white py-3 px-4 md:px-6 flex items-center justify-between shadow-sm">
      <div className="w-full max-w-md">
        <SearchInput variant="rounded" />
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="relative hover:bg-blue-50"
          >
            <Bell className="h-5 w-5 text-blue-500" />
            {notifications > 0 && (
              <Badge
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-blue-500 text-white"
                variant="default"
              >
                {notifications}
              </Badge>
            )}
          </Button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-10 w-10 rounded-full hover:bg-blue-50"
            >
              <Avatar>
                <AvatarImage src="/placeholder.svg?key=wc0yx" alt="@user" />
                <AvatarFallback>
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 border-blue-200"
            align="end"
            forceMount
          >
            <DropdownMenuLabel>บัญชีของฉัน</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-blue-100" />
            <DropdownMenuItem className="hover:bg-blue-50">
              <User className="mr-2 h-4 w-4 text-blue-500" />
              <span>โปรไฟล์</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="hover:bg-blue-50">
              <Bell className="mr-2 h-4 w-4 text-blue-500" />
              <span>การแจ้งเตือน</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-blue-100" />
            <DropdownMenuItem className="hover:bg-blue-50">
              ออกจากระบ-44
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
