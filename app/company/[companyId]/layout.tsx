import CompanySidebar from '@/components/CompanySidebar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

const Layout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <SidebarProvider>
      <CompanySidebar />
      <SidebarTrigger />
      {children}

      {/* Sidebar appears when a company is selected */}
    </SidebarProvider>
  );
};

export default Layout;
