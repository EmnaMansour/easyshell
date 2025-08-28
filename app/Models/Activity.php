<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Activity extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'message',
        'icon',
        'data',
        'user_id',
        'related_id',
        'related_type'
    ];

    protected $casts = [
        'data' => 'array'
    ];

    // Relations
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function related()
    {
        return $this->morphTo();
    }

    // Scope pour récupérer les activités récentes
    public function scopeRecent($query, $limit = 10)
    {
        return $query->orderBy('created_at', 'desc')->limit($limit);
    }

    // Accesseur pour le temps formaté
    public function getTimeAgoAttribute()
    {
        $diff = $this->created_at->diffInMinutes(now());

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

    // Méthodes statiques pour créer facilement des activités
    public static function logServerActivity($server, $type, $message, $userId = null)
    {
        return self::create([
            'type' => 'server_' . $type,
            'message' => $message,
            'icon' => 'server',
            'user_id' => $userId,
            'related_id' => $server->id,
            'related_type' => get_class($server),
            'data' => [
                'server_name' => $server->name,
                'server_status' => $server->status
            ]
        ]);
    }

    public static function logUserActivity($user, $type, $message)
    {
        return self::create([
            'type' => 'user_' . $type,
            'message' => $message,
            'icon' => 'user',
            'related_id' => $user->id,
            'related_type' => get_class($user),
            'data' => [
                'username' => $user->username ?? $user->name
            ]
        ]);
    }

    public static function logTicketActivity($ticket, $type, $message, $userId = null)
    {
        return self::create([
            'type' => 'ticket_' . $type,
            'message' => $message,
            'icon' => $type === 'resolved' ? 'check' : 'ticket',
            'user_id' => $userId,
            'related_id' => $ticket->id,
            'related_type' => get_class($ticket),
            'data' => [
                'ticket_id' => $ticket->id,
                'ticket_status' => $ticket->status
            ]
        ]);
    }

    public static function logSystemActivity($type, $message, $userId = null)
    {
        return self::create([
            'type' => 'system_' . $type,
            'message' => $message,
            'icon' => self::getSystemIcon($type),
            'user_id' => $userId
        ]);
    }

    private static function getSystemIcon($type)
    {
        $icons = [
            'backup' => 'backup',
            'maintenance' => 'settings',
            'update' => 'update',
            'security' => 'shield',
            'performance' => 'trending'
        ];

        return $icons[$type] ?? 'system';
    }
}
