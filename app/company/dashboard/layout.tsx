'use client';

import { AppSidebar } from '@/components/app-sidebar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';

import { useProjectStore } from '@/lib/store/project';
import { useEffect } from 'react';
export default function layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { projects, loading, error, fetchProjects, deleteProject } =
    useProjectStore();

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <>
      <SidebarProvider>
        <AppSidebar
          sidebarData={[
            {
              title: 'Project',
              items: projects.map((p) => ({
                title: p.name,
                isActive: false,
                url: `/dashboard/project/${p.id}`,
              })),
            },
          ]}
        />
        <SidebarInset>
          <header className="flex h-16 items-center gap-2 border-b">
            <div className="flex items-center gap-2 px-3">
              <SidebarTrigger />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="#">Project</BreadcrumbLink>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}
