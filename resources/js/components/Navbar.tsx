import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { router } from '@inertiajs/core';
import {
  HomeIcon,
  ServerIcon,
  UsersIcon,
  BellIcon,
  MenuIcon,
  XIcon,
  ChevronDownIcon,
  UserIcon,
  ShieldCheckIcon,
  MonitorIcon,
  LogOutIcon,
  MessageCircleIcon,
  EyeIcon,
} from 'lucide-react';

const Navbar: React.FC = () => {
  const { props } = usePage();
  const currentUser = props.currentUser;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);

  const currentPath = typeof window !== "undefined" ? window.location.pathname : "";

  const hasPermission = (permission: string, userRole: string | undefined) => {
    if (!userRole) return false;

    const permissions: Record<string, Record<string, boolean | string>> = {
      'admin': { dashboard: true, servers: true, users: true, tickets: true, ssh: true },
      'admin_systeme': { dashboard: true, servers: true, users: 'readonly', tickets: 'own', ssh: true },
      'support': { dashboard: true, servers: 'readonly', users: false, tickets: 'shared', ssh: false },
    };

    const rolePermissions = permissions[userRole.toLowerCase()];
    return rolePermissions ? rolePermissions[permission] : false;
  };

  const navigationItems = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, requiredPermission: 'dashboard' },
    { name: 'Servers', href: '/servers', icon: ServerIcon, requiredPermission: 'servers' },
    { name: 'Users', href: '/users', icon: UsersIcon, requiredPermission: 'users' },
    { name: 'Tickets', href: '/tickets', icon: MessageCircleIcon, requiredPermission: 'tickets' },
  ];

  const getFilteredNotifications = () => {
    const allNotifications = [
      { id: 1, message: 'Server Production-01 is down', time: '2 min ago', type: 'error' },
      { id: 2, message: 'High CPU usage on Dev-Server-03', time: '5 min ago', type: 'warning' },
      { id: 3, message: 'Backup completed successfully', time: '1 hour ago', type: 'success' },
      { id: 4, message: 'Nouveau ticket de support #123', time: '10 min ago', type: 'info' },
      { id: 5, message: 'Ticket #120 résolu', time: '30 min ago', type: 'success' },
      { id: 6, message: 'Commande SSH exécutée sur Server-01', time: '15 min ago', type: 'info' },
    ];

    if (currentUser?.role?.toLowerCase() === 'support') {
      return allNotifications.filter(n =>
        n.message.toLowerCase().includes('ticket') ||
        n.message.includes('Backup') ||
        (n.type === 'warning' || n.type === 'error')
      );
    } else if (currentUser?.role?.toLowerCase() === 'admin_systeme') {
      return allNotifications.filter(n => !n.message.includes('user management'));
    }

    return allNotifications;
  };

  const notifications = getFilteredNotifications();
  const unreadNotifications = notifications.filter(n =>
    n.type === 'error' || n.type === 'warning' || n.type === 'info'
  ).length;

  const handleSignOut = () => router.post('/logout');

  const displayRole = (role: string | undefined) => {
    if (!role) return '';
    switch(role.toLowerCase()) {
      case 'admin': return 'Administrateur';
      case 'admin_systeme': return 'Administrateur Système';
      case 'support': return 'Support Technique';
      default: return role;
    }
  };

  const getRoleBadgeColor = (role: string | undefined) => {
    if (!role) return 'bg-gray-500';
    switch(role.toLowerCase()) {
      case 'admin': return 'bg-red-500';
      case 'admin_systeme': return 'bg-blue-500';
      case 'support': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200/60 shadow-lg shadow-gray-900/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">

            {/* Logo */}
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                EasyShell
              </h1>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex lg:items-center lg:space-x-1">
              {navigationItems
                .filter(item => hasPermission(item.requiredPermission, currentUser?.role))
                .map(item => {
                  const IconComponent = item.icon;
                  const isActive = currentPath === item.href || (item.href === '/tickets' && currentPath.startsWith('/tickets'));
                  const permission = hasPermission(item.requiredPermission, currentUser?.role);
                  const isReadOnly = permission === 'readonly';

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`group relative flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-700 shadow-lg shadow-blue-500/20'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/80'
                      }`}
                    >
                      <IconComponent className={`h-4 w-4 mr-2 transition-colors ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                      {item.name}
                      {isReadOnly && <EyeIcon className="h-3 w-3 ml-1 text-gray-400" title="Lecture seule" />}
                    </Link>
                  );
                })}
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-4">

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setIsNotificationDropdownOpen(!isNotificationDropdownOpen)}
                  className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50/80 rounded-xl transition-all duration-200"
                >
                  <BellIcon className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                {isNotificationDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200/60 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <h3 className="text-sm font-semibold text-gray-900">
                        Notifications
                        <span className="text-xs text-gray-500 ml-2">
                          ({displayRole(currentUser?.role)})
                        </span>
                      </h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length > 0 ? notifications.map(n => (
                        <div key={n.id} className="px-4 py-3 hover:bg-gray-50/80 transition-colors cursor-pointer">
                          <div className="flex items-start space-x-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${
                              n.type === 'error' ? 'bg-red-500' :
                              n.type === 'warning' ? 'bg-amber-500' :
                              n.type === 'info' ? 'bg-blue-500' : 'bg-emerald-500'
                            }`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-gray-900 leading-5">{n.message}</p>
                              <p className="text-xs text-gray-500 mt-1">{n.time}</p>
                            </div>
                          </div>
                        </div>
                      )) : (
                        <div className="px-4 py-3 text-center text-gray-500 text-sm">Aucune notification</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center space-x-3 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50/80 rounded-xl transition-all duration-200"
                >
                  <div className={`w-8 h-8 ${getRoleBadgeColor(currentUser?.role)} rounded-full flex items-center justify-center`}>
                    <UserIcon className="h-4 w-4 text-white" />
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium text-gray-900">{currentUser?.username}</p>
                    <p className="text-xs text-gray-500">{displayRole(currentUser?.role)}</p>
                  </div>
                  <ChevronDownIcon className="h-4 w-4 text-gray-400" />
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200/60 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{currentUser?.username}</p>
                      <p className="text-sm text-gray-500">{displayRole(currentUser?.role)}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {hasPermission('ssh', currentUser?.role) && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">SSH Access</span>
                        )}
                        {hasPermission('users', currentUser?.role) === 'readonly' && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-800">Users (Read Only)</span>
                        )}
                        {hasPermission('tickets', currentUser?.role) === 'own' && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800">Own Tickets</span>
                        )}
                      </div>
                    </div>
                    <div className="py-1">
                      <Link href={route('profile.edit')} className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50/80 transition-colors">
                        <UserIcon className="h-4 w-4 mr-3 text-gray-400" />Profile Settings
                      </Link>
                      <Link href="/settings/password" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50/80 transition-colors">
                        <ShieldCheckIcon className="h-4 w-4 mr-3 text-gray-400" />Change Password
                      </Link>
                      <Link href="/settings/appearance" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50/80 transition-colors">
                        <MonitorIcon className="h-4 w-4 mr-3 text-gray-400" />Appearance Settings
                      </Link>
                    </div>
                    <div className="border-t border-gray-100 py-1">
                      <button
                        onClick={handleSignOut}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50/80 transition-colors"
                      >
                        <LogOutIcon className="h-4 w-4 mr-3 text-red-500" />Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50/80 rounded-xl transition-all duration-200"
              >
                {isMobileMenuOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
              </button>

            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white/95 backdrop-blur-lg border-t border-gray-200/60">
            <div className="px-4 py-3 space-y-1">
              {navigationItems
                .filter(item => hasPermission(item.requiredPermission, currentUser?.role))
                .map(item => {
                  const IconComponent = item.icon;
                  const isActive = currentPath === item.href || (item.href === '/tickets' && currentPath.startsWith('/tickets'));
                  const permission = hasPermission(item.requiredPermission, currentUser?.role);
                  const isReadOnly = permission === 'readonly';

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`group flex items-center px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive ? 'bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/80'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <IconComponent className={`h-5 w-5 mr-3 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                      {item.name}
                      {isReadOnly && <EyeIcon className="h-3 w-3 ml-1 text-gray-400" title="Lecture seule" />}
                    </Link>
                  );
                })}
            </div>
          </div>
        )}

      </nav>

      {/* Overlay */}
      {(isProfileDropdownOpen || isNotificationDropdownOpen || isMobileMenuOpen) && (
        <div
          className="fixed inset-0 z-40 bg-black/10 backdrop-blur-sm"
          onClick={() => {
            setIsProfileDropdownOpen(false);
            setIsNotificationDropdownOpen(false);
            setIsMobileMenuOpen(false);
          }}
        />
      )}
    </>
  );
};

export default Navbar;
