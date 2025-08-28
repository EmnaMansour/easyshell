import React from 'react';
import { Link } from '@inertiajs/react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { HomeIcon, ServerIcon, UsersIcon, MessageCircleIcon, EyeIcon } from 'lucide-react';
import AppLogo from './app-logo';

interface User {
  id: number;
  username: string;
  role: string;
}

interface AppSidebarProps {
  currentUser?: User;
}

const ROLES = {
  ADMIN: 'admin',
  ADMIN_SYSTEME: 'admin_systeme',
  SUPPORT: 'support',
} as const;

interface NavItem {
  title: string;
  href: string;
  icon: any;
  requiredPermission: string;
}

const navItems: NavItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: HomeIcon, requiredPermission: 'dashboard' },
  { title: 'Servers', href: '/servers', icon: ServerIcon, requiredPermission: 'servers' },
  { title: 'Users', href: '/users', icon: UsersIcon, requiredPermission: 'users' },
  { title: 'Tickets', href: '/tickets', icon: MessageCircleIcon, requiredPermission: 'tickets' },
];

const hasPermission = (permission: string, role?: string) => {
  if (!role) return false;
  const permissions = {
    admin: { dashboard: true, servers: true, users: true, tickets: true },
    admin_systeme: { dashboard: true, servers: true, users: 'readonly', tickets: 'own' },
    support: { dashboard: true, servers: 'readonly', users: false, tickets: 'shared' },
  };
  const rolePermissions = permissions[role.toLowerCase()];
  return rolePermissions ? rolePermissions[permission] : false;
};

export function AppSidebar({ currentUser }: AppSidebarProps) {
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/dashboard" className="flex items-center gap-2">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <AppLogo className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">EasyShell</span>
                  <span className="truncate text-xs">Server Management</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navItems
          .filter(item => hasPermission(item.requiredPermission, currentUser?.role))
          .map(item => {
            const permission = hasPermission(item.requiredPermission, currentUser?.role);
            const isReadOnly = permission === 'readonly';
            const isActive = currentPath === item.href || (item.href === '/tickets' && currentPath.startsWith('/tickets'));

            return (
              <SidebarMenu key={item.title}>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link
                      to={item.href}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/80'
                      }`}
                    >
                      <item.icon className={`h-4 w-4 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                      <span>{item.title}</span>
                      {isReadOnly && <EyeIcon className="h-3 w-3 ml-1 text-gray-400" title="Lecture seule" />}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            );
          })}
      </SidebarContent>
    </Sidebar>
  );
}
