import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import {
  ServerIcon,
  UsersIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  MonitorIcon,
  CalendarIcon,
  ArrowUpIcon
} from 'lucide-react';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
];

interface DashboardProps {
  servers: any[];
  users: any[];
  tickets: any[];
  systemStats: {
    totalServers: number;
    totalUsers: number;
    totalTickets: number;
    onlineServers?: number;
    offlineServers?: number;
  };
  recentServers: any[];
  activities: any[];
  currentUser: { username: string; role: string };
}

export default function Dashboard({
  servers = [],
  users = [],
  tickets = [],
  systemStats = { totalServers: 0, totalUsers: 0, totalTickets: 0 },
  recentServers = [],
  activities = [],
  currentUser = { username: 'Admin', role: 'admin' },
}: DashboardProps) {

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'offline': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-amber-600 bg-amber-50 border-amber-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />

      <div className="px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            System Dashboard
          </h1>
          <p className="mt-2 text-gray-600">
            Welcome back, <span className="font-semibold text-gray-900">{currentUser.username}</span> –{' '}
            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800">
              {currentUser.role === 'admin' ? 'Super Admin' :
               currentUser.role === 'system_admin' ? 'System Admin' : 'Tech Support'}
            </span>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

          {/* Total Servers */}
          <div className="group relative bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                  <ServerIcon className="h-6 w-6 text-white" />
                </div>
                {/* <div className="flex items-center text-emerald-600">
                  <ArrowUpIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">+0%</span>
                </div> */}
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-gray-900">{systemStats.totalServers}</h3>
                <p className="text-sm text-gray-600">Total Servers</p>
              </div>
            </div>
          </div>

          {/* Total Users */}
          <div className="group relative bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg">
                  <UsersIcon className="h-6 w-6 text-white" />
                </div>
                {/* <div className="flex items-center text-emerald-600">
                  <ArrowUpIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">+0%</span>
                </div> */}
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-gray-900">{systemStats.totalUsers}</h3>
                <p className="text-sm text-gray-600">Total Users</p>
              </div>
            </div>
          </div>

          {/* Total Tickets */}
          <div className="group relative bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg">
                  <CheckCircleIcon className="h-6 w-6 text-white" />
                </div>
                {/* <div className="flex items-center text-emerald-600">
                  <ArrowUpIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">+0%</span>
                </div> */}
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-gray-900">{systemStats.totalTickets}</h3>
                <p className="text-sm text-gray-600">Total Tickets</p>
              </div>
            </div>
          </div>

          {/* Server Status */}
          {/* <div className="group relative bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg">
                  <AlertCircleIcon className="h-6 w-6 text-white" />
                </div>
                <div className="flex items-center text-emerald-600">
                  <ArrowUpIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">+0%</span>
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-gray-900">
                  {systemStats.onlineServers || 0}/{systemStats.totalServers}
                </h3>
                <p className="text-sm text-gray-600">Online Servers</p>
              </div>
            </div>
          </div> */}

        </div>

        {/* Recent Servers */}
        <div className="bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-6 shadow-lg mb-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <MonitorIcon className="h-5 w-5 mr-2 text-blue-600" />
              Server Overview
            </h3>
            <a href="/servers" className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors">
              View all servers
            </a>
          </div>

          <div className="space-y-4">
            {Array.isArray(recentServers) && recentServers.map((server, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(server.status)}`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      server.status === 'online' ? 'bg-emerald-500' :
                      server.status === 'offline' ? 'bg-red-500' : 'bg-amber-500'
                    }`}></div>
                    {server.status}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">{server.name}</h4>
                    <p className="text-xs text-gray-500">Uptime: {server.uptime}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-xs text-gray-600">
                  <div className="text-center">
                    <div className="font-medium">CPU</div>
                    <div className={`${server.cpu > 70 ? 'text-red-600' : server.cpu > 50 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {server.cpu}%
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium">RAM</div>
                    <div className={`${server.memory > 80 ? 'text-red-600' : server.memory > 60 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {server.memory}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {recentServers.length === 0 && (
              <p className="text-sm text-gray-500">No recent servers available.</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <ClockIcon className="h-5 w-5 mr-2 text-blue-600" />
              Recent Activity
            </h3>
          </div>
          <div className="space-y-4">
            {Array.isArray(activities) && activities.map((activity, index) => {
              const IconComponent = activity.icon;
              return (
                <div key={index} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-gray-50/50 transition-colors">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-blue-500">
                    {IconComponent && <IconComponent className="h-4 w-4 text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 leading-5">{activity.message}</p>
                    <p className="text-xs text-gray-500 mt-1 flex items-center">
                      <CalendarIcon className="h-3 w-3 mr-1" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              );
            })}
            {activities.length === 0 && <p className="text-sm text-gray-500">No recent activity.</p>}
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
