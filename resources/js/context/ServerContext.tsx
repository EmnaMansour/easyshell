import React, { useState, createContext, useContext } from 'react'

export interface Server {
  id: string
  name: string
  host: string
  port: number
  username: string
  authType: 'password' | 'key'
  status: 'online' | 'offline' | 'unknown'
  createdBy: string
  createdAt: Date
}

interface ServerContextType {
  servers: Server[]
  addServer: (server: Omit<Server, 'id' | 'createdAt'>) => Promise<void>
  updateServer: (id: string, server: Partial<Server>) => Promise<void>
  deleteServer: (id: string) => Promise<void>
  testConnection: (
    host: string,
    port: number,
    username: string,
    authType: 'password' | 'key',
    password?: string,
  ) => Promise<boolean>
  getServerById: (id: string) => Server | undefined
}

const ServerContext = createContext<ServerContextType | undefined>(undefined)

// Mock server data
const mockServers: Server[] = [
  {
    id: '1',
    name: 'Production Server',
    host: '192.168.1.100',
    port: 22,
    username: 'admin',
    authType: 'password',
    status: 'online',
    createdBy: '1',
    createdAt: new Date('2023-01-01'),
  },
  {
    id: '2',
    name: 'Development Server',
    host: '192.168.1.101',
    port: 22,
    username: 'developer',
    authType: 'key',
    status: 'online',
    createdBy: '2',
    createdAt: new Date('2023-01-02'),
  },
  {
    id: '3',
    name: 'Backup Server',
    host: '192.168.1.102',
    port: 22,
    username: 'backup',
    authType: 'password',
    status: 'offline',
    createdBy: '1',
    createdAt: new Date('2023-01-03'),
  },
]

export const ServerProvider: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  const [servers, setServers] = useState<Server[]>(mockServers)

  const addServer = async (server: Omit<Server, 'id' | 'createdAt'>) => {
    const newServer: Server = {
      ...server,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    setServers(prevServers => [...prevServers, newServer])
  }

  const updateServer = async (id: string, serverData: Partial<Server>) => {
    setServers(prevServers =>
      prevServers.map((server) =>
        server.id === id
          ? { ...server, ...serverData }
          : server,
      ),
    )
  }

  const deleteServer = async (id: string) => {
    setServers(prevServers => prevServers.filter((server) => server.id !== id))
  }

  const testConnection = async (
    host: string,
    port: number,
    username: string,
    authType: 'password' | 'key',
    password?: string,
  ) => {
    return new Promise<boolean>((resolve) => {
      setTimeout(() => {
        resolve(Math.random() > 0.2)
      }, 1000)
    })
  }

  const getServerById = (id: string) => {
    return servers.find((server) => server.id === id)
  }

  const contextValue: ServerContextType = {
    servers,
    addServer,
    updateServer,
    deleteServer,
    testConnection,
    getServerById,
  }

  return (
    <ServerContext.Provider value={contextValue}>
      {children}
    </ServerContext.Provider>
  )
}

export const useServer = () => {
  const context = useContext(ServerContext)
  if (context === undefined) {
    throw new Error('useServer must be used within a ServerProvider')
  }
  return context
}

// This is your ServerManagement component that should be in Index.tsx
const ServerManagement: React.FC = () => {
  const { servers, addServer, deleteServer, testConnection } = useServer()
  const [newServerData, setNewServerData] = useState({
    name: '',
    host: '',
    port: 22,
    username: '',
    authType: 'password' as 'password' | 'key'
  })
  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [testResult, setTestResult] = useState<boolean | null>(null)

  const handleAddServer = async () => {
    if (newServerData.name.trim() && newServerData.host.trim() && newServerData.username.trim()) {
      await addServer({
        ...newServerData,
        status: 'unknown',
        createdBy: '1',
      })
      setNewServerData({
        name: '',
        host: '',
        port: 22,
        username: '',
        authType: 'password'
      })
    }
  }

  const handleTestConnection = async () => {
    setIsTestingConnection(true)
    setTestResult(null)
    try {
      const result = await testConnection(
        newServerData.host,
        newServerData.port,
        newServerData.username,
        newServerData.authType
      )
      setTestResult(result)
    } catch (error) {
      setTestResult(false)
    }
    setIsTestingConnection(false)
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Server Management</h1>

        {/* Add new server form */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Add New Server</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Server Name *
                </label>
                <input
                  type="text"
                  value={newServerData.name}
                  onChange={(e) => setNewServerData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Production Server"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Host/IP Address *
                </label>
                <input
                  type="text"
                  value={newServerData.host}
                  onChange={(e) => setNewServerData(prev => ({ ...prev, host: e.target.value }))}
                  placeholder="192.168.1.100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Port
                </label>
                <input
                  type="number"
                  value={newServerData.port}
                  onChange={(e) => setNewServerData(prev => ({ ...prev, port: parseInt(e.target.value) }))}
                  placeholder="22"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  value={newServerData.username}
                  onChange={(e) => setNewServerData(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="admin"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Authentication Type
              </label>
              <select
                value={newServerData.authType}
                onChange={(e) => setNewServerData(prev => ({ ...prev, authType: e.target.value as 'password' | 'key' }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="password">Password</option>
                <option value="key">SSH Key</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={!newServerData.host || !newServerData.username || isTestingConnection}
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isTestingConnection ? 'Testing...' : 'Test Connection'}
              </button>
              <button
                type="button"
                onClick={handleAddServer}
                className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Add Server
              </button>
            </div>

            {testResult !== null && (
              <div className={`p-3 rounded-md ${testResult ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {testResult ? 'Connection test successful!' : 'Connection test failed!'}
              </div>
            )}
          </div>
        </div>

        {/* Server list */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Servers ({servers.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {servers.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No servers configured yet. Add your first server above.
              </div>
            ) : (
              servers.map((server) => (
                <div key={server.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{server.name}</h3>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          server.status === 'online'
                            ? 'bg-green-100 text-green-800'
                            : server.status === 'offline'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {server.status.charAt(0).toUpperCase() + server.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-1">
                      <span className="font-mono">{server.username}@{server.host}:{server.port}</span>
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Auth: {server.authType}</span>
                      <span>Added: {server.createdAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteServer(server.id)}
                    className="ml-6 px-4 py-2 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// CRITICAL: This is how your main App component should look
// Make sure this structure is used in your main App file
const App: React.FC = () => {
  return (
    <ServerProvider>
      <ServerManagement />
    </ServerProvider>
  )
}

export default App
