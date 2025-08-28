import React, { useState, useRef, useEffect } from 'react'
// import { useAuth, ROLES } from '../context/AuthContext'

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
  ActivityIcon,
  ClockIcon,
  Loader2,
  ArrowLeftIcon,
  MaximizeIcon,
  MinimizeIcon,
  SendIcon
} from 'lucide-react'
import AppLayout from '@/layouts/app-layout'
import Navbar from '@/components/Navbar'
// Mock data and contexts for demonstration
const mockServers = [
  {
    id: '1',
    name: 'Production Server',
    host: '192.168.1.100',
    port: 22,
    username: 'admin',
    authType: 'password',
    status: 'online',
    createdBy: 'user1'
  },
  {
    id: '2',
    name: 'Development Server',
    host: '192.168.1.101',
    port: 22,
    username: 'dev',
    authType: 'key',
    status: 'offline',
    createdBy: 'user1'
  },
  {
    id: '3',
    name: 'Testing Server',
    host: '192.168.1.102',
    port: 2222,
    username: 'test',
    authType: 'password',
    status: 'unknown',
    createdBy: 'user2'
  }
]

interface ServerFormData {
  name: string
  host: string
  port: number
  username: string
  password: string
  authType: 'password' | 'key'
  privateKey: string
}

interface TerminalSession {
  serverId: string
  history: { command: string; output: string; timestamp: Date }[]
  currentCommand: string
  isConnected: boolean
}

const IntegratedServerManagement: React.FC = () => {
  const [servers, setServers] = useState(mockServers)
  const [isAdding, setIsAdding] = useState(false)
  const [isEditing, setIsEditing] = useState<string | null>(null)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<boolean | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline' | 'unknown'>('all')
  const [loading, setLoading] = useState(false)

  // Terminal state
  const [activeTerminal, setActiveTerminal] = useState<string | null>(null)
  const [isTerminalMaximized, setIsTerminalMaximized] = useState(false)
  const [terminalSessions, setTerminalSessions] = useState<{[key: string]: TerminalSession}>({})
  const terminalRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState<ServerFormData>({
    name: '',
    host: '',
    port: 22,
    username: '',
    password: '',
    authType: 'password',
    privateKey: '',
  })

  const currentUser = { id: 'user1', role: 'ADMIN' }
  const isReadOnly = currentUser?.role === 'SUPPORT'

  const resetForm = () => {
    setFormData({
      name: '',
      host: '',
      port: 22,
      username: '',
      password: '',
      authType: 'password',
      privateKey: '',
    })
    setTestResult(null)
    setShowPassword(false)
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'port' ? parseInt(value) || 22 : value,
    })
  }

  const handleTestConnection = async () => {
    setIsTesting(true)
    setTestResult(null)
    // Simulate connection test
    setTimeout(() => {
      setTestResult(Math.random() > 0.3) // 70% success rate for demo
      setIsTesting(false)
    }, 2000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const serverData = {
      id: isEditing || Date.now().toString(),
      name: formData.name,
      host: formData.host,
      port: formData.port,
      username: formData.username,
      authType: formData.authType,
      status: 'unknown' as const,
      createdBy: currentUser?.id || '',
    }

    // Simulate API call
    setTimeout(() => {
      if (isEditing) {
        setServers(prev => prev.map(s => s.id === isEditing ? serverData : s))
        setIsEditing(null)
      } else {
        setServers(prev => [...prev, serverData])
      }
      setIsAdding(false)
      resetForm()
      setLoading(false)
    }, 1000)
  }

  const handleEdit = (serverId: string) => {
    const server = servers.find((s) => s.id === serverId)
    if (!server) return
    setFormData({
      name: server.name,
      host: server.host,
      port: server.port,
      username: server.username,
      password: '',
      authType: server.authType === 'key' ? 'key' : 'password',
      privateKey: '',
    })
    setIsEditing(serverId)
    setIsAdding(true)
  }

  const handleDelete = async (serverId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce serveur ?')) {
      setLoading(true)
      setTimeout(() => {
        setServers(prev => prev.filter(s => s.id !== serverId))
        if (activeTerminal === serverId) {
          setActiveTerminal(null)
        }
        setLoading(false)
      }, 500)
    }
  }

  // Terminal functions
  const openTerminal = (serverId: string) => {
    if (!terminalSessions[serverId]) {
      setTerminalSessions(prev => ({
        ...prev,
        [serverId]: {
          serverId,
          history: [
            {
              command: '',
              output: `Connecting to ${servers.find(s => s.id === serverId)?.host}...`,
              timestamp: new Date()
            }
          ],
          currentCommand: '',
          isConnected: false
        }
      }))

      // Simulate connection
      setTimeout(() => {
        setTerminalSessions(prev => ({
          ...prev,
          [serverId]: {
            ...prev[serverId],
            isConnected: true,
            history: [
              ...prev[serverId].history,
              {
                command: '',
                output: `Connected successfully!\nWelcome to ${servers.find(s => s.id === serverId)?.name}`,
                timestamp: new Date()
              }
            ]
          }
        }))
      }, 1500)
    }
    setActiveTerminal(serverId)
  }

  const closeTerminal = () => {
    setActiveTerminal(null)
    setIsTerminalMaximized(false)
  }

  const executeCommand = (serverId: string, command: string) => {
    if (!command.trim()) return

    setTerminalSessions(prev => ({
      ...prev,
      [serverId]: {
        ...prev[serverId],
        currentCommand: '',
        history: [
          ...prev[serverId].history,
          {
            command: `$ ${command}`,
            output: `Executing: ${command}...`,
            timestamp: new Date()
          }
        ]
      }
    }))

    // Simulate command execution
    setTimeout(() => {
      const mockOutput = command === 'ls' ?
        'file1.txt\nfile2.txt\ndirectory1/\ndirectory2/' :
        command === 'pwd' ?
        '/home/user' :
        command.startsWith('cd ') ?
        '' :
        `Command '${command}' executed successfully`

      setTerminalSessions(prev => ({
        ...prev,
        [serverId]: {
          ...prev[serverId],
          history: [
            ...prev[serverId].history.slice(0, -1),
            {
              command: `$ ${command}`,
              output: mockOutput,
              timestamp: new Date()
            }
          ]
        }
      }))
    }, 1000)
  }

  // Filter servers based on search and status
  const filteredServers = servers.filter(server => {
    const matchesSearch = server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         server.host.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         server.username.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || server.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <WifiIcon className="h-4 w-4 text-emerald-500" />
      case 'offline': return <WifiOffIcon className="h-4 w-4 text-red-500" />
      default: return <AlertCircleIcon className="h-4 w-4 text-amber-500" />
    }
  }

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-100 text-green-800'
      case 'offline': return 'bg-red-100 text-red-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'online': return 'En ligne'
      case 'offline': return 'Hors ligne'
      default: return 'Inconnu'
    }
  }

  const getAuthTypeLabel = (authType: string) => {
    return authType === 'password' ? 'Mot de passe' : 'Clé SSH'
  }

  const activeServer = activeTerminal ? servers.find(s => s.id === activeTerminal) : null
  const currentSession = activeTerminal ? terminalSessions[activeTerminal] : null

  return (
    <AppLayout>
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-3xl font-bold text-gray-900">
              Gestion des Serveurs
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Gérez vos serveurs et leurs configurations
            </p>
          </div>

          <button
            onClick={() => {
              resetForm()
              setIsAdding(!isAdding)
              setIsEditing(null)
            }}
            disabled={loading || isReadOnly}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : isAdding ? (
              <>
                <XIcon className="mr-2 h-4 w-4" />
                Annuler
              </>
            ) : (
              <>
                <PlusIcon className="mr-2 h-4 w-4" />
                Ajouter Serveur
              </>
            )}
          </button>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, host ou utilisateur..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm"
            />
          </div>
          <div className="relative">
            <FilterIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white text-sm"
            >
              <option value="all">Tous les statuts</option>
              <option value="online">En ligne</option>
              <option value="offline">Hors ligne</option>
              <option value="unknown">Inconnu</option>
            </select>
          </div>
        </div>

        {/* Formulaire d'ajout/modification */}
        {isAdding && (
          <div className="bg-white shadow-sm rounded-lg mb-6 border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {isEditing ? 'Modifier Serveur' : 'Nouveau Serveur'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du serveur *
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Entrez le nom du serveur"
                  />
                </div>

                <div>
                  <label htmlFor="host" className="block text-sm font-medium text-gray-700 mb-2">
                    Adresse IP / Host *
                  </label>
                  <input
                    type="text"
                    name="host"
                    id="host"
                    value={formData.host}
                    onChange={handleInputChange}
                    required
                    className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Entrez l'adresse IP"
                  />
                </div>

                <div>
                  <label htmlFor="port" className="block text-sm font-medium text-gray-700 mb-2">
                    Port SSH *
                  </label>
                  <input
                    type="number"
                    name="port"
                    id="port"
                    value={formData.port}
                    onChange={handleInputChange}
                    required
                    min={1}
                    max={65535}
                    className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                    Nom d'utilisateur *
                  </label>
                  <input
                    type="text"
                    name="username"
                    id="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Entrez le nom d'utilisateur"
                  />
                </div>

                <div>
                  <label htmlFor="authType" className="block text-sm font-medium text-gray-700 mb-2">
                    Type d'authentification *
                  </label>
                  <select
                    id="authType"
                    name="authType"
                    value={formData.authType}
                    onChange={handleInputChange}
                    className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value="password">Authentification par mot de passe</option>
                    <option value="key">Authentification par clé SSH</option>
                  </select>
                </div>

                {formData.authType === 'password' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                      Mot de passe *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        id="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required={formData.authType === 'password' && !isEditing}
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full pr-10 sm:text-sm border-gray-300 rounded-md"
                        placeholder="Entrez le mot de passe"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                )}

                {formData.authType === 'key' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="privateKey" className="block text-sm font-medium text-gray-700 mb-2">
                      Clé privée SSH *
                    </label>
                    <textarea
                      id="privateKey"
                      name="privateKey"
                      rows={4}
                      value={formData.privateKey}
                      onChange={handleInputChange}
                      required={formData.authType === 'key' && !isEditing}
                      className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md font-mono text-sm"
                      placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
                    />
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="inline-flex items-center px-4 py-2 border border-blue-300 text-sm font-medium rounded-md text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isTesting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Test...
                    </>
                  ) : (
                    <>
                      <PlayIcon className="mr-2 h-4 w-4" />
                      Tester
                    </>
                  )}
                </button>

                {testResult !== null && (
                  <div className={`inline-flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                    testResult
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {testResult ? (
                      <>
                        <CheckIcon className="mr-2 h-4 w-4" />
                        Succès
                      </>
                    ) : (
                      <>
                        <XIcon className="mr-2 h-4 w-4" />
                        Échec
                      </>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false)
                    setIsEditing(null)
                    resetForm()
                  }}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditing ? 'Mise à jour...' : 'Création...'}
                    </>
                  ) : (
                    isEditing ? 'Mettre à jour' : 'Créer Serveur'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Liste des serveurs */}
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Liste des Serveurs</h2>
              <div className="text-sm text-gray-500">
                {filteredServers.length} {filteredServers.length === 1 ? 'serveur' : 'serveurs'}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Serveur
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Connexion
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Authentification
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date de création
                  </th>
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredServers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <ServerIcon className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">
                        {searchQuery || statusFilter !== 'all' ? 'Aucun serveur trouvé' : 'Aucun serveur'}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {searchQuery || statusFilter !== 'all' ?
                          'Essayez de modifier vos critères de recherche.' :
                          'Commencez par créer votre premier serveur.'
                        }
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredServers.map((server) => (
                    <tr
                      key={server.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                              <span className="text-sm font-medium text-white">
                                {server.name?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {server.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {server.id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{server.host}</div>
                        <div className="text-sm text-gray-500">Port: {server.port} • {server.username}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeStyle(server.status)}`}>
                          {getStatusLabel(server.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getAuthTypeLabel(server.authType)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date().toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => openTerminal(server.id)}
                            className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                          >
                            <TerminalIcon className="h-4 w-4 mr-1" />
                            Terminal
                          </button>
                          {!isReadOnly && (
                            <>
                              <button
                                onClick={() => handleEdit(server.id)}
                                disabled={loading}
                                className="inline-flex items-center p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-md transition-colors disabled:opacity-50"
                                title="Modifier le serveur"
                              >
                                <EditIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(server.id)}
                                disabled={loading}
                                className="inline-flex items-center p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                                title="Supprimer le serveur"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Terminal intégré */}
        {activeTerminal && activeServer && (
          <div className={`fixed ${isTerminalMaximized ? 'inset-0 z-50' : 'bottom-0 right-0 left-0 z-40'} bg-white border-t border-gray-200 shadow-lg transition-all duration-300`}>
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <ServerIcon className="h-4 w-4 text-gray-600" />
                  <span className="font-medium text-gray-900">{activeServer.name}</span>
                  <span className="text-gray-500">•</span>
                  <span className="text-gray-600">{activeServer.host}:{activeServer.port}</span>
                  {currentSession?.isConnected && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      <div className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></div>
                      Connecté
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsTerminalMaximized(!isTerminalMaximized)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded"
                  title={isTerminalMaximized ? "Réduire" : "Agrandir"}
                >
                  {isTerminalMaximized ?
                    <MinimizeIcon className="h-4 w-4" /> :
                    <MaximizeIcon className="h-4 w-4" />
                  }
                </button>
                <button
                  onClick={closeTerminal}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded"
                  title="Fermer"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Terminal Content */}
            <div className={`${isTerminalMaximized ? 'h-full' : 'h-96'} flex flex-col`}>
              <div
                ref={terminalRef}
                className="flex-1 bg-gray-900 text-green-400 font-mono text-sm p-4 overflow-y-auto"
              >
                {currentSession?.history.map((entry, index) => (
                  <div key={index} className="mb-2">
                    {entry.command && (
                      <div className="text-green-300">
                        {entry.command}
                      </div>
                    )}
                    {entry.output && (
                      <div className="text-gray-300 whitespace-pre-wrap">
                        {entry.output}
                      </div>
                    )}
                  </div>
                ))}
                {currentSession?.isConnected && (
                  <div className="flex items-center text-green-300">
                    <span className="mr-2">$</span>
                    <input
                      type="text"
                      value={currentSession?.currentCommand || ''}
                      onChange={(e) => {
                        if (activeTerminal) {
                          setTerminalSessions(prev => ({
                            ...prev,
                            [activeTerminal]: {
                              ...prev[activeTerminal],
                              currentCommand: e.target.value
                            }
                          }))
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && activeTerminal && currentSession?.currentCommand) {
                          executeCommand(activeTerminal, currentSession.currentCommand)
                        }
                      }}
                      className="flex-1 bg-transparent border-none outline-none text-green-400 font-mono"
                      placeholder={isReadOnly ? "Mode lecture seule - Commandes désactivées" : "Tapez votre commande..."}
                      disabled={isReadOnly}
                      autoFocus
                    />
                  </div>
                )}
              </div>

              {/* Terminal Controls */}
              <div className="border-t border-gray-200 bg-gray-50 px-4 py-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <ActivityIcon className="h-4 w-4" />
                      <span>Session active</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <ClockIcon className="h-4 w-4" />
                      <span>
                        {currentSession?.history.length || 0} commandes
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {isReadOnly && (
                      <div className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
                        Mode lecture seule
                      </div>
                    )}
                    <button
                      onClick={() => {
                        if (activeTerminal) {
                          setTerminalSessions(prev => ({
                            ...prev,
                            [activeTerminal]: {
                              ...prev[activeTerminal],
                              history: [
                                {
                                  command: '',
                                  output: 'Terminal effacé',
                                  timestamp: new Date()
                                }
                              ]
                            }
                          }))
                        }
                      }}
                      className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                    >
                      Effacer
                    </button>
                    <button
                      onClick={() => {
                        const commands = currentSession?.history
                          .filter(h => h.command)
                          .map(h => `${h.command}\n${h.output}`)
                          .join('\n\n') || ''
                        navigator.clipboard.writeText(commands)
                      }}
                      className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                    >
                      Copier historique
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Overlay pour le mode plein écran */}
        {activeTerminal && isTerminalMaximized && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-30" onClick={closeTerminal}></div>
        )}
      </div>
    </div>
    </AppLayout>
  )
}

export default IntegratedServerManagement
