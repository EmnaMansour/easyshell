import React, { useState, useRef, useEffect } from 'react';
import { Head, useForm, router, usePage, Link } from '@inertiajs/react';
import {
  ArrowLeft,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  Send,
  User,
  Calendar,
  Tag,
  Shield,
  Bot,
  Sparkles,
  Zap,
  MessageSquare,
  Home,
  Server,
  Users,
  Bell,
  Menu,
  X,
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
    { name: 'Users', href: '/users', icon: Users, requiredPermission: 'users' },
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

const Show = () => {
  const { ticket, auth } = usePage().props;
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatbotMessages, setChatbotMessages] = useState([
    {
      id: 'welcome',
      message: "Bonjour ! Je suis votre assistant intelligent. Je peux vous aider à résoudre des problèmes techniques courants ou vous donner des suggestions pour votre ticket.",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const messagesEndRef = useRef(null);
  const chatbotEndRef = useRef(null);

  // Vérifier si l'utilisateur est un admin
  const isAdmin = auth?.user?.role === 'admin' || auth?.user?.is_admin;

  // Formulaire nouveau message - Disponible pour tous
  const { data: messageData, setData: setMessageData, post: postMessage, processing: sendingMessage, reset: resetMessage } = useForm({
    message: ''
  });

  // Formulaire chatbot
  const { data: chatbotData, setData: setChatbotData, processing: chatbotProcessing } = useForm({
    message: ''
  });

  // Formulaire changement de statut / assignation - Seulement pour les admins
  const { data: ticketData, setData: setTicketData, put: putTicket, processing: updatingTicket } = useForm({
    status: ticket.status,
    assigned_to: ticket.assigned_to || 'admin_system',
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

  // Réponses automatiques du chatbot
  const getBotResponse = (userMessage) => {
    const message = userMessage.toLowerCase();

    if (message.includes('connexion') || message.includes('login')) {
      return "Pour les problèmes de connexion, essayez ces étapes :\n\n1. Vérifiez vos identifiants\n2. Effacez le cache de votre navigateur\n3. Essayez un autre navigateur\n4. Vérifiez votre connexion internet\n\nSi le problème persiste, l'équipe technique pourra vous aider davantage.";
    }

    if (message.includes('mot de passe')) {
      return "Pour réinitialiser votre mot de passe :\n\n1. Allez sur la page de connexion\n2. Cliquez sur 'Mot de passe oublié'\n3. Entrez votre email\n4. Suivez les instructions reçues par email\n\nSi vous ne recevez pas l'email, vérifiez vos spams ou contactez l'administrateur.";
    }

    if (message.includes('lent') || message.includes('performance')) {
      return "Pour améliorer les performances :\n\n1. Fermez les onglets inutiles\n2. Redémarrez votre navigateur\n3. Vérifiez votre connexion internet\n4. Désactivez temporairement les extensions\n\nCes étapes résolvent souvent les problèmes de lenteur.";
    }

    if (message.includes('bug') || message.includes('erreur')) {
      return "Pour signaler un bug efficacement :\n\n1. Décrivez précisément le problème\n2. Indiquez les étapes pour le reproduire\n3. Mentionnez votre navigateur et OS\n4. Ajoutez une capture d'écran si possible\n\nCela aidera l'équipe à résoudre rapidement le problème.";
    }

    if (message.includes('merci') || message.includes('ça marche')) {
      return "Parfait ! Je suis ravi d'avoir pu vous aider. N'hésitez pas à me poser d'autres questions si nécessaire. L'équipe de support reste également disponible pour vous accompagner. 😊";
    }

    if (message.includes('bonjour') || message.includes('salut')) {
      return "Bonjour ! Je suis là pour vous aider avec votre ticket. Pouvez-vous me décrire votre problème ? Je peux vous donner des solutions rapides ou des conseils pour accélérer la résolution.";
    }

    return "Je comprends votre demande. Voici quelques suggestions générales :\n\n• Vérifiez si le problème persiste après un rafraîchissement de page\n• Consultez la documentation d'aide\n• L'équipe de support examinera votre ticket en détail\n\nAvez-vous essayé de redémarrer l'application ?";
  };

  // Scroll automatique vers le bas
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ticket.messages]);

  useEffect(() => {
    if (chatbotEndRef.current && showChatbot) {
      chatbotEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatbotMessages, showChatbot]);

  // Envoi d'un message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageData.message.trim()) return;

    postMessage(`/support/tickets/${ticket.id}/messages`, {
      onSuccess: () => {
        resetMessage();
        router.reload();
      }
    });
  };

  // Envoi d'un message au chatbot
  const handleChatbotMessage = (e) => {
    e.preventDefault();
    if (!chatbotData.message.trim()) return;

    const userMessage = {
      id: Date.now(),
      message: chatbotData.message,
      isBot: false,
      timestamp: new Date()
    };

    setChatbotMessages(prev => [...prev, userMessage]);
    setChatbotData('message', '');

    // Simuler une réponse du bot avec un délai
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        message: getBotResponse(userMessage.message),
        isBot: true,
        timestamp: new Date()
      };
      setChatbotMessages(prev => [...prev, botResponse]);
    }, 1000);
  };

  // Changement de statut - Seulement pour les admins
  const handleStatusChange = (newStatus) => {
    if (!isAdmin) return;

    setTicketData('status', newStatus);
    putTicket(`/support/tickets/${ticket.id}`, {
      data: { status: newStatus, assigned_to: ticketData.assigned_to },
      onSuccess: () => {
        router.reload();
      }
    });
  };

  // Changement d'assignation - Seulement pour les admins
  const handleAssignmentChange = (newAssignedTo) => {
    if (!isAdmin) return;

    setTicketData('assigned_to', newAssignedTo);
    putTicket(`/support/tickets/${ticket.id}`, {
      data: { status: ticketData.status, assigned_to: newAssignedTo },
      onSuccess: () => {
        router.reload();
      }
    });
  };

  const StatusIcon = statusConfig[ticket.status]?.icon || AlertCircle;

  // Vérification de sécurité - Si pas d'auth, afficher un message d'erreur
  if (!auth || !auth.user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-lg max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Erreur d'authentification</h2>
            <p className="text-gray-600 mb-4">
              Vous devez être connecté pour accéder à cette page.
            </p>
            <button
              onClick={() => router.visit('/login')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Se connecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head title={`Ticket #${ticket.id} - ${ticket.title}`} />
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.visit('/support')}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white/60 rounded-xl transition-all duration-200"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Ticket #{ticket.id}
                </h1>
                <p className="text-sm md:text-base text-gray-600">{ticket.title}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {/* Bouton Chatbot */}
              {!isAdmin && (
                <button
                  onClick={() => setShowChatbot(!showChatbot)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 shadow-lg ${
                    showChatbot
                      ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-purple-500/30'
                      : 'bg-white/90 text-gray-700 hover:bg-white shadow-gray-900/10 hover:shadow-gray-900/20'
                  }`}
                >
                  <Bot className="h-4 w-4" />
                  <span className="text-sm">{showChatbot ? 'Fermer Assistant' : 'Assistant IA'}</span>
                  {!showChatbot && <Sparkles className="h-3 w-3 text-purple-500" />}
                </button>
              )}

              {/* Indicateur admin */}
              {isAdmin && (
                <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-xl border border-purple-200">
                  <Shield className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">Mode Admin</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Messages */}
            <div className={`${showChatbot ? 'lg:col-span-2' : 'lg:col-span-2'}`}>
              <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/60">
                {/* En-tête du ticket */}
                <div className="p-6 border-b border-gray-200/60">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                        Ticket #{ticket.id} - {ticket.title}
                      </h2>
                      <p className="text-gray-600">{ticket.description}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[ticket.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                        {statusConfig[ticket.status]?.label || 'Inconnu'}
                      </span>
                      {/* Actions admin pour changer le statut */}
                      {isAdmin && (
                        <div className="flex space-x-1">
                          {ticket.status !== 'in_progress' && (
                            <button
                              onClick={() => handleStatusChange('in_progress')}
                              disabled={updatingTicket}
                              className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded-lg transition-all duration-200 disabled:opacity-50"
                            >
                              Prendre en charge
                            </button>
                          )}
                          {ticket.status !== 'resolved' && (
                            <button
                              onClick={() => handleStatusChange('resolved')}
                              disabled={updatingTicket}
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
                      <span>{ticket.user?.name || ticket.user?.username || 'Utilisateur'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(ticket.created_at).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Tag className="h-4 w-4" />
                      <span>{categoryConfig[ticket.category] || ticket.category}</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${priorityConfig[ticket.priority]?.color || 'bg-gray-100 text-gray-800'}`}>
                      Priorité: {priorityConfig[ticket.priority]?.label || 'Inconnu'}
                    </span>
                    {isAdmin && (
                      <span className={`px-2 py-1 rounded-full text-xs ${adminRoleConfig[ticket.assigned_to]?.color || 'bg-gray-100 text-gray-800'}`}>
                        Assigné: {adminRoleConfig[ticket.assigned_to]?.label || 'Admin Système'}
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
                    {ticket.messages && ticket.messages.length > 0 ? (
                      ticket.messages.map(message => (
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
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Zone de saisie */}
                  <div className="border-t border-gray-200/60 pt-4">
                    {!isAdmin ? (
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
                    ) : (
                      <div className="text-center text-gray-500 py-4">
                        <MessageCircle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-sm">Mode consultation - Les administrateurs peuvent répondre via ce formulaire</p>
                        <form onSubmit={handleSendMessage} className="flex space-x-3 mt-4">
                          <input
                            type="text"
                            value={messageData.message}
                            onChange={(e) => setMessageData('message', e.target.value)}
                            placeholder="Répondre en tant qu'administrateur..."
                            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                            disabled={sendingMessage}
                          />
                          <button
                            type="submit"
                            disabled={sendingMessage || !messageData.message.trim()}
                            className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Chatbot Modal/Panel */}
              {showChatbot && !isAdmin && (
                <div className="mt-6 bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/60">
                  <div className="p-4 border-b border-gray-200/60 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-t-2xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                          <Bot className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">Assistant IA</h3>
                          <p className="text-sm text-purple-100">Solutions instantanées</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-purple-100 text-xs">En ligne</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-80 overflow-y-auto p-4 space-y-4">
                    {chatbotMessages.map((message) => (
                      <div key={message.id} className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-xs px-4 py-3 rounded-2xl ${
                          message.isBot
                            ? 'bg-gradient-to-r from-purple-100 to-indigo-100 text-gray-800 border border-purple-200'
                            : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                        }`}>
                          <div className="flex items-center space-x-2 mb-1">
                            {message.isBot && <Bot className="h-3 w-3 text-purple-600" />}
                            <span className="text-xs font-medium">
                              {message.isBot ? 'Assistant IA' : 'Vous'}
                            </span>
                            <span className="text-xs opacity-70">
                              {message.timestamp.toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                        </div>
                      </div>
                    ))}
                    <div ref={chatbotEndRef} />
                  </div>

                  <div className="p-4 border-t border-gray-200/60">
                    <form onSubmit={handleChatbotMessage} className="flex space-x-3">
                      <input
                        type="text"
                        value={chatbotData.message}
                        onChange={(e) => setChatbotData('message', e.target.value)}
                        placeholder="Posez votre question à l'assistant..."
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                        disabled={chatbotProcessing}
                      />
                      <button
                        type="submit"
                        disabled={chatbotProcessing || !chatbotData.message.trim()}
                        className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {chatbotProcessing ? (
                          <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                        ) : (
                          <Zap className="h-4 w-4" />
                        )}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar info ticket */}
            <div className="lg:col-span-1">
              <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/60 p-4 md:p-6 space-y-6">
                {/* Statut avec actions admin */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-700">Statut</h3>
                    {isAdmin && (
                      <button
                        onClick={() => setShowStatusMenu(!showStatusMenu)}
                        disabled={updatingTicket}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-all duration-200 disabled:opacity-50"
                      >
                        Modifier
                      </button>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <StatusIcon className="h-4 w-4" />
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[ticket.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                      {statusConfig[ticket.status]?.label || 'Inconnu'}
                    </span>
                  </div>

                  {/* Menu changement de statut - Seulement pour les admins */}
                  {isAdmin && showStatusMenu && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-xl border border-gray-200/60">
                      <div className="space-y-2">
                        {Object.entries(statusConfig).map(([status, config]) => (
                          <button
                            key={status}
                            onClick={() => {
                              handleStatusChange(status);
                              setShowStatusMenu(false);
                            }}
                            disabled={ticket.status === status || updatingTicket}
                            className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                              ticket.status === status
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'hover:bg-white hover:shadow-sm text-gray-700'
                            }`}
                          >
                            <config.icon className="h-4 w-4" />
                            <span>{config.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Priorité */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Priorité</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityConfig[ticket.priority]?.color || 'bg-gray-100 text-gray-800'}`}>
                    {priorityConfig[ticket.priority]?.label || 'Inconnu'}
                  </span>
                </div>

                {/* Catégorie */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Catégorie</h3>
                  <div className="flex items-center space-x-2">
                    <Tag className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{categoryConfig[ticket.category] || ticket.category}</span>
                  </div>
                </div>

                {/* Créé par */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Créé par</h3>
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{ticket.user?.name || ticket.user?.username || 'Utilisateur inconnu'}</span>
                  </div>
                </div>

                {/* Assigné à */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Assigné à</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${adminRoleConfig[ticket.assigned_to]?.color || 'bg-gray-100 text-gray-800'}`}>
                    {adminRoleConfig[ticket.assigned_to]?.label || 'Admin Système'}
                  </span>

                  {/* Changement d'assignation - Seulement pour les admins */}
                  {isAdmin && (
                    <div className="mt-3">
                      <select
                        value={ticketData.assigned_to}
                        onChange={(e) => handleAssignmentChange(e.target.value)}
                        disabled={updatingTicket}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200 disabled:opacity-50"
                      >
                        {Object.entries(adminRoleConfig).map(([key, config]) => (
                          <option key={key} value={key}>
                            {config.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Date de création */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Créé le</h3>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">
                      {new Date(ticket.created_at).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                {/* Actions admin supplémentaires */}
                {isAdmin && (
                  <div className="pt-4 border-t border-gray-200/60">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Actions Admin</h3>
                    <div className="space-y-2">
                      {ticket.status !== 'in_progress' && (
                        <button
                          onClick={() => handleStatusChange('in_progress')}
                          disabled={updatingTicket}
                          className="w-full px-3 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50"
                        >
                          {updatingTicket ? 'Mise à jour...' : 'Prendre en charge'}
                        </button>
                      )}
                      {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                        <button
                          onClick={() => handleStatusChange('resolved')}
                          disabled={updatingTicket}
                          className="w-full px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50"
                        >
                          {updatingTicket ? 'Mise à jour...' : 'Marquer comme résolu'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Suggestions IA - Seulement pour les utilisateurs */}
                {!isAdmin && (
                  <div className="pt-4 border-t border-gray-200/60">
                    <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center space-x-2">
                      <Sparkles className="h-4 w-4 text-purple-500" />
                      <span>Suggestions IA</span>
                    </h3>
                    <div className="space-y-2">
                      <button
                        onClick={() => {
                          setShowChatbot(true);
                          setChatbotMessages(prev => [...prev, {
                            id: Date.now(),
                            message: `Je rencontre un problème de type "${categoryConfig[ticket.category] || ticket.category}" avec une priorité ${priorityConfig[ticket.priority]?.label.toLowerCase() || 'moyenne'}. Pouvez-vous m'aider ?`,
                            isBot: false,
                            timestamp: new Date()
                          }]);
                          setTimeout(() => {
                            setChatbotMessages(prev => [...prev, {
                              id: Date.now() + 1,
                              message: getBotResponse(`${ticket.category} ${ticket.priority} ${ticket.title}`),
                              isBot: true,
                              timestamp: new Date()
                            }]);
                          }, 1000);
                        }}
                        className="w-full px-3 py-2 bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-700 hover:from-purple-200 hover:to-indigo-200 rounded-lg text-sm font-medium transition-all duration-200 border border-purple-200"
                      >
                        <div className="flex items-center space-x-2">
                          <Bot className="h-4 w-4" />
                          <span>Obtenir de l'aide automatique</span>
                        </div>
                      </button>
                      <button
                        onClick={() => setShowChatbot(true)}
                        className="w-full px-3 py-2 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 hover:from-blue-200 hover:to-indigo-200 rounded-lg text-sm font-medium transition-all duration-200 border border-blue-200"
                      >
                        <div className="flex items-center space-x-2">
                          <MessageSquare className="h-4 w-4" />
                          <span>Discuter avec l'assistant</span>
                        </div>
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default Show;
