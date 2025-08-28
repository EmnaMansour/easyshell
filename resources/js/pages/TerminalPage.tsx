import React, { useEffect, useState, useRef } from 'react'
import {
  TerminalIcon,
  SendIcon,
  ClockIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ShieldIcon,
  UserIcon,
  ServerIcon,
  ActivityIcon,
  RefreshCwIcon,
  CopyIcon,
  TrashIcon,
  EyeIcon
} from 'lucide-react'

interface TerminalProps {
  serverId: string
  serverName: string
  serverHost: string
  currentUser: {
    role: string
    username: string
  }
  onClose?: () => void
}

interface CommandEntry {
  command: string
  output: string
  timestamp: Date
  user?: string
  exitStatus?: number
}

interface ServerInfo {
  id: string
  name: string
  host: string
  port: number
}

const Terminal: React.FC<TerminalProps> = ({
  serverId,
  serverName,
  serverHost,
  currentUser,
  onClose
}) => {
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [history, setHistory] = useState<CommandEntry[]>([])
  const [currentCommand, setCurrentCommand] = useState('')
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [isExecuting, setIsExecuting] = useState(false)
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null)
  const [canExecute, setCanExecute] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [commandHistoryData, setCommandHistoryData] = useState<any[]>([])

  const terminalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const getCsrfToken = (): string => {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
  }

  const connectToServer = async () => {
    setIsConnecting(true)
    setConnectionError(null)

    try {
      const response = await fetch(`/servers/${serverId}/terminal/connect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': getCsrfToken(),
          'Accept': 'application/json',
        },
        credentials: 'same-origin',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || `Erreur HTTP: ${response.status}`)
      }

      if (data.status === 'success') {
        setIsConnected(true)
        setServerInfo(data.server)
        setCanExecute(data.user_permissions?.can_execute || false)

        const welcomeEntry: CommandEntry = {
          command: '',
          output: data.message,
          timestamp: new Date()
        }

        setHistory([welcomeEntry])
      } else {
        throw new Error(data.message || 'Connexion échouée')
      }
    } catch (error: any) {
      console.error('Erreur de connexion:', error)
      setConnectionError(error.message)
      setHistory([{
        command: '',
        output: `Erreur de connexion: ${error.message}`,
        timestamp: new Date()
      }])
    } finally {
      setIsConnecting(false)
    }
  }

  const executeCommand = async (command: string) => {
    if (!isConnected || !canExecute || !command.trim()) return

    setIsExecuting(true)

    const commandEntry: CommandEntry = {
      command: `$ ${command}`,
      output: 'Exécution en cours...',
      timestamp: new Date()
    }

    setHistory(prev => [...prev.slice(-199), commandEntry])

    try {
      const response = await fetch(`/servers/${serverId}/terminal/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': getCsrfToken(),
          'Accept': 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify({ command: command.trim() })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || `Erreur HTTP: ${response.status}`)
      }

      let output = ''
      if (data.status === 'success') {
        output = data.output || 'Commande exécutée avec succès'

        setCommandHistory(prev => {
          const newHistory = [command, ...prev.filter(cmd => cmd !== command)]
          return newHistory.slice(0, 100)
        })
      } else {
        output = `Erreur: ${data.message}`
      }

      setHistory(prev => {
        const newHistory = [...prev]
        const lastEntry = newHistory[newHistory.length - 1]
        if (lastEntry && lastEntry.command === `$ ${command}`) {
          lastEntry.output = output
          lastEntry.exitStatus = data.exit_status
        }
        return newHistory
      })
    } catch (error: any) {
      console.error('Erreur d\'exécution:', error)
      setHistory(prev => {
        const newHistory = [...prev]
        const lastEntry = newHistory[newHistory.length - 1]
        if (lastEntry && lastEntry.command === `$ ${command}`) {
          lastEntry.output = `Erreur: ${error.message}`
        }
        return newHistory
      })
    } finally {
      setIsExecuting(false)
    }
  }

  const loadCommandHistory = async () => {
    try {
      const response = await fetch(`/servers/${serverId}/terminal/history`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'X-CSRF-TOKEN': getCsrfToken(),
        },
        credentials: 'same-origin',
      })

      if (response.ok) {
        const data = await response.json()
        if (data.status === 'success') {
          setCommandHistoryData(data.history.sort(
            (a,b) => new Date(b.executed_at).getTime() - new Date(a.executed_at).getTime()
          ))
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isExecuting) return

    if (e.key === 'Enter' && currentCommand.trim()) {
      executeCommand(currentCommand)
      setCurrentCommand('')
      setHistoryIndex(-1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex
        setHistoryIndex(newIndex)
        setCurrentCommand(commandHistory[newIndex])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1
        setHistoryIndex(newIndex)
        setCurrentCommand(commandHistory[newIndex])
      } else if (historyIndex === 0) {
        setHistoryIndex(-1)
        setCurrentCommand('')
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(err => console.error('Erreur lors de la copie:', err))
  }

  const clearTerminal = () => {
    setHistory([])
    if (isConnected && serverInfo) {
      setHistory([{
        command: '',
        output: `Terminal effacé - Connecté à ${serverInfo.name} (${serverInfo.host})`,
        timestamp: new Date()
      }])
    }
  }

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [history])

  useEffect(() => {
    const el = document.getElementById('history-panel')
    if (el) el.scrollTop = el.scrollHeight
  }, [commandHistoryData])

  useEffect(() => {
    if (isConnected && canExecute && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isConnected, canExecute])

  useEffect(() => {
    connectToServer()
  }, [serverId])

  const getStatusColor = () => {
    if (connectionError) return 'bg-red-500'
    if (isConnecting) return 'bg-yellow-500 animate-pulse'
    if (isConnected) return 'bg-green-500'
    return 'bg-gray-500'
  }

  const getStatusIcon = () => {
    if (connectionError) return <XCircleIcon className="h-4 w-4 text-red-400" />
    if (isConnecting) return <RefreshCwIcon className="h-4 w-4 text-yellow-400 animate-spin" />
    if (isConnected) return <CheckCircleIcon className="h-4 w-4 text-green-400" />
    return <AlertCircleIcon className="h-4 w-4 text-gray-400" />
  }

  return (
    <div className="flex flex-col h-full bg-white border border-gray-200 rounded-lg shadow-lg">
      {/* Header du terminal */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-3 rounded-t-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            {/* Boutons simulés MacOS */}
            <div className="flex items-center space-x-1.5">
              <div className="h-3 w-3 rounded-full bg-red-500 hover:bg-red-400 cursor-pointer" onClick={onClose}></div>
              <div className="h-3 w-3 rounded-full bg-yellow-500 hover:bg-yellow-400 cursor-pointer"></div>
              <div className={`h-3 w-3 rounded-full ${getStatusColor()} transition-colors duration-300`}></div>
            </div>

            {/* Informations du serveur */}
            <div className="flex items-center space-x-2 text-sm">
              <TerminalIcon className="h-4 w-4" />
              <span className="font-medium">{serverName}</span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-300">{serverHost}</span>
              {getStatusIcon()}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Permissions */}
            <div className="flex items-center space-x-1 text-xs bg-gray-700 px-2 py-1 rounded">
              {currentUser.role === 'admin' ? (
                <>
                  <UserIcon className="h-3 w-3 text-green-400" />
                  <span className="text-green-400">Admin</span>
                </>
              ) : (
                <>
                  <ShieldIcon className="h-3 w-3 text-blue-400" />
                  <span className="text-blue-400">Lecture seule</span>
                </>
              )}
            </div>

            {/* Boutons d'action */}
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="p-1.5 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="Historique des commandes"
            >
              <ClockIcon className="h-4 w-4" />
            </button>

            <button
              onClick={clearTerminal}
              className="p-1.5 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="Effacer le terminal"
            >
              <TrashIcon className="h-4 w-4" />
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
                title="Fermer"
              >
                <XCircleIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Zone principale du terminal */}
        <div className="flex-1 flex flex-col">
          {/* Contenu du terminal */}
          <div
            ref={terminalRef}
            className="flex-1 bg-gray-900 text-green-400 font-mono text-sm p-4 overflow-y-auto"
            onClick={() => isConnected && canExecute && inputRef.current?.focus()}
          >
            {!isConnected && isConnecting && (
              <div className="flex items-center space-x-2 text-yellow-400">
                <RefreshCwIcon className="h-4 w-4 animate-spin" />
                <span>Connexion à {serverName}...</span>
              </div>
            )}

            {connectionError && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-red-400">
                  <XCircleIcon className="h-4 w-4" />
                  <span>Échec de la connexion</span>
                </div>
                <div className="text-red-300 text-xs ml-6">
                  {connectionError}
                </div>
                <button
                  onClick={connectToServer}
                  className="ml-6 px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                >
                  Réessayer
                </button>
              </div>
            )}

            {/* Historique des commandes */}
            {history.map((entry, index) => (
              <div key={index} className="mb-2 group">
                {entry.command && (
                  <div className="flex items-center justify-between">
                    <div className="text-green-300 font-semibold">
                      {entry.command}
                    </div>
                    <button
                      onClick={() => copyToClipboard(entry.command.replace('$ ', ''))}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-gray-300 transition-all"
                      title="Copier la commande"
                    >
                      <CopyIcon className="h-3 w-3" />
                    </button>
                  </div>
                )}
                {entry.output && (
                  <div className="text-gray-300 whitespace-pre-wrap break-words">
                    {entry.output}
                  </div>
                )}
                {entry.timestamp && (
                  <div className="text-gray-500 text-xs mt-1">
                    {entry.timestamp.toLocaleTimeString()}
                  </div>
                )}
              </div>
            ))}

            {/* Input de commande */}
            {isConnected && canExecute && (
              <div className="flex items-center mt-2">
                <span className="text-green-300 font-semibold mr-2">
                  {currentUser.username}@{serverHost}:~$
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={currentCommand}
                  onChange={(e) => setCurrentCommand(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isExecuting}
                  className="flex-1 bg-transparent border-none outline-none text-green-400 font-mono disabled:opacity-50"
                  placeholder={isExecuting ? 'Exécution en cours...' : 'Tapez votre commande...'}
                  autoFocus
                />
                {isExecuting && (
                  <div className="ml-2 flex items-center">
                    <div className="animate-pulse text-yellow-400">●</div>
                  </div>
                )}
              </div>
            )}

            {/* Message pour utilisateurs en lecture seule */}
            {isConnected && !canExecute && (
              <div className="mt-4 p-3 bg-blue-900/30 border border-blue-700/50 rounded text-blue-300 text-sm">
                <div className="flex items-center space-x-2">
                  <EyeIcon className="h-4 w-4" />
                  <span className="font-medium">Mode lecture seule</span>
                </div>
                <div className="mt-1 text-blue-400">
                  Vous pouvez consulter l'historique mais ne pouvez pas exécuter de commandes.
                </div>
              </div>
            )}
          </div>

          {/* Barre de statut */}
          <div className="bg-gray-100 border-t border-gray-200 px-4 py-2">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <ActivityIcon className="h-4 w-4" />
                  <span>Session active</span>
                </div>
                <div className="flex items-center space-x-1">
                  <ServerIcon className="h-4 w-4" />
                  <span>{serverInfo?.port || 22}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <span>Commandes: {history.filter(h => h.command).length}</span>
                <span>•</span>
                <span>Utilisateur: {currentUser.username}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Panneau d'historique */}
        {showHistory && (
          <div id="history-panel" className="w-80 border-l border-gray-200 bg-gray-50 flex flex-col">
            <div className="p-3 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900 flex items-center">
                  <ClockIcon className="h-4 w-4 mr-2" />
                  Historique
                </h3>
                <button
                  onClick={loadCommandHistory}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded"
                  title="Actualiser"
                >
                  <RefreshCwIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {commandHistoryData.length > 0 ? (
                commandHistoryData.map((item, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded p-3 text-sm">
                    <div className="font-mono text-gray-800 mb-1">
                      $ {item.command}
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      Par {item.user} • {item.executed_at}
                    </div>
                    {item.output && (
                      <div className="font-mono text-xs text-gray-600 bg-gray-50 p-2 rounded max-h-20 overflow-y-auto">
                        {item.output.substring(0, 200)}
                        {item.output.length > 200 && '...'}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <ClockIcon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p>Aucun historique disponible</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Terminal

