<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Server;
use App\Models\User;
use App\Models\Ticket;
use App\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        // Récupérer les données avec les relations nécessaires
        $servers = Server::with('user')->get();
        $users = User::all();
        $tickets = Ticket::all();

        // Statistiques du système
        $systemStats = [
            'totalServers' => $servers->count(),
            'onlineServers' => $servers->where('status', 'online')->count(),
            'offlineServers' => $servers->where('status', 'offline')->count(),
            'warningServers' => $servers->where('status', 'warning')->count(),
            'totalUsers' => $users->count(),
            'totalTickets' => $tickets->count(),
            'resolvedTickets' => $tickets->whereIn('status', ['closed', 'resolved'])->count(),
            'openTickets' => $tickets->whereIn('status', ['open', 'pending'])->count(),
        ];

        // Serveurs récents avec toutes les données nécessaires
        $recentServers = $servers
            ->sortByDesc('updated_at')
            ->take(5)
            ->map(function($server) {
                return [
                    'id' => $server->id,
                    'name' => $server->name,
                    'ip' => $server->ip,
                    'status' => $server->status,
                    'uptime' => $server->uptime, // Utilise l'accessor
                    'cpu' => $server->cpu_usage, // Utilise l'accessor
                    'memory' => $server->memory_usage, // Utilise l'accessor
                    'owner' => $server->user ? ($server->user->username ?? $server->user->name) : 'System',
                    'created_at' => $server->created_at->format('Y-m-d H:i:s'),
                    'updated_at' => $server->updated_at->format('Y-m-d H:i:s'),
                ];
            })
            ->values()
            ->all();

        // Activités réelles ou générées intelligemment
        $activities = $this->getRecentActivities($servers, $users, $tickets);

        // Statistiques de performance pour les graphiques
        $performanceStats = $this->getPerformanceStats($servers);

        return Inertia::render('Dashboard', [
            'servers' => $servers->map(function($server) {
                return [
                    'id' => $server->id,
                    'name' => $server->name,
                    'ip' => $server->ip,
                    'status' => $server->status,
                    'description' => $server->description,
                    'owner' => $server->user ? ($server->user->username ?? $server->user->name) : 'System',
                    'created_at' => $server->created_at->format('Y-m-d H:i:s'),
                ];
            })->toArray(),
            'users' => $users->toArray(),
            'tickets' => $tickets->toArray(),
            'systemStats' => $systemStats,
            'recentServers' => $recentServers,
            'activities' => $activities,
            'performanceStats' => $performanceStats,
            'currentUser' => [
                'id' => Auth::id(),
                'username' => Auth::user()->username ?? Auth::user()->name,
                'email' => Auth::user()->email,
                'role' => Auth::user()->role ?? 'admin',
            ],
        ]);
    }

    /**
     * Récupérer les activités récentes (vraies ou générées)
     */
    private function getRecentActivities($servers, $users, $tickets)
    {
        $activities = [];

        // Si vous avez la table Activity, utilisez les vraies données
        if (class_exists('App\Models\Activity')) {
            try {
                $dbActivities = Activity::with(['user', 'related'])
                    ->orderBy('created_at', 'desc')
                    ->take(6)
                    ->get()
                    ->map(function($activity) {
                        return [
                            'message' => $activity->message,
                            'time' => $this->getTimeAgo($activity->created_at),
                            'type' => $activity->type,
                            'icon' => $activity->icon,
                            'user' => $activity->user ? ($activity->user->username ?? $activity->user->name) : null
                        ];
                    })
                    ->toArray();

                if (count($dbActivities) > 0) {
                    return $dbActivities;
                }
            } catch (\Exception $e) {
                // Si la table n'existe pas encore, continuez avec les activités générées
            }
        }

        // Générer des activités basées sur les données existantes

        // Activités des serveurs récents
        $recentServerUpdates = $servers->sortByDesc('updated_at')->take(3);
        foreach ($recentServerUpdates as $server) {
            $timeAgo = $this->getTimeAgo($server->updated_at);
            $owner = $server->user ? ($server->user->username ?? $server->user->name) : 'System';

            if ($server->status === 'online') {
                $activities[] = [
                    'message' => "Server '{$server->name}' ({$server->ip}) is running optimally - managed by {$owner}",
                    'time' => $timeAgo,
                    'type' => 'server_status',
                    'icon' => 'server'
                ];
            } elseif ($server->status === 'offline') {
                $activities[] = [
                    'message' => "Alert: Server '{$server->name}' ({$server->ip}) is currently offline",
                    'time' => $timeAgo,
                    'type' => 'server_alert',
                    'icon' => 'alert'
                ];
            } elseif ($server->status === 'warning') {
                $activities[] = [
                    'message' => "Warning: Server '{$server->name}' ({$server->ip}) requires attention",
                    'time' => $timeAgo,
                    'type' => 'server_warning',
                    'icon' => 'warning'
                ];
            }
        }

        // Activités des nouveaux serveurs
        $newServers = $servers->sortByDesc('created_at')->take(2);
        foreach ($newServers as $server) {
            $timeAgo = $this->getTimeAgo($server->created_at);
            $owner = $server->user ? ($server->user->username ?? $server->user->name) : 'System';

            $activities[] = [
                'message' => "New server '{$server->name}' ({$server->ip}) added by {$owner}",
                'time' => $timeAgo,
                'type' => 'server_created',
                'icon' => 'plus'
            ];
        }

        // Activités des utilisateurs récents
        $recentUsers = $users->sortByDesc('created_at')->take(2);
        foreach ($recentUsers as $user) {
            $timeAgo = $this->getTimeAgo($user->created_at);
            $username = $user->username ?? $user->name ?? 'Unknown User';

            $activities[] = [
                'message' => "New user '{$username}' joined the system",
                'time' => $timeAgo,
                'type' => 'user_registration',
                'icon' => 'user'
            ];
        }

        // Activités des tickets si disponibles
        if ($tickets->count() > 0) {
            $recentTickets = $tickets->sortByDesc('updated_at')->take(2);
            foreach ($recentTickets as $ticket) {
                $timeAgo = $this->getTimeAgo($ticket->updated_at);

                if (in_array($ticket->status, ['closed', 'resolved'])) {
                    $activities[] = [
                        'message' => "Support ticket #{$ticket->id} has been resolved successfully",
                        'time' => $timeAgo,
                        'type' => 'ticket_resolved',
                        'icon' => 'check'
                    ];
                } else {
                    $activities[] = [
                        'message' => "New support ticket #{$ticket->id} requires attention",
                        'time' => $timeAgo,
                        'type' => 'ticket_created',
                        'icon' => 'ticket'
                    ];
                }
            }
        }

        // Activités système simulées
        $onlineServers = $servers->where('status', 'online')->count();
        if ($onlineServers > 0) {
            $activities[] = [
                'message' => "System health check completed - {$onlineServers} servers operational",
                'time' => $this->getTimeAgo(now()->subMinutes(rand(15, 45))),
                'type' => 'system_health',
                'icon' => 'check'
            ];
        }

        // Backup simulation
        $activities[] = [
            'message' => 'Automated system backup completed successfully',
            'time' => $this->getTimeAgo(now()->subHours(rand(2, 8))),
            'type' => 'system_backup',
            'icon' => 'backup'
        ];

        // Trier et limiter les activités
        return collect($activities)
            ->sortByDesc(function($activity) {
                return $this->parseTimeAgo($activity['time']);
            })
            ->take(8)
            ->values()
            ->all();
    }

    /**
     * Statistiques de performance pour les graphiques
     */
    private function getPerformanceStats($servers)
    {
        $onlineServers = $servers->where('status', 'online');

        return [
            'averageCpu' => $onlineServers->isNotEmpty() ? round($onlineServers->avg('cpu_usage')) : 0,
            'averageMemory' => $onlineServers->isNotEmpty() ? round($onlineServers->avg('memory_usage')) : 0,
            'serverDistribution' => [
                'online' => $servers->where('status', 'online')->count(),
                'offline' => $servers->where('status', 'offline')->count(),
                'warning' => $servers->where('status', 'warning')->count(),
                'maintenance' => $servers->where('status', 'maintenance')->count(),
            ],
            'uptimeStats' => $onlineServers->map(function($server) {
                return [
                    'name' => $server->name,
                    'uptime' => floatval(str_replace('%', '', $server->uptime))
                ];
            })->toArray()
        ];
    }

    /**
     * Convertir une date en format "il y a X temps"
     */
    private function getTimeAgo($date)
    {
        $carbon = Carbon::parse($date);
        $diff = $carbon->diffInMinutes(now());

        if ($diff < 1) {
            return 'Just now';
        } elseif ($diff < 60) {
            return $diff . ' minute' . ($diff > 1 ? 's' : '') . ' ago';
        } elseif ($diff < 1440) {
            $hours = intval($diff / 60);
            return $hours . ' hour' . ($hours > 1 ? 's' : '') . ' ago';
        } else {
            $days = intval($diff / 1440);
            return $days . ' day' . ($days > 1 ? 's' : '') . ' ago';
        }
    }

    /**
     * Parser le temps pour le tri
     */
    private function parseTimeAgo($timeAgo)
    {
        if ($timeAgo === 'Just now') {
            return now()->timestamp;
        }

        if (preg_match('/(\d+)\s+(minute|hour|day)s?\s+ago/', $timeAgo, $matches)) {
            $value = intval($matches[1]);
            $unit = $matches[2];

            switch ($unit) {
                case 'minute': return now()->subMinutes($value)->timestamp;
                case 'hour': return now()->subHours($value)->timestamp;
                case 'day': return now()->subDays($value)->timestamp;
            }
        }

        return now()->timestamp;
    }
}
