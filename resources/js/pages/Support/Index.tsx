import React, { useState } from 'react';
import { Head, useForm, router, usePage, Link } from '@inertiajs/react';
import {
  Plus,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  Send,
  User,
  Calendar,
  Tag,
  ArrowLeft,
  X,
  Home,
  Server,
  Users as UsersIcon,
  Bell,
  Menu,
  ChevronDown,
  ShieldCheck,
  Monitor,
  LogOut,
  Eye
} from 'lucide-react';

const Navbar = () => {
  const { auth } = usePage().props;
  const currentUser = auth.user;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);

  const currentPath = typeof window !== "undefined" ? window.location.pathname : "";

  const hasPermission = (permission, userRole) => {
    if (!userRole) return false;

    const permissions = {
      'admin': { dashboard: true, servers: true, users: true, tickets: true, ssh: true },
      'admin_systeme': { dashboard: true, servers: true, users: 'readonly', tickets: 'own', ssh: true },
      'support': { dashboard: true, servers: 'readonly', users: false, tickets: 'shared', ssh: false },
    };

    const rolePermissions = permissions[userRole.toLowerCase()];
    return rolePermissions ? rolePermissions[permission] : false;
  };

  const navigationItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, requiredPermission: 'dashboard' },
    { name: 'Servers', href: '/servers', icon: Server, requiredPermission: 'servers' },
    { name: 'Users', href: '/users', icon: UsersIcon, requiredPermission: 'users' },
    { name: 'Tickets', href: '/support', icon: MessageCircle, requiredPermission: 'tickets' },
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

  const displayRole = (role) => {
    if (!role) return '';
    switch(role.toLowerCase()) {
      case 'admin': return 'Administrateur';
      case 'admin_systeme': return 'Administrateur Système';
      case 'support': return 'Support Technique';
      default: return role;
    }
  };

  const getRoleBadgeColor = (role) => {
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
                  const isActive = currentPath === item.href || (item.href === '/support' && currentPath.startsWith('/support'));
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
                      {isReadOnly && <Eye className="h-3 w-3 ml-1 text-gray-400" title="Lecture seule" />}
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
                  <Bell className="h-5 w-5" />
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
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium text-gray-900">{currentUser?.username}</p>
                    <p className="text-xs text-gray-500">{displayRole(currentUser?.role)}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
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
                      <Link href="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50/80 transition-colors">
                        <User className="h-4 w-4 mr-3 text-gray-400" />Profile Settings
                      </Link>
                      <Link href="/settings/password" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50/80 transition-colors">
                        <ShieldCheck className="h-4 w-4 mr-3 text-gray-400" />Change Password
                      </Link>
                      <Link href="/settings/appearance" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50/80 transition-colors">
                        <Monitor className="h-4 w-4 mr-3 text-gray-400" />Appearance Settings
                      </Link>
                    </div>
                    <div className="border-t border-gray-100 py-1">
                      <button
                        onClick={handleSignOut}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50/80 transition-colors"
                      >
                        <LogOut className="h-4 w-4 mr-3 text-red-500" />Sign Out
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
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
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
                  const isActive = currentPath === item.href || (item.href === '/support' && currentPath.startsWith('/support'));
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
                      {isReadOnly && <Eye className="h-3 w-3 ml-1 text-gray-400" title="Lecture seule" />}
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

const SupportIndex = () => {
  // CORRECTION: Extraire toutes les props en une seule fois
  const { tickets: initialTickets, flash, administrators, auth } = usePage().props;

  // Vérifier si l'utilisateur est un admin - plusieurs façons possibles
  const isAdmin = auth?.user?.role === 'admin' ||
                  auth?.user?.is_admin === true ||
                  auth?.user?.user_type === 'admin' ||
                  auth?.user?.type === 'admin';

  const [activeView, setActiveView] = useState('list'); // 'list' ou 'chat'
  const [tickets, setTickets] = useState(initialTickets || []);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  // Formulaire nouveau ticket (seulement pour les utilisateurs)
  const { data: newTicketData, setData: setNewTicketData, post: postNewTicket, processing: creatingTicket, reset: resetNewTicket } = useForm({
    title: '',
    description: '',
    priority: 'medium',
    category: 'general',
    assigned_to: 'admin_system' // destination automatique
  });

  // Formulaire nouveau message (pour tous)
  const { data: messageData, setData: setMessageData, post: postMessage, processing: sendingMessage, reset: resetMessage } = useForm({
    message: ''
  });

  // Formulaire changement de statut (seulement pour les admins)
  const { data: statusData, setData: setStatusData, put: putStatus, processing: updatingStatus } = useForm({
    status: '',
    assigned_to: ''
  });

  const statusConfig = {
    open: { label: 'Ouvert', color: 'bg-red-100 text-red-800', icon: AlertCircle },
    in_progress: { label: 'En cours', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    resolved: { label: 'Résolu', color: 'bg-green-100 text-green-800', icon: CheckCircle }
  };

  const priorityConfig = {
    low: { label: 'Faible', color: 'bg-gray-100 text-gray-800' },
    medium: { label: 'Moyen', color: 'bg-blue-100 text-blue-800' },
    high: { label: 'Élevé', color: 'bg-red-100 text-red-800' }
  };

  const categoryConfig = {
    general: 'Général',
    connexion: 'Connexion',
    performance: 'Performance',
    access: 'Accès',
    bug: 'Bug',
    feature: 'Fonctionnalité'
  };

  const adminRoleConfig = {
    admin_system: { label: 'Admin Système', color: 'bg-red-500 text-white' },
    support_technique: { label: 'Support Technique', color: 'bg-blue-500 text-white' }
  };

  // Filtrage des tickets
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleCreateTicket = (e) => {
    e.preventDefault();

    // Empêcher strictement les admins de créer des tickets
    if (isAdmin) {
      alert('Les administrateurs ne peuvent pas créer de nouveaux tickets.');
      return;
    }

    if (!newTicketData.title.trim() || !newTicketData.description.trim()) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    postNewTicket('/support/tickets', {
      onSuccess: (page) => {
        const createdTicket = page.props.ticket;
        if (createdTicket) {
          setTickets(prevTickets => [createdTicket, ...prevTickets]);
        }
        resetNewTicket();
        setShowNewTicketForm(false);
      },
      onError: (errors) => {
        console.error('Erreur lors de la création du ticket:', errors);
      }
    });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageData.message.trim() || !selectedTicket) return;

    postMessage(`/support/tickets/${selectedTicket.id}/messages`, {
      onSuccess: () => {
        resetMessage();
        router.visit(`/support/tickets/${selectedTicket.id}`, {
          preserveScroll: true,
          only: ['ticket'],
          onSuccess: (page) => {
            // Mettre à jour le ticket sélectionné avec les nouvelles données
            if (page.props.ticket) {
              setSelectedTicket(page.props.ticket);
              // Mettre à jour aussi dans la liste
              setTickets(prevTickets =>
                prevTickets.map(t =>
                  t.id === page.props.ticket.id ? page.props.ticket : t
                )
              );
            }
          }
        });
      }
    });
  };

  const handleUpdateStatus = (newStatus, newAssignedTo = null) => {
    if (!isAdmin || !selectedTicket) return;

    const updateData = { status: newStatus };
    if (newAssignedTo) updateData.assigned_to = newAssignedTo;

    putStatus(`/support/tickets/${selectedTicket.id}`, {
      data: updateData,
      onSuccess: (page) => {
        if (page.props.ticket) {
          setSelectedTicket(page.props.ticket);
          setTickets(prevTickets =>
            prevTickets.map(t =>
              t.id === page.props.ticket.id ? page.props.ticket : t
            )
          );
        }
      }
    });
  };

  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setActiveView('chat');
    router.visit(`/support/tickets/${ticket.id}`, { preserveScroll: true });
  };

  return (
    <>
      <Head title="Support Technique" />
      <Navbar /> {/* Utiliser le composant défini localement */}

      <div className="bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between h-16">
            <div className="flex items-center space-x-4">
              {activeView === 'chat' && (
                <button
                  onClick={() => { setActiveView('list'); setSelectedTicket(null); }}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50/80 rounded-xl transition-all duration-200 lg:hidden"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {isAdmin ? 'Gestion des Tickets' : 'Tickets de Support'}
                </h1>
                <p className="mt-1 text-gray-600 text-sm">
                  {isAdmin
                    ? 'Consultez et gérez tous les tickets de support'
                    : 'Suivez et gérez vos tickets de support facilement'
                  }
                </p>
              </div>
            </div>

            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              {isAdmin ? (
                <div className="text-sm text-gray-500 italic">
                  Mode consultation uniquement
                </div>
              ) : (
                <button
                  onClick={() => setShowNewTicketForm(true)}
                  className="inline-flex items-center px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau Ticket
                </button>
              )}
            </div>

          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex space-x-8">
            {/* Sidebar - Liste des tickets */}
            <div className={`w-full lg:w-1/3 ${activeView === 'chat' ? 'hidden lg:block' : ''}`}>
              {/* Filtres */}
              <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/60 p-4 mb-6">
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Rechercher..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                    >
                      <option value="all">Tous statuts</option>
                      <option value="open">Ouvert</option>
                      <option value="in_progress">En cours</option>
                      <option value="resolved">Résolu</option>
                    </select>

                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                    >
                      <option value="all">Toutes priorités</option>
                      <option value="high">Élevée</option>
                      <option value="medium">Moyenne</option>
                      <option value="low">Faible</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Liste des tickets */}
              <div className="space-y-3">
                {filteredTickets.length > 0 ? (
                  filteredTickets.map(ticket => {
                    const StatusIcon = statusConfig[ticket.status]?.icon || AlertCircle;
                    return (
                      <div
                        key={ticket.id}
                        onClick={() => handleSelectTicket(ticket)}
                        className={`bg-white/90 backdrop-blur-lg rounded-2xl border-2 p-4 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-gray-900/10 ${
                          selectedTicket?.id === ticket.id
                            ? 'border-blue-500 shadow-lg shadow-blue-500/20'
                            : 'border-gray-200/60 hover:border-gray-300/60'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900 text-sm truncate pr-2">
                            #{ticket.id} - {ticket.title}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig[ticket.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                            {statusConfig[ticket.status]?.label || 'Inconnu'}
                          </span>
                        </div>

                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                          {ticket.description}
                        </p>

                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center space-x-2">
                            <User className="h-3 w-3" />
                            <span>{ticket.user?.name || ticket.user?.username || 'Utilisateur'}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <span className={`px-2 py-1 rounded-full ${priorityConfig[ticket.priority]?.color || 'bg-gray-100 text-gray-800'}`}>
                              {priorityConfig[ticket.priority]?.label || 'Inconnu'}
                            </span>
                          </div>
                        </div>

                        {isAdmin && (
                          <div className="mt-2 pt-2 border-t border-gray-200/60">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">Assigné à:</span>
                              <span className={`px-2 py-1 rounded-full ${adminRoleConfig[ticket.assigned_to]?.color || 'bg-gray-100 text-gray-800'}`}>
                                {adminRoleConfig[ticket.assigned_to]?.label || 'Admin Système'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="bg-white/90 backdrop-blur-lg rounded-2xl border border-gray-200/60 p-8 text-center">
                    <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Aucun ticket trouvé</p>
                  </div>
                )}
              </div>
            </div>

            {/* Zone principale - Détail du ticket */}
            <div className={`flex-1 ${activeView === 'list' ? 'hidden lg:block' : ''}`}>
              {selectedTicket ? (
                <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/60">
                  {/* En-tête du ticket */}
                  <div className="p-6 border-b border-gray-200/60">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                          Ticket #{selectedTicket.id} - {selectedTicket.title}
                        </h2>
                        <p className="text-gray-600">{selectedTicket.description}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[selectedTicket.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                          {statusConfig[selectedTicket.status]?.label || 'Inconnu'}
                        </span>
                        {/* Actions admin pour changer le statut */}
                        {isAdmin && (
                          <div className="flex space-x-1">
                            {selectedTicket.status !== 'in_progress' && (
                              <button
                                onClick={() => handleUpdateStatus('in_progress')}
                                disabled={updatingStatus}
                                className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded-lg transition-all duration-200 disabled:opacity-50"
                              >
                                Prendre en charge
                              </button>
                            )}
                            {selectedTicket.status !== 'resolved' && (
                              <button
                                onClick={() => handleUpdateStatus('resolved')}
                                disabled={updatingStatus}
                                className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg transition-all duration-200 disabled:opacity-50"
                              >
                                Résoudre
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span>{selectedTicket.user?.name || selectedTicket.user?.username || 'Utilisateur'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(selectedTicket.created_at).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Tag className="h-4 w-4" />
                        <span>{categoryConfig[selectedTicket.category] || selectedTicket.category}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${priorityConfig[selectedTicket.priority]?.color || 'bg-gray-100 text-gray-800'}`}>
                        Priorité: {priorityConfig[selectedTicket.priority]?.label || 'Inconnu'}
                      </span>
                      {isAdmin && (
                        <span className={`px-2 py-1 rounded-full text-xs ${adminRoleConfig[selectedTicket.assigned_to]?.color || 'bg-gray-100 text-gray-800'}`}>
                          Assigné: {adminRoleConfig[selectedTicket.assigned_to]?.label || 'Admin Système'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Conversation
                      {isAdmin && <span className="text-sm font-normal text-gray-500 ml-2">(Vue administrateur)</span>}
                    </h3>

                    <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                      {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                        selectedTicket.messages.map(message => (
                          <div key={message.id} className={`flex ${message.is_admin ? 'justify-start' : 'justify-end'}`}>
                            <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                              message.is_admin
                                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white'
                                : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                            }`}>
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="font-medium text-sm">
                                  {message.is_admin
                                    ? (message.user?.name || 'Admin')
                                    : (message.user?.name || message.user?.username || 'Utilisateur')
                                  }
                                </span>
                                {message.is_admin && (
                                  <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-medium">
                                    Admin
                                  </span>
                                )}
                                <span className="text-xs opacity-75">
                                  {new Date(message.created_at).toLocaleTimeString('fr-FR', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    day: '2-digit',
                                    month: '2-digit'
                                  })}
                                </span>
                              </div>
                              <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-gray-500 py-8">
                          <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p>Aucun message pour l'instant</p>
                        </div>
                      )}
                    </div>

                    {/* Zone de saisie - Seulement pour les utilisateurs normaux */}
                    {!isAdmin ? (
                      <div className="border-t border-gray-200/60 pt-4">
                        <form onSubmit={handleSendMessage} className="flex space-x-3">
                          <input
                            type="text"
                            value={messageData.message}
                            onChange={(e) => setMessageData('message', e.target.value)}
                            placeholder="Tapez votre message..."
                            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                            disabled={sendingMessage}
                          />
                          <button
                            type="submit"
                            disabled={sendingMessage || !messageData.message.trim()}
                            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div className="border-t border-gray-200/60 pt-4">
                        <div className="text-center text-gray-500 py-4">
                          <MessageCircle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-sm">Mode consultation - Les administrateurs ne peuvent pas répondre depuis cette interface</p>
                          <p className="text-xs text-gray-400 mt-1">Utilisez la vue détaillée du ticket pour répondre</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/60 p-12 text-center">
                  <MessageCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                    Sélectionnez un ticket
                  </h3>
                  <p className="text-gray-600">
                    {isAdmin
                      ? "Choisissez un ticket dans la liste pour consulter les détails et répondre."
                      : "Choisissez un ticket dans la liste pour voir les détails et la conversation."
                    }
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal nouveau ticket - Seulement pour les utilisateurs */}
         {showNewTicketForm && !isAdmin && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl w-full max-w-2xl mx-4 border border-gray-200/60">
      <form onSubmit={handleCreateTicket}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200/60">
          <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Nouveau Ticket de Support
          </h3>
          <button
            type="button"
            onClick={() => setShowNewTicketForm(false)}
            className="text-gray-600 hover:text-gray-900 transition-all duration-200 p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Corps du formulaire */}
        <div className="p-6 space-y-4">
          {/* Titre */}
          <input
            type="text"
            placeholder="Titre du ticket"
            value={newTicketData.title}
            onChange={(e) => setNewTicketData('title', e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
            required
          />

          {/* Description */}
          <textarea
            placeholder="Description détaillée du problème"
            value={newTicketData.description}
            onChange={(e) => setNewTicketData('description', e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
            rows={4}
            required
          />

          {/* Priorité et catégorie */}
          <div className="grid grid-cols-2 gap-3">
            <select
              value={newTicketData.priority}
              onChange={(e) => setNewTicketData('priority', e.target.value)}
              className="px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
            >
              <option value="low">Priorité Faible</option>
              <option value="medium">Priorité Moyenne</option>
              <option value="high">Priorité Élevée</option>
            </select>
            <select
              value={newTicketData.category}
              onChange={(e) => setNewTicketData('category', e.target.value)}
              className="px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
            >
              <option value="general">Général</option>
              <option value="connexion">Problème de Connexion</option>
              <option value="performance">Performance</option>
              <option value="access">Problème d'Accès</option>
              <option value="bug">Rapport de Bug</option>
              <option value="feature">Demande de Fonctionnalité</option>
            </select>
          </div>

          {/* Assignation à un admin système */}
          <div className="grid grid-cols-1 gap-3">
            <label className="text-sm font-medium text-gray-700">Assigner à un administrateur système</label>
            <select
              value={newTicketData.assigned_to}
              onChange={(e) => setNewTicketData('assigned_to', e.target.value)}
              className="w-full px-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
              required
            >
              <option value="">-- Sélectionner un Administrateur Systéme --</option>
              {administrators && administrators.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer avec boutons */}
        <div className="flex justify-end p-6 border-t border-gray-200/60 space-x-3">
          <button
            type="button"
            onClick={() => setShowNewTicketForm(false)}
            className="px-6 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={creatingTicket}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creatingTicket ? 'Création...' : 'Créer Ticket'}
          </button>
        </div>
      </form>
    </div>
  </div>
)}


      </div>
    </>
  );
};

export default SupportIndex;
