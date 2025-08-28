<?php

namespace App\Http\Controllers;

use App\Models\Server;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Inertia\Inertia;

class ServerController extends Controller
{
    //use AuthorizesRequests;

    // Liste des serveurs
   public function index()
    {
        $user = Auth::user();

        // Vérifier si l'utilisateur peut accéder aux serveurs
        if (!$user->canAccessServers() && !$user->isSupport()) {
            return redirect()->route('dashboard')
                ->with('error', 'Accès non autorisé aux serveurs');
        }

        $query = Server::with('user');

        // Support ne voit que les serveurs pour surveillance
        // Admin et admin_systeme voient tout
        if ($user->isSupport()) {
            // Le support peut voir tous les serveurs mais en lecture seule
        }

        $servers = $query->get();

        $transformedServers = $servers->map(function ($server) use ($user) {
            return [
                'id' => (string) $server->id,
                'name' => $server->name,
                'host' => $server->ip,
                'port' => 22,
                'username' => $server->username,
                'authType' => 'password',
                'status' => $this->mapStatus($server->status),
                'description' => $server->description,
                'createdBy' => $server->user->name ?? 'System',
                'createdAt' => $server->created_at->toISOString(),
                // Permissions spécifiques par serveur
                'userPermissions' => [
                    'canEdit' => $user->canAccessServers(),
                    'canDelete' => $user->canAccessServers(),
                    'canConnect' => $user->canViewTerminal(),
                    'canExecute' => $user->canExecuteCommands()
                ]
            ];
        });

        return Inertia::render('Servers/Index', [
            'servers' => $transformedServers,
            'currentUser' => [
                'id' => (string) $user->id,
                'username' => $user->name,
                'role' => $user->role,
                'roleLabel' => $user->role_label,
                'permissions' => [
                    'canManageServers' => $user->canAccessServers(),
                    'canExecuteCommands' => $user->canExecuteCommands(),
                    'canViewTerminal' => $user->canViewTerminal()
                ]
            ],
            'permissions' => [
                'create' => $user->canAccessServers(),
                'edit' => $user->canAccessServers(),
                'delete' => $user->canAccessServers(),
                'test' => $user->canViewTerminal(),
            ]
        ]);
    }

    // Ajouter serveur - CORRIGÉ
    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'host' => 'required|string|max:255',
                'port' => 'required|integer|min:1|max:65535',
                'username' => 'required|string|max:255',
                'password' => 'nullable|string',
                'authType' => 'required|in:password,key',
                'privateKey' => 'nullable|string',
                'description' => 'nullable|string|max:1000',
            ]);

            $server = Server::create([
                'user_id' => Auth::id(),
                'name' => $data['name'],
                'ip' => $data['host'],
                'username' => $data['username'],
                'password' => $data['password'] ?? null,
                'description' => $data['description'] ?? null,
                'status' => 'active',
            ]);

            return redirect()->route('servers.index')
                ->with('success', 'Serveur créé avec succès.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Erreur de validation des données.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Erreur lors de la création : ' . $e->getMessage());
        }
    }
public function redirect(Request $request)
    {
        $data = $request->validate([
            'server_id' => 'required|exists:servers,id',
        ]);

        return redirect()->route('servers.show', ['server' => $data['server_id']]);
    }
    // Mettre à jour serveur - CORRIGÉ
    public function update(Request $request, Server $server)
    {

        try {
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'host' => 'required|string|max:255',
                'port' => 'required|integer|min:1|max:65535',
                'username' => 'required|string|max:255',
                'password' => 'nullable|string',
                'authType' => 'required|in:password,key',
                'privateKey' => 'nullable|string',
                'description' => 'nullable|string|max:1000',
            ]);

            $updateData = [
                'name' => $data['name'],
                'ip' => $data['host'],
                'username' => $data['username'],
                'description' => $data['description'] ?? null,
            ];

            // Only update password if provided
            if (!empty($data['password'])) {
                $updateData['password'] = $data['password'];
            }

            $server->update($updateData);

            return redirect()->route('servers.index')
                ->with('success', 'Serveur mis à jour avec succès.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Erreur de validation des données.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Erreur lors de la mise à jour : ' . $e->getMessage());
        }
    }

    // Supprimer serveur - CORRIGÉ
    public function destroy(Server $server)
    {
        try {
            $serverName = $server->name;
            $server->delete();

            return redirect()->route('servers.index')
                ->with('success', "Serveur '{$serverName}' supprimé avec succès.");

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Erreur lors de la suppression : ' . $e->getMessage());
        }
    }

    // Tester connexion - CORRIGÉ
    public function test(Request $request, Server $server = null)
    {
        try {
            if ($server) {
                // Testing existing server
                $host = $server->ip;
                $port = 22;
                $username = $server->username;
            } else {
                // Testing new server data
                $data = $request->validate([
                    'host' => 'required|string',
                    'port' => 'required|integer',
                    'username' => 'required|string',
                    'password' => 'nullable|string',
                    'authType' => 'required|in:password,key',
                    'privateKey' => 'nullable|string',
                ]);

                $host = $data['host'];
                $port = $data['port'];
                $username = $data['username'];
            }

            // Simple socket connection test
            $connection = @fsockopen($host, $port, $errno, $errstr, 5);

            if ($connection) {
                fclose($connection);

                // Update server status if testing existing server
                if ($server) {
                    $server->update(['status' => 'active']);
                }

                return response()->json([
                    'success' => true,
                    'message' => 'Connexion réussie'
                ]);
            } else {
                // Update server status if testing existing server
                if ($server) {
                    $server->update(['status' => 'inactive']);
                }

                return response()->json([
                    'success' => false,
                    'message' => "Connexion échouée: {$errstr} (Code: {$errno})"
                ]);
            }
        } catch (\Exception $e) {
            // Update server status if testing existing server
            if ($server) {
                $server->update(['status' => 'inactive']);
            }

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du test: ' . $e->getMessage()
            ]);
        }
    }

    // Terminal methods - CORRIGÉS
    public function terminalConnect(Server $server)
    {
        try {
            return response()->json([
                'status' => 'success',
                'success' => true,
                'message' => "Connecté à {$server->name}",
                'welcome' => "Bienvenue sur {$server->name} ({$server->ip})\nDernière connexion: " . now()->format('D M d H:i:s Y') . "\n"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'success' => false,
                'message' => 'Erreur de connexion: ' . $e->getMessage()
            ]);
        }
    }

    public function terminalDisconnect(Server $server)
    {
        return response()->json([
            'status' => 'success',
            'success' => true,
            'message' => 'Déconnexion réussie'
        ]);
    }

   public function terminalExecute(Request $request, Server $server)
{
    $request->validate(['command' => 'required|string']);
    $command = trim($request->command);

    try {
        // Connexion SSH réelle
        $ssh = \App\Services\SSHService::connect($server);

        // Exécution de la commande
        $result = \App\Services\SSHService::executeCommand($ssh, $command);

        // Fermer la connexion
        \App\Services\SSHService::disconnect($ssh);

        return response()->json([
            'status' => 'success',
            'success' => true,
            'output' => $result['output'],
            'exit_status' => $result['exit_status']
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'status' => 'error',
            'success' => false,
            'message' => 'Erreur lors de l\'exécution: ' . $e->getMessage(),
            'output' => ''
        ]);
    }
}


    // Simulate command execution
    private function simulateCommand($command, $server)
    {
        switch ($command) {
            case 'ls':
                return "total 8\ndrwxr-xr-x 2 {$server->username} {$server->username} 4096 " . now()->format('M d H:i') . " .\ndrwxr-xr-x 3 root root 4096 " . now()->format('M d H:i') . " ..";
            case 'pwd':
                return "/home/{$server->username}";
            case 'whoami':
                return $server->username;
            case 'date':
                return now()->format('D M d H:i:s Y');
            case 'clear':
                return '';
            default:
                if (str_starts_with($command, 'echo ')) {
                    return substr($command, 5);
                }
                return "bash: {$command}: command not found";
        }
    }

    // Helpers
    private function mapStatus($status)
    {
        $statusMap = [
            'active' => 'online',
            'inactive' => 'offline',
            'maintenance' => 'unknown'
        ];
        return $statusMap[$status] ?? 'unknown';
    }

    private function transformServer(Server $server)
    {
        return [
            'id' => (string) $server->id,
            'name' => $server->name,
            'host' => $server->ip,
            'port' => 22,
            'username' => $server->username,
            'authType' => 'password',
            'status' => $this->mapStatus($server->status),
            'description' => $server->description,
            'createdBy' => $server->user->username ?? $server->user->name ?? 'System',
            'createdAt' => $server->created_at->toISOString(),
        ];
    }

    private function currentUser()
    {
        $user = Auth::user();
        return [
            'id' => (string) ($user->id ?? ''),
            'username' => $user->username ?? $user->name ?? 'Guest',
            'role' => $user->role ?? 'user',
        ];
    }

    private function permissions()
    {
        return [
            'create' => true,
            'edit' => true,
            'delete' => true,
            'test' => true
        ];
    }
}
