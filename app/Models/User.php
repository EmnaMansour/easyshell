<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    // Rôles standardisés
    const ROLES = [
        'admin' => 'Administrateur',
        'admin_systeme' => 'Administrateur Système',
        'support' => 'Support Technique'
    ];

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'username' // Ajout pour la compatibilité
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // Relations
    public function servers()
    {
        return $this->hasMany(Server::class);
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

    public function assignedTickets()
    {
        return $this->hasMany(Ticket::class, 'assigned_to');
    }

    public function commandHistory()
    {
        return $this->hasMany(CommandHistory::class);
    }

    public function ticketMessages()
    {
        return $this->hasMany(TicketMessage::class);
    }

    // Méthodes de vérification des rôles - CORRIGÉES
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isAdminSystem(): bool
    {
        return $this->role === 'admin_systeme'; // Correspond à votre constante
    }

    public function isSupport(): bool
    {
        return $this->role === 'support';
    }

    // Méthodes de permissions pour les tickets - NOUVELLES
    public function canViewAllTickets(): bool
    {
        return $this->isAdmin() || $this->isAdminSystem();
    }

    public function canManageTickets(): bool
    {
        return $this->isAdminSystem(); // Seul admin système peut gérer
    }

    public function canCreateTickets(): bool
    {
        return $this->isSupport(); // Seul support peut créer
    }

    public function canRespondToTickets(): bool
    {
        return $this->isAdminSystem(); // Seul admin système peut répondre
    }

    // Méthodes de permissions générales
    public function canManageUsers(): bool
    {
        return $this->isAdmin();
    }

    public function canAccessServers(): bool
    {
        return in_array($this->role, ['admin', 'admin_systeme']);
    }

    public function canExecuteCommands(): bool
    {
        return in_array($this->role, ['admin', 'admin_systeme']);
    }

    public function canViewTerminal(): bool
    {
        return in_array($this->role, ['admin', 'admin_systeme', 'support']);
    }

    // Accesseur pour username (compatibilité)
    public function getUsernameAttribute()
    {
        return $this->attributes['username'] ?? $this->name;
    }

    // Valeur par défaut
    public function getRoleAttribute($value)
    {
        return $value ?? 'support';
    }

    public function getRoleLabelAttribute(): string
    {
        return self::ROLES[$this->role] ?? 'Inconnu';
    }
}
