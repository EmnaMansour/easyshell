import React, { useState, useEffect } from 'react';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar'; // Ajustez le chemin selon votre structure
import {
  Plus,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  Filter,
  Send,
  Paperclip,
  X,
  User,
  Calendar,
  Tag,
  ChevronDown,
  ExternalLink,
  ArrowLeft
} from 'lucide-react';

const SupportIndex = () => {
  const { tickets: initialTickets, auth, flash } = usePage().props;
  const [activeView, setActiveView] = useState('list'); // 'list' ou 'chat'
  const [tickets, setTickets] = useState(initialTickets || []);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  // Form pour nouveau ticket
  const { data: newTicketData, setData: setNewTicketData, post: postNewTicket, processing: creatingTicket, reset: resetNewTicket } = useForm({
    title: '',
    description: '',
    priority: 'medium',
    category: 'general'
  });

  // Form pour nouveau message
  const { data: messageData, setData: setMessageData, post: postMessage, processing: sendingMessage, reset: resetMessage } = useForm({
    message: ''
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

  // Filtrage des tickets
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Création d'un nouveau ticket
  const handleCreateTicket = (e) => {
    e.preventDefault();
    postNewTicket('/support/tickets', {
      onSuccess: () => {
        resetNewTicket();
        setShowNewTicketForm(false);
        // Recharger la page ou mettre à jour les tickets
        router.visit('/support', { preserveScroll: true });
      }
    });
  };

  // Envoi d'un message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageData.message.trim() || !selectedTicket) return;

    postMessage(`/support/tickets/${selectedTicket.id}/messages`, {
      onSuccess: () => {
        resetMessage();
        // Recharger le ticket pour avoir les nouveaux messages
        router.visit(`/support/tickets/${selectedTicket.id}`, {
          preserveScroll: true,
          only: ['ticket']
        });
      }
    });
  };

  // Sélection d'un ticket pour le chat
  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setActiveView('chat');
    // Optionnel : naviguer vers l'URL du ticket
    router.visit(`/support/tickets/${ticket.id}`, {
      preserveScroll: true
    });
  };

  return (
    <>
      <Head title="Support Technique" />
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/60 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                {activeView === 'chat' && (
                  <button
                    onClick={() => {
                      setActiveView('list');
                      setSelectedTicket(null);
                    }}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50/80 rounded-xl transition-all duration-200 lg:hidden"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                )}
                <MessageCircle className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Support Technique
                </h1>
              </div>
              <button
                onClick={() => setShowNewTicketForm(true)}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-2 rounded-xl flex items-center space-x-2 transition-all duration-200 shadow-lg shadow-blue-500/20"
              >
                <Plus className="h-4 w-4" />
                <span>Nouveau Ticket</span>
              </button>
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
                {filteredTickets.map(ticket => {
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
                          {ticket.title}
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
                          <span>{ticket.user?.username || 'Utilisateur'}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className={`px-2 py-1 rounded-full ${priorityConfig[ticket.priority]?.color || 'bg-gray-100 text-gray-800'}`}>
                            {priorityConfig[ticket.priority]?.label || 'Inconnu'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredTickets.length === 0 && (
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
                      <div>
                        <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                          {selectedTicket.title}
                        </h2>
                        <p className="text-gray-600">
                          {selectedTicket.description}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[selectedTicket.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                        {statusConfig[selectedTicket.status]?.label || 'Inconnu'}
                      </span>
                    </div>

                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span>{selectedTicket.user?.username || 'Utilisateur'}</span>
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
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Conversation
                    </h3>

                    <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                      {selectedTicket.messages?.map(message => (
                        <div
                          key={message.id}
                          className={`flex ${message.is_admin ? 'justify-start' : 'justify-end'}`}
                        >
                          <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                            message.is_admin
                              ? 'bg-gray-100 text-gray-900'
                              : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                          }`}>
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-sm">{message.user?.username || 'Utilisateur'}</span>
                              <span className="text-xs opacity-75">
                                {new Date(message.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-sm">{message.message}</p>
                          </div>
                        </div>
                      )) || (
                        <div className="text-center text-gray-500 py-8">
                          <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p>Aucun message pour l'instant</p>
                        </div>
                      )}
                    </div>

                    {/* Zone de saisie */}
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
                  </div>
                </div>
              ) : (
                <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/60 p-12 text-center">
                  <MessageCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                    Sélectionnez un ticket
                  </h3>
                  <p className="text-gray-600">
                    Choisissez un ticket dans la liste pour voir les détails et la conversation.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal nouveau ticket */}
        {showNewTicketForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl w-full max-w-2xl mx-4 border border-gray-200/60">
              <form onSubmit={handleCreateTicket}>
                <div className="flex items-center justify-between p-6 border-b border-gray-200/60">
                  <h3 className="text-lg font-semibold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    Nouveau Ticket de Support
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewTicketForm(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Titre du problème <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newTicketData.title}
                      onChange={(e) => setNewTicketData('title', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                      placeholder="Décrivez brièvement le problème..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description détaillée <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={newTicketData.description}
                      onChange={(e) => setNewTicketData('description', e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                      placeholder="Décrivez le problème en détail, les étapes pour le reproduire, etc..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priorité
                      </label>
                      <select
                        value={newTicketData.priority}
                        onChange={(e) => setNewTicketData('priority', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                      >
                        <option value="low">Faible</option>
                        <option value="medium">Moyen</option>
                        <option value="high">Élevé</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Catégorie
                      </label>
                      <select
                        value={newTicketData.category}
                        onChange={(e) => setNewTicketData('category', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm transition-all duration-200"
                      >
                        <option value="general">Général</option>
                        <option value="connexion">Connexion</option>
                        <option value="performance">Performance</option>
                        <option value="access">Accès</option>
                        <option value="bug">Bug</option>
                        <option value="feature">Fonctionnalité</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200/60">
                  <button
                    type="button"
                    onClick={() => setShowNewTicketForm(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-200"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={creatingTicket}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creatingTicket ? 'Création...' : 'Créer le ticket'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Messages flash */}
        {flash?.success && (
          <div className="fixed top-4 right-4 z-50">
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl shadow-lg">
              {flash.success}
            </div>
          </div>
        )}

        {flash?.error && (
          <div className="fixed top-4 right-4 z-50">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl shadow-lg">
              {flash.error}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SupportIndex;
