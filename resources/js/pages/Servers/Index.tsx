import React, { useState, useRef, useEffect } from 'react'
import { usePage, useForm, router } from '@inertiajs/react'
import {
  ServerIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  CheckIcon,
  XIcon,
  TerminalIcon,
  WifiIcon,
  WifiOffIcon,
  AlertCircleIcon,
  SearchIcon,
  FilterIcon,
  RefreshCwIcon,
  MonitorIcon,
  ShieldIcon,
  KeyIcon,
  EyeIcon,
  EyeOffIcon,
  CopyIcon,
  PlayIcon,
  DatabaseIcon,
  ActivityIcon,
  ClockIcon,
  Loader2,
  MaximizeIcon,
  MinimizeIcon,
  SendIcon
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import Terminal from '@/components/Terminal'

interface Server {
  id: string
  name: string
  host: string
  port: number
  username: string
  authType: 'password' | 'key'
  status: 'online' | 'offline' | 'unknown'
  description?: string
  createdBy: string
  createdAt: string
}

interface PageProps {
  servers: Server[]
  currentUser: { id: string, username: string, role: string }
  permissions: { create: boolean, edit: boolean, delete: boolean, test: boolean }
  flash: { success?: string, error?: string }
  [key: string]: unknown
}

const ServerManagement: React.FC = () => {
  // Récupération des données depuis Laravel via Inertia
const { servers, currentUser, permissions, flash = {} } = usePage<PageProps>().props

  // État local pour l'interface
  const [isAdding, setIsAdding] = useState(false)
  const [isEditing, setIsEditing] = useState<string | null>(null)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<boolean | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline' | 'unknown'>('all')

  // Terminal state - Simplifié
  const [activeTerminal, setActiveTerminal] = useState<string | null>(null)
  const [isTerminalMaximized, setIsTerminalMaximized] = useState(false)

  // État pour les notifications
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null)

  // Formulaire Inertia pour création/modification
  const { data, setData, post, put, processing, errors, reset } = useForm({
    name: '',
    host: '',
    port: 22,
    username: '',
    password: '',
    authType: 'password' as 'password' | 'key',
    privateKey: '',
    description: ''
  })

  // Fonction pour afficher les notifications
  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  // Gestion des notifications flash
  useEffect(() => {
  if (flash && flash.success) {
    showNotification('success', flash.success)
  }
  if (flash && flash.error) {
    showNotification('error', flash.error)
  }
}, [flash])

  const resetForm = () => {
    reset()
    setTestResult(null)
    setShowPassword(false)
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setData(name as any, name === 'port' ? parseInt(value) || 22 : value)
  }

  // Fonction de validation côté client
  const validateForm = () => {
    const newErrors: any = {}

    if (!data.name.trim()) {
      newErrors.name = 'Le nom du serveur est requis'
    }

    if (!data.host.trim()) {
      newErrors.host = 'L\'adresse IP/Host est requise'
    } else {
      // Validation basique IP/hostname
      const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^[a-zA-Z0-9.-]+$/
      if (!ipRegex.test(data.host)) {
        newErrors.host = 'Format d\'adresse invalide'
      }
    }

    if (!data.port || data.port < 1 || data.port > 65535) {
      newErrors.port = 'Le port doit être entre 1 et 65535'
    }

    if (!data.username.trim()) {
      newErrors.username = 'Le nom d\'utilisateur est requis'
    }

    if (data.authType === 'password' && !data.password && !isEditing) {
      newErrors.password = 'Le mot de passe est requis'
    }

    if (data.authType === 'key' && !data.privateKey && !isEditing) {
      newErrors.privateKey = 'La clé privée SSH est requise'
    }

    return newErrors
  }

  const handleTestConnection = async (serverId?: string) => {
    setIsTesting(true)
    setTestResult(null)

    try {
      let url;
      let body = {};

      if (serverId) {
        // Testing existing server
        url = `/servers/${serverId}/test`;
      } else if (isEditing) {
        // Testing server being edited
        url = `/servers/${isEditing}/test`;
      } else {
        // Testing new server data
        url = '/servers/test';
        body = {
          host: data.host,
          port: data.port,
          username: data.username,
          password: data.password,
          authType: data.authType,
          privateKey: data.privateKey
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify(body)
      })

      const result = await response.json()
      setTestResult(result.success)

      if (result.success) {
        showNotification('success', 'Connexion réussie !')
        // Rafraîchir les données des serveurs
        router.reload({ only: ['servers'] })
      } else {
        showNotification('error', `Connexion échouée: ${result.message}`)
      }
    } catch (error) {
      console.error('Erreur lors du test:', error)
      setTestResult(false)
      showNotification('error', 'Erreur lors du test de connexion')
    } finally {
      setIsTesting(false)
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (processing) return; // prevent double submit

    const clientErrors = validateForm();
    if (Object.keys(clientErrors).length > 0) {
      showNotification('error', 'Veuillez corriger les erreurs dans le formulaire');
      return;
    }

   if (isEditing) {
  put(`/servers/${isEditing}`, {
    onSuccess: () => {
      setIsEditing(null);
      setIsAdding(false);
      resetForm();
      showNotification('success', 'Serveur mis à jour avec succès');
    },
    onError: (errors) => {
      showNotification('error', 'Erreur lors de la mise à jour');
    },
  });
} else {
  post('/servers', {
    onSuccess: () => {
      setIsAdding(false);
      resetForm();
      showNotification('success', 'Serveur créé avec succès');
    },
    onError: (errors) => {
      showNotification('error', 'Erreur lors de la création');
    },
  });
}

  };

  const handleEdit = (serverId: string) => {
    const server = servers.find((s) => s.id === serverId)
    if (!server) return

    setData({
      name: server.name,
      host: server.host,
      port: server.port,
      username: server.username,
      password: '',
      authType: server.authType,
      privateKey: '',
      description: server.description || ''
    })
    setIsEditing(serverId)
    setIsAdding(true)
  }

  const handleDelete = async (serverId: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce serveur ?')) return;

    router.post(
      `/servers/${serverId}`,
      { _method: 'DELETE' },
      {
        onSuccess: () => {
          if (activeTerminal === serverId) setActiveTerminal(null);
          showNotification('success', 'Serveur supprimé avec succès');
        },
        onError: () => {
          showNotification('error', 'Erreur lors de la suppression');
        },
      }
    );
  }

  // Terminal functions - Simplifiées
  const openTerminal = (serverId: string) => {
    setActiveTerminal(serverId)
  }

  const closeTerminal = () => {
    setActiveTerminal(null)
    setIsTerminalMaximized(false)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      showNotification('info', 'Copié dans le presse-papiers')
    }).catch(() => {
      showNotification('error', 'Erreur lors de la copie')
    })
  }

  // Filter servers
  const filteredServers = servers.filter(server => {
    const matchesSearch = server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         server.host.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         server.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (server.description && server.description.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || server.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Stats
  const serverStats = {
    total: servers.length,
    online: servers.filter(s => s.status === 'online').length,
    offline: servers.filter(s => s.status === 'offline').length,
    unknown: servers.filter(s => s.status === 'unknown').length
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <WifiIcon className="h-4 w-4 text-emerald-500" />
      case 'offline': return <WifiOffIcon className="h-4 w-4 text-red-500" />
      default: return <AlertCircleIcon className="h-4 w-4 text-amber-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'offline': return 'bg-red-50 text-red-700 border-red-200'
      default: return 'bg-amber-50 text-amber-700 border-amber-200'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'online': return 'En ligne'
      case 'offline': return 'Hors ligne'
      default: return 'Inconnu'
    }
  }

  const activeServer = activeTerminal ? servers.find(s => s.id === activeTerminal) : null

  // Composant de notification
  const NotificationComponent = () => {
    if (!notification) return null

    const bgColor = notification.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
                    notification.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
                    'bg-blue-50 border-blue-200 text-blue-800'

    return (
      <div className={`fixed top-4 right-4 z-50 p-4 border rounded-xl shadow-lg ${bgColor}`}>
        <div className="flex items-center">
          {notification.type === 'success' && <CheckIcon className="h-5 w-5 mr-2" />}
          {notification.type === 'error' && <XIcon className="h-5 w-5 mr-2" />}
          {notification.type === 'info' && <AlertCircleIcon className="h-5 w-5 mr-2" />}
          <span>{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="ml-2 text-gray-400 hover:text-gray-600"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <Navbar currentUser={{ username: currentUser.username, role: currentUser.role }} />

      {/* Notifications */}
      <NotificationComponent />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent flex items-center">
                Gestion des Serveurs
              </h1>
              <p className="mt-2 text-gray-600">
                Gérez et surveillez votre infrastructure serveur
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <button
                onClick={() => router.reload()}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 bg-white/70 backdrop-blur-sm hover:bg-white/90 transition-all duration-200 shadow-lg"
              >
                <RefreshCwIcon className="h-4 w-4 mr-2" />
                Actualiser
              </button>
              {permissions.create && (
                <button
                  onClick={() => {
                    resetForm()
                    setIsAdding(!isAdding)
                    setIsEditing(null)
                  }}
                  disabled={processing}
                  className="inline-flex items-center px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
                >
                  {processing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : isAdding ? (
                    <>
                      <XIcon className="h-4 w-4 mr-2" />
                      Annuler
                    </>
                  ) : (
                    <>
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Ajouter Serveur
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Add/Edit Server Form */}
        {isAdding && (
          <div className="bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl shadow-xl mb-8">
            <div className="px-6 py-4 border-b border-gray-200/60">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <MonitorIcon className="h-6 w-6 mr-2 text-blue-600" />
                {isEditing ? 'Modifier le serveur' : 'Nouveau serveur'}
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Configurez les détails de connexion et d'authentification
              </p>
            </div>

            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Server Name */}
                  <div className="lg:col-span-1">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Nom du serveur *
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      value={data.name}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 ${
                        errors.name ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Serveur Production 01"
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                  </div>

                  {/* Host */}
                  <div className="lg:col-span-1">
                    <label htmlFor="host" className="block text-sm font-medium text-gray-700 mb-2">
                      Adresse IP / Host *
                    </label>
                    <input
                      type="text"
                      name="host"
                      id="host"
                      value={data.host}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 ${
                        errors.host ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="192.168.1.100"
                    />
                    {errors.host && <p className="mt-1 text-sm text-red-600">{errors.host}</p>}
                  </div>

                  {/* Port */}
                  <div className="lg:col-span-1">
                    <label htmlFor="port" className="block text-sm font-medium text-gray-700 mb-2">
                      Port SSH *
                    </label>
                    <input
                      type="number"
                      name="port"
                      id="port"
                      value={data.port}
                      onChange={handleInputChange}
                      required
                      min={1}
                      max={65535}
                      className={`w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 ${
                        errors.port ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    {errors.port && <p className="mt-1 text-sm text-red-600">{errors.port}</p>}
                  </div>

                  {/* Username */}
                  <div className="lg:col-span-1">
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                      Nom d'utilisateur *
                    </label>
                    <input
                      type="text"
                      name="username"
                      id="username"
                      value={data.username}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 ${
                        errors.username ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="root"
                    />
                    {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username}</p>}
                  </div>

                  {/* Auth Type */}
                  <div className="lg:col-span-2">
                    <label htmlFor="authType" className="block text-sm font-medium text-gray-700 mb-2">
                      Méthode d'authentification *
                    </label>
                    <select
                      id="authType"
                      name="authType"
                      value={data.authType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                    >
                      <option value="password">Authentification par mot de passe</option>
                      <option value="key">Authentification par clé SSH</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    value={data.description}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 ${
                      errors.description ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Description optionnelle du serveur..."
                  />
                  {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
                </div>

                {/* Authentication Details */}
                <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-200/60">
                  <div className="flex items-center mb-4">
                    {data.authType === 'password' ? (
                      <ShieldIcon className="h-5 w-5 text-blue-600 mr-2" />
                    ) : (
                      <KeyIcon className="h-5 w-5 text-blue-600 mr-2" />
                    )}
                    <h3 className="text-sm font-medium text-gray-900">
                      {data.authType === 'password' ? 'Authentification par mot de passe' : 'Authentification par clé SSH'}
                    </h3>
                  </div>

                  {data.authType === 'password' ? (
                    <div className="relative">
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                        Mot de passe *
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          id="password"
                          value={data.password}
                          onChange={handleInputChange}
                          required={data.authType === 'password' && !isEditing}
                          className={`w-full px-4 py-3 pr-12 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 ${
                            errors.password ? 'border-red-300' : 'border-gray-300'
                          }`}
                          placeholder="Entrez le mot de passe du serveur"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="privateKey" className="block text-sm font-medium text-gray-700 mb-2">
                        Clé privée SSH *
                      </label>
                      <textarea
                        id="privateKey"
                        name="privateKey"
                        rows={6}
                        value={data.privateKey}
                        onChange={handleInputChange}
                        required={data.authType === 'key' && !isEditing}
                        className={`w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 font-mono text-sm ${
                          errors.privateKey ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
                      />
                      {errors.privateKey && <p className="mt-1 text-sm text-red-600">{errors.privateKey}</p>}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 pt-6 border-t border-gray-200/60">
                  {permissions.test && (
                    <button
                      type="button"
                      onClick={() => handleTestConnection()}
                      disabled={isTesting || !data.host || !data.username}
                      className="inline-flex items-center px-6 py-3 border border-blue-300 rounded-xl text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 transition-all duration-200"
                    >
                      {isTesting ? (
                        <>
                          <RefreshCwIcon className="h-4 w-4 mr-2 animate-spin" />
                          Test en cours...
                        </>
                      ) : (
                        <>
                          <PlayIcon className="h-4 w-4 mr-2" />
                          Tester la connexion
                        </>
                      )}
                    </button>
                  )}

                  {testResult !== null && (
                    <div className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium ${
                      testResult
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {testResult ? (
                        <>
                          <CheckIcon className="h-5 w-5 mr-2" />
                          Connexion réussie !
                        </>
                      ) : (
                        <>
                          <XIcon className="h-5 w-5 mr-2" />
                          Connexion échouée
                        </>
                      )}
                    </div>
                  )}

                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setIsEditing(null);
                        resetForm();
                      }}
                      className="inline-flex items-center px-6 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-all duration-200"
                    >
                      Annuler
                    </button>

                    <button
                      type="submit"
                      disabled={processing}
                      className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {isEditing ? 'Mise à jour...' : 'Création...'}
                        </>
                      ) : (
                        isEditing ? 'Mettre à jour' : 'Créer Serveur'
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Search and Filter Bar */}
        <div className="bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-4 mb-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par nom, IP, ou utilisateur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
              />
            </div>
            <div className="flex items-center space-x-3">
              <FilterIcon className="h-4 w-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
              >
                <option value="all">Tous les serveurs</option>
                <option value="online">En ligne seulement</option>
                <option value="offline">Hors ligne seulement</option>
                <option value="unknown">Inconnu seulement</option>
              </select>
            </div>
          </div>
        </div>

        {/* Server List */}
        <div className="bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl shadow-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200/60">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <ActivityIcon className="h-6 w-6 mr-2 text-blue-600" />
                  Liste des serveurs
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {filteredServers.length} sur {servers.length} serveurs affichés
                </p>
              </div>
            </div>
          </div>

          {filteredServers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200/60">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Serveur</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Connexion</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Créé le</th>
                    <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white/50 divide-y divide-gray-200/60">
                  {filteredServers.map((server) => (
                    <tr key={server.id} className="hover:bg-white/80 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                            <ServerIcon className="h-5 w-5 text-white" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{server.name}</div>
                            {server.description && (
                              <div className="text-xs text-gray-500">{server.description}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 flex items-center">
                          {server.host}
                          <button
                            onClick={() => copyToClipboard(server.host)}
                            className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            title="Copier l'adresse"
                          >
                            <CopyIcon className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="text-xs text-gray-500">Port: {server.port} • User: {server.username}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(server.status)}`}>
                          {getStatusIcon(server.status)}
                          <span className="ml-2">{getStatusLabel(server.status)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          {new Intl.DateTimeFormat('fr-FR').format(new Date(server.createdAt))}
                        </div>
                        <div className="text-xs text-gray-400">Par: {server.createdBy}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {/* Terminal Button */}
                          <button
                            onClick={() => openTerminal(server.id)}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
                          >
                            <TerminalIcon className="h-4 w-4 mr-1" />
                            Terminal
                          </button>

                          {permissions.test && (
                            <button
                              onClick={() => handleTestConnection(server.id)}
                              className="p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded-lg transition-all duration-200"
                              title="Tester la connexion"
                            >
                              <PlayIcon className="h-4 w-4" />
                            </button>
                          )}

                          {permissions.edit && (
                            <button
                              onClick={() => handleEdit(server.id)}
                              disabled={processing}
                              className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all duration-200 disabled:opacity-50"
                              title="Modifier"
                            >
                              <EditIcon className="h-4 w-4" />
                            </button>
                          )}

                          {permissions.delete && (
                            <button
                              onClick={() => handleDelete(server.id)}
                              disabled={processing}
                              className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-50"
                              title="Supprimer"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <ServerIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-sm font-medium text-gray-900">
                {searchQuery || statusFilter !== 'all' ? 'Aucun serveur ne correspond à vos filtres' : 'Aucun serveur configuré'}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {searchQuery || statusFilter !== 'all'
                  ? 'Essayez d\'ajuster vos critères de recherche ou filtres pour voir plus de résultats.'
                  : 'Commencez par ajouter votre premier serveur à la console de gestion.'
                }
              </p>
              {permissions.create && !searchQuery && statusFilter === 'all' && (
                <div className="mt-6">
                  <button
                    onClick={() => {
                      resetForm()
                      setIsAdding(true)
                      setIsEditing(null)
                    }}
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Ajouter votre premier serveur
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Terminal Modal/Window */}
        {activeTerminal && activeServer && (
          <div className={`fixed ${isTerminalMaximized ? 'inset-0' : 'bottom-4 right-4 left-4'} z-50`}>
            <div className={`${isTerminalMaximized ? 'h-full' : 'h-96 max-w-6xl mx-auto'} bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden`}>
              <div className="h-full">
                <Terminal
                  serverId={activeTerminal}
                  serverName={activeServer.name}
                  serverHost={activeServer.host}
                  currentUser={currentUser}
                  onClose={closeTerminal}
                />
              </div>
            </div>

            {/* Actions du terminal */}
            <div className={`${isTerminalMaximized ? 'fixed bottom-4 right-4' : 'absolute -top-10 right-0'} flex space-x-2`}>
              <button
                onClick={() => setIsTerminalMaximized(!isTerminalMaximized)}
                className="bg-gray-800 text-white p-2 rounded hover:bg-gray-700 transition-colors"
                title={isTerminalMaximized ? "Réduire" : "Agrandir"}
              >
                {isTerminalMaximized ? <MinimizeIcon className="h-4 w-4" /> : <MaximizeIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        {/* Overlay pour le mode plein écran */}
        {activeTerminal && isTerminalMaximized && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsTerminalMaximized(false)}
          />
        )}

      </div>
    </div>
  )
}

export default ServerManagement
