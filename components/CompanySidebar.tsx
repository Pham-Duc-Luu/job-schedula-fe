'use client';

import {
  Building2,
  CalendarCheck,
  Cog,
  Factory,
  Info,
  Moon,
  Sun,
  UserRoundCog,
  Users,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { fetchCompanyById } from '@/lib/admin-api/api/company';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { loggoutAdmin } from '@/lib/admin-api/api/admin';
import { AxiosError } from 'axios';
import { useTheme } from 'next-themes';
import { toast } from 'react-toastify';

export function SettingDropdownMenu({
  children = <Button variant="outline">Open</Button>,
}: {
  children: React.ReactNode;
}) {
  const { setTheme, theme } = useTheme();

  const mutation = useMutation({
    mutationFn: loggoutAdmin,
    onSuccess: (data) => {},
    onError: (err: any) => {
      if (err instanceof AxiosError) toast.error(err.response?.data?.detail);
      else toast.error('Đã có lỗi xảy ra');
    },
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />

        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}>
          {theme === 'dark' ? (
            <>
              <Moon />
              <span>Chế độ tối</span>
            </>
          ) : (
            <>
              <Sun />
              <span>Chế độ sáng </span>
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem>Support</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={(e) => {
            mutation.mutate();
          }}>
          Đăng xuất
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function CompanySidebar() {
  const { companyId } = useParams();

  const {
    data: company,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['company', companyId],
    queryFn: () => fetchCompanyById(Number(companyId)),
  });
  // Generate mock data on first load

  const items = [
    {
      title: 'Thông tin công ty',
      icon: Info,
      url: '',
    },
    {
      title: 'Nhà máy',
      icon: Factory,
      url: 'factories',
    },
    {
      title: 'Máy móc',
      icon: Cog,
      url: 'machines',
    },
    {
      title: 'Công nhân',
      icon: Users,
      url: 'employees',
    },
    // {
    //   title: 'Địa điểm',
    //   icon: MapPin,
    //   url: 'locations',
    // },
    {
      title: 'Công việc hàng tuần',
      icon: CalendarCheck,
      url: 'weekly-job',
    },
  ];

  const route = useRouter();

  return (
    <Sidebar className="border-l border-gray-200 bg-white shadow-lg">
      <SidebarContent>
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            {company?.name}
          </h2>
          {company?.description && (
            <p className="text-sm text-gray-600 mt-1">{company?.description}</p>
          )}
          {company?.email && (
            <p className="text-xs text-gray-500 mt-2">📍 {company?.email}</p>
          )}
        </div>

        <SidebarGroup className=" flex-1">
          <SidebarGroupLabel>Danh mục</SidebarGroupLabel>
          <SidebarGroupContent className=" justify-between flex flex-col flex-1">
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <div
                      onClick={() =>
                        route.replace(
                          '/admin/company/' + companyId + '/' + item.url
                        )
                      }
                      className="flex items-center gap-2 cursor-pointer">
                      <item.icon className="w-4 h-4 text-gray-600" />
                      <span>{item.title}</span>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <SettingDropdownMenu>
                    <div className="flex items-center gap-2 cursor-pointer justify-between">
                      <UserRoundCog />
                      <span>Cài đặt</span>
                    </div>
                  </SettingDropdownMenu>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
