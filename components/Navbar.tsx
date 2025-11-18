'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { LogOut, Menu as MenuIcon, Search, Settings, User } from 'lucide-react';
import React, { useState } from 'react';

type NavbarProps = {
  user?: {
    name?: string;
    email?: string;
    imageUrl?: string | null;
  };
  onSignOut?: () => void;
};

export default function Navbar({ user, onSignOut }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = React.useMemo(() => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }, [user]);

  return (
    <header className="w-full bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* left: logo + nav */}
          <div className="flex items-center gap-4">
            <a className="flex items-center gap-2" href="#">
              <div className="h-8 w-8 rounded-md bg-gradient-to-r from-indigo-500 to-pink-500 flex items-center justify-center text-white font-semibold">
                NJ
              </div>
              <span className="font-semibold text-gray-800">NetJazz</span>
            </a>

            {/* <nav className="hidden md:flex items-center gap-1">
              <a
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Home
              </a>
              <a
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Products
              </a>
              <a
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Docs
              </a>
              <a
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Pricing
              </a>
            </nav> */}
          </div>

          {/* center: optional search on larger screens */}
          <div className="flex-1 hidden md:flex justify-center px-4">
            <div className="w-full max-w-lg">
              <label htmlFor="nav-search" className="sr-only">
                Search
              </label>
              <div className="relative">
                <Input id="nav-search" placeholder="Search..." />
                <Search
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  size={16}
                />
              </div>
            </div>
          </div>

          {/* right: actions + avatar */}
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <Button
                variant="ghost"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu">
                <MenuIcon />
              </Button>
            </div>

            {/* <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" className="px-2">
                Docs
              </Button>
              <Button variant="ghost" className="px-2">
                Support
              </Button>
            </div> */}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="User menu"
                  className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2">
                  <Avatar>
                    {user?.imageUrl ? (
                      <AvatarImage
                        src={user.imageUrl}
                        alt={user?.name ?? 'User avatar'}
                      />
                    ) : (
                      <AvatarFallback>{initials}</AvatarFallback>
                    )}
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col">
                  <span className="font-medium">
                    {user?.name ?? 'Guest User'}
                  </span>
                  {user?.email && (
                    <span className="text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <a href="#profile">Profile</a>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <a href="#settings">Settings</a>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuItem onSelect={() => onSignOut && onSignOut()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* mobile menu */}
        {mobileOpen && (
          <div className="md:hidden mt-2 pb-4">
            <div className="space-y-1">
              <a
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Home
              </a>
              <a
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Products
              </a>
              <a
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Docs
              </a>
              <a
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100"
                href="#">
                Pricing
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
