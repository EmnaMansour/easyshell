import React, { useEffect, useState, useRef } from 'react'
import {
  Terminal as TerminalIcon,
  Send as SendIcon,
  Clock as ClockIcon,
  AlertCircle as AlertCircleIcon,
  CheckCircle as CheckCircleIcon,
  XCircle as XCircleIcon,
  Shield as ShieldIcon,
  User as UserIcon,
  Server as ServerIcon,
  Activity as ActivityIcon,
  RefreshCw as RefreshCwIcon,
  Copy as CopyIcon,
  Trash as TrashIcon,
  Eye as EyeIcon
} from 'lucide-react'

interface TerminalProps {
  serverId?: string
  serverName?: string
  serverHost?: string
  currentUser?: {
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
  serverId = "demo-server",
  serverName = "EmnaMansour",
  serverHost = "192.168.1.100",
  currentUser = { role: "admin", username: "root" },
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
  const [currentDirectory, setCurrentDirectory] = useState('~')

  const terminalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Simulateur de système de fichiers
  const [fileSystem, setFileSystem] = useState({
    '/': {
      type: 'directory',
      children: {
        'home': {
          type: 'directory',
          children: {
            'root': {
              type: 'directory',
              children: {
                'documents': { type: 'directory', children: {} },
                'downloads': { type: 'directory', children: {} },
                'test.txt': { type: 'file', content: 'Hello World!' },
                'script.sh': { type: 'file', content: '#!/bin/bash\necho "Script executed"' }
              }
            }
          }
        },
        'etc': {
          type: 'directory',
          children: {
            'passwd': { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\n' },
            'hosts': { type: 'file', content: '127.0.0.1 localhost\n192.168.1.100 server\n' }
          }
        },
        'var': {
          type: 'directory',
          children: {
            'log': { type: 'directory', children: {} },
            'www': { type: 'directory', children: {} }
          }
        },
        'tmp': { type: 'directory', children: {} }
      }
    }
  })

  // Simulation des commandes système
  const simulateCommand = async (command: string): Promise<{ output: string, exitStatus: number }> => {
    const parts = command.trim().split(' ')
    const cmd = parts[0]
    const args = parts.slice(1)

    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 500))

    switch (cmd) {
      case 'ls':
        const path = args[0] || currentDirectory
        const resolvedPath = resolvePath(path)
        const dirContent = getDirectoryContent(resolvedPath)
        if (dirContent === null) {
          return { output: `ls: cannot access '${path}': No such file or directory`, exitStatus: 2 }
        }
        const items = Object.keys(dirContent).map(name => {
          const item = dirContent[name]
          return item.type === 'directory' ? `${name}/` : name
        }).join('  ')
        return { output: items || 'Directory is empty', exitStatus: 0 }

      case 'pwd':
        return { output: currentDirectory === '~' ? '/root' : currentDirectory, exitStatus: 0 }

      case 'cd':
        const targetDir = args[0] || '~'
        const newPath = resolvePath(targetDir)
        if (directoryExists(newPath)) {
          setCurrentDirectory(newPath === '/root' ? '~' : newPath)
          return { output: '', exitStatus: 0 }
        } else {
          return { output: `cd: ${targetDir}: No such file or directory`, exitStatus: 1 }
        }

      case 'cat':
        if (!args[0]) {
          return { output: 'cat: missing file operand', exitStatus: 1 }
        }
        const filePath = resolvePath(args[0])
        const fileContent = getFileContent(filePath)
        if (fileContent === null) {
          return { output: `cat: ${args[0]}: No such file or directory`, exitStatus: 1 }
        }
        return { output: fileContent, exitStatus: 0 }

      case 'echo':
        return { output: args.join(' '), exitStatus: 0 }

      case 'date':
        return { output: new Date().toString(), exitStatus: 0 }

      case 'whoami':
        return { output: currentUser.username, exitStatus: 0 }

      case 'uname':
        if (args.includes('-a')) {
          return { output: 'Linux server 5.4.0-42-generic #46-Ubuntu SMP Fri Jul 10 00:24:02 UTC 2020 x86_64 x86_64 x86_64 GNU/Linux', exitStatus: 0 }
        }
        return { output: 'Linux', exitStatus: 0 }

      case 'ps':
        return {
          output: `  PID TTY          TIME CMD
    1 ?        00:00:01 systemd
  123 ?        00:00:00 sshd
  456 pts/0    00:00:00 bash
  789 pts/0    00:00:00 ps`,
          exitStatus: 0
        }

      case 'df':
        return {
          output: `Filesystem     1K-blocks    Used Available Use% Mounted on
/dev/sda1       20000000 8000000  12000000  40% /
tmpfs            2000000       0   2000000   0% /dev/shm`,
          exitStatus: 0
        }

      case 'free':
        return {
          output: `              total        used        free      shared  buff/cache   available
Mem:        4000000     1500000     1000000      50000     1450000     2300000
Swap:       2000000           0     2000000`,
          exitStatus: 0
        }

      case 'top':
        return {
          output: `top - ${new Date().toLocaleTimeString()} up 1 day, 2:30, 1 user, load average: 0.15, 0.10, 0.05
Tasks:  95 total,   1 running,  94 sleeping,   0 stopped,   0 zombie
%Cpu(s):  2.3 us,  1.2 sy,  0.0 ni, 96.5 id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st
MiB Mem :   3906.2 total,   1234.5 free,   1456.7 used,   1215.0 buff/cache

  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
    1 root      20   0  225468   9356   6644 S   0.0   0.2   0:01.67 systemd`,
          exitStatus: 0
        }

      case 'mkdir':
        if (!args[0]) {
          return { output: 'mkdir: missing operand', exitStatus: 1 }
        }
        return { output: `Directory '${args[0]}' created`, exitStatus: 0 }

      case 'touch':
        if (!args[0]) {
          return { output: 'touch: missing file operand', exitStatus: 1 }
        }
        return { output: '', exitStatus: 0 }

      case 'rm':
        if (!args[0]) {
          return { output: 'rm: missing operand', exitStatus: 1 }
        }
        return { output: '', exitStatus: 0 }

      case 'grep':
        if (args.length < 2) {
          return { output: 'grep: missing operand', exitStatus: 1 }
        }
        return { output: 'grep: command simulated', exitStatus: 0 }

      case 'find':
        return { output: './test.txt\n./script.sh\n./documents', exitStatus: 0 }

      case 'history':
        const historyOutput = commandHistory.map((cmd, index) => `${index + 1}  ${cmd}`).join('\n')
        return { output: historyOutput, exitStatus: 0 }

      case 'clear':
        setTimeout(() => clearTerminal(), 100)
        return { output: '', exitStatus: 0 }

      case 'help':
        return {
          output: `Available commands:
ls, pwd, cd, cat, echo, date, whoami, uname, ps, df, free, top
mkdir, touch, rm, grep, find, history, clear, help

This is a simulated terminal environment for demonstration purposes.`,
          exitStatus: 0
        }

      default:
        return { output: `${cmd}: command not found`, exitStatus: 127 }
    }
  }

  // Utilitaires pour le système de fichiers simulé
  const resolvePath = (path: string): string => {
    if (path.startsWith('/')) return path
    if (path === '~') return '/root'
    if (path === '..') {
      const parts = currentDirectory.split('/').filter(p => p)
      parts.pop()
      return parts.length === 0 ? '/' : '/' + parts.join('/')
    }
    const currentPath = currentDirectory === '~' ? '/root' : currentDirectory
    return currentPath + (currentPath.endsWith('/') ? '' : '/') + path
  }

  const getDirectoryContent = (path: string): any => {
    const parts = path.split('/').filter(p => p)
    let current = fileSystem['/']

    for (const part of parts) {
      if (current.children && current.children[part]) {
        current = current.children[part]
      } else {
        return null
      }
    }

    return current.type === 'directory' ? current.children : null
  }

  const directoryExists = (path: string): boolean => {
    return getDirectoryContent(path) !== null
  }

  const getFileContent = (path: string): string | null => {
    const parts = path.split('/').filter(p => p)
    let current = fileSystem['/']

    for (const part of parts) {
      if (current.children && current.children[part]) {
        current = current.children[part]
      } else {
        return null
      }
    }

    return current.type === 'file' ? current.content || '' : null
  }

  const connectToServer = async () => {
    setIsConnecting(true)
    setConnectionError(null)

    try {
      // Simulation de la connexion
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Simulation d'une connexion réussie
      setIsConnected(true)
      setServerInfo({
        id: serverId,
        name: serverName,
        host: serverHost,
        port: 22
      })
      setCanExecute(currentUser.role === 'admin')

      const welcomeEntry: CommandEntry = {
        command: '',
        output: `✓ Connexion établie avec succès à ${serverName} (${serverHost})
Système: Linux Ubuntu 20.04.3 LTS
Utilisateur: ${currentUser.username}
Permissions: ${currentUser.role === 'admin' ? 'Administrateur' : 'Lecture seule'}

Tapez 'help' pour voir les commandes disponibles.`,
        timestamp: new Date()
      }

      setHistory([welcomeEntry])
    } catch (error: any) {
      setConnectionError(error.message || 'Connexion échouée')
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
      command: `${currentUser.username}@${serverHost}:${currentDirectory}$ ${command}`,
      output: 'Exécution en cours...',
      timestamp: new Date()
    }

    setHistory(prev => [...prev.slice(-199), commandEntry])

    try {
      const result = await simulateCommand(command)

      setHistory(prev => {
        const newHistory = [...prev]
        const lastEntry = newHistory[newHistory.length - 1]
        if (lastEntry && lastEntry.command.includes(command)) {
          lastEntry.output = result.output
          lastEntry.exitStatus = result.exitStatus
        }
        return newHistory
      })

      // Ajouter à l'historique des commandes
      setCommandHistory(prev => {
        const newHistory = [command, ...prev.filter(cmd => cmd !== command)]
        return newHistory.slice(0, 100)
      })

    } catch (error: any) {
      console.error('Erreur d\'exécution:', error)
      setHistory(prev => {
        const newHistory = [...prev]
        const lastEntry = newHistory[newHistory.length - 1]
        if (lastEntry && lastEntry.command.includes(command)) {
          lastEntry.output = `Erreur: ${error.message}`
        }
        return newHistory
      })
    } finally {
      setIsExecuting(false)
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
      // Autocomplétion basique
      if (currentCommand.trim()) {
        const commands = ['ls', 'cd', 'cat', 'echo', 'date', 'whoami', 'uname', 'ps', 'df', 'free', 'top', 'mkdir', 'touch', 'rm', 'grep', 'find', 'history', 'clear', 'help']
        const matches = commands.filter(cmd => cmd.startsWith(currentCommand.trim()))
        if (matches.length === 1) {
          setCurrentCommand(matches[0])
        }
      }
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
    if (isConnected && canExecute && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isConnected, canExecute])

  useEffect(() => {
    connectToServer()
  }, [])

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
    <div className="flex flex-col h-screen bg-white border border-gray-200 rounded-lg shadow-lg max-w-6xl mx-auto">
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
                      onClick={() => copyToClipboard(entry.command.split('$ ')[1] || '')}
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
                  {currentUser.username}@{serverHost}:{currentDirectory}$
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={currentCommand}
                  onChange={(e) => setCurrentCommand(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isExecuting}
                  className="flex-1 bg-transparent border-none outline-none text-green-400 font-mono disabled:opacity-50"
                  placeholder={isExecuting ? 'Exécution en cours...' : 'Tapez votre commande... (Tab pour autocomplétion)'}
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
                  <span>Port: {serverInfo?.port || 22}</span>
                </div>
                <div className="text-xs">
                  Répertoire: {currentDirectory}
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
          <div className="w-80 border-l border-gray-200 bg-gray-50 flex flex-col">
            <div className="p-3 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900 flex items-center">
                  <ClockIcon className="h-4 w-4 mr-2" />
                  Historique des commandes
                </h3>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {commandHistory.length > 0 ? (
                commandHistory.map((cmd, index) => (
                  <div
                    key={index}
                    className="bg-white border border-gray-200 rounded p-3 text-sm cursor-pointer hover:bg-gray-50"
                    onClick={() => setCurrentCommand(cmd)}
                  >
                    <div className="font-mono text-gray-800">
                      $ {cmd}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <ClockIcon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p>Aucune commande dans l'historique</p>
                  <p className="text-xs mt-1">Exécutez des commandes pour les voir ici</p>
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
