<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\LogsActivity;

class Server extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = [
        'user_id',
        'name',
        'ip',
        'username',
        'password',
        'description',
        'status',
        'ssh_key',
    ];

    protected $hidden = [
        'password', // Cacher le mot de passe par défaut
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Relation avec le modèle User
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Décrypter le mot de passe si nécessaire
     */
    public function getDecryptedPasswordAttribute(): ?string
    {
        return $this->password ? decrypt($this->password) : null;
    }

    /**
     * Générer un uptime simulé basé sur le statut
     */
    public function getUptimeAttribute(): string
    {
        if ($this->status === 'offline') {
            return '0.0%';
        }

        $days = $this->created_at->diffInDays(now());
        $baseUptime = $this->status === 'online' ? 99.9 : 95.0;
        $uptime = max(90, $baseUptime - ($days * 0.05));

        return number_format($uptime, 1) . '%';
    }

    /**
     * CPU usage simulé (vous pouvez remplacer par de vraies métriques)
     */
    public function getCpuUsageAttribute(): int
    {
        if ($this->status === 'offline') {
            return 0;
        }

        // Simulation basée sur l'ID du serveur pour avoir des valeurs constantes
        $seed = $this->id * 7;
        return ($seed % 80) + 10; // Entre 10 et 90%
    }

    /**
     * Memory usage simulé (vous pouvez remplacer par de vraies métriques)
     */
    public function getMemoryUsageAttribute(): int
    {
        if ($this->status === 'offline') {
            return 0;
        }

        // Simulation basée sur l'ID du serveur pour avoir des valeurs constantes
        $seed = $this->id * 13;
        return ($seed % 70) + 15; // Entre 15 et 85%
    }

    /**
     * Scope pour les serveurs en ligne
     */
    public function scopeOnline($query)
    {
        return $query->where('status', 'online');
    }

    /**
     * Scope pour les serveurs hors ligne
     */
    public function scopeOffline($query)
    {
        return $query->where('status', 'offline');
    }

    /**
     * Scope pour les serveurs avec avertissement
     */
    public function scopeWarning($query)
    {
        return $query->where('status', 'warning');
    }

    // Méthodes requises par le trait LogsActivity

    protected function getCreatedMessage(): string
    {
        $userName = $this->user ? $this->user->username ?? $this->user->name : 'System';
        return "New server '{$this->name}' ({$this->ip}) has been added by {$userName}";
    }

    protected function getUpdatedMessage(): string
    {
        if ($this->isDirty('status')) {
            $oldStatus = $this->getOriginal('status');
            $newStatus = $this->status;

            $statusMessages = [
                'online' => 'came online and is now operational',
                'offline' => 'went offline and requires attention',
                'warning' => 'is experiencing issues and needs monitoring',
                'maintenance' => 'is under maintenance'
            ];

            $message = $statusMessages[$newStatus] ?? "status changed to {$newStatus}";
            return "Server '{$this->name}' {$message}";
        }

        if ($this->isDirty('name')) {
            $oldName = $this->getOriginal('name');
            return "Server '{$oldName}' has been renamed to '{$this->name}'";
        }

        if ($this->isDirty('ip')) {
            $oldIp = $this->getOriginal('ip');
            return "Server '{$this->name}' IP address changed from {$oldIp} to {$this->ip}";
        }

        return "Server '{$this->name}' configuration has been updated";
    }

    protected function getActivityIcon(): string
    {
        return 'server';
    }

    /**
     * Méthode helper pour créer des activités personnalisées
     */
    public function logCustomActivity(string $action, string $message = null, int $userId = null): void
    {
        $message = $message ?? "Server '{$this->name}' {$action}";

        Activity::create([
            'type' => 'server_' . $action,
            'message' => $message,
            'icon' => $this->getActivityIcon(),
            'user_id' => $userId ?? auth()->id(),
            'related_id' => $this->id,
            'related_type' => get_class($this),
            'data' => [
                'server_name' => $this->name,
                'server_ip' => $this->ip,
                'server_status' => $this->status,
                'action' => $action
            ]
        ]);
    }

    /**
     * Méthodes pour logger des actions spécifiques
     */
    public function logConnectionAttempt(bool $successful = true, int $userId = null): void
    {
        $message = $successful
            ? "Successfully connected to server '{$this->name}' via SSH"
            : "Failed to connect to server '{$this->name}' - connection timeout";

        $this->logCustomActivity(
            $successful ? 'connected' : 'connection_failed',
            $message,
            $userId
        );
    }

    public function logMaintenanceStart(int $userId = null): void
    {
        $this->logCustomActivity(
            'maintenance_started',
            "Maintenance mode activated for server '{$this->name}'",
            $userId
        );
    }

    public function logMaintenanceEnd(int $userId = null): void
    {
        $this->logCustomActivity(
            'maintenance_completed',
            "Maintenance completed for server '{$this->name}' - server is operational",
            $userId
        );
    }

    public function logBackup(bool $successful = true, int $userId = null): void
    {
        $message = $successful
            ? "Backup completed successfully for server '{$this->name}'"
            : "Backup failed for server '{$this->name}' - manual intervention required";

        $this->logCustomActivity(
            $successful ? 'backup_success' : 'backup_failed',
            $message,
            $userId
        );
    }

    public function logSecurityUpdate(string $updateType = 'security patch', int $userId = null): void
    {
        $this->logCustomActivity(
            'security_update',
            "Security update ({$updateType}) applied to server '{$this->name}'",
            $userId
        );
    }

    /**
     * Événements du modèle pour des activités automatiques supplémentaires
     */
    protected static function booted()
    {
        // Lorsqu'un serveur est supprimé
        static::deleting(function ($server) {
            $userName = auth()->user()->username ?? auth()->user()->name ?? 'System';
            Activity::create([
                'type' => 'server_deleted',
                'message' => "Server '{$server->name}' ({$server->ip}) has been removed by {$userName}",
                'icon' => 'trash',
                'user_id' => auth()->id(),
                'data' => [
                    'server_name' => $server->name,
                    'server_ip' => $server->ip,
                    'deleted_by' => $userName
                ]
            ]);
        });
    }
}
