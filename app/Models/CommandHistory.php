<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CommandHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'server_id',
        'command',
        'output',
        'exit_status',
        'execution_time',
        'executed_at'
    ];

    protected $casts = [
        'exit_status' => 'integer',
        'execution_time' => 'float',
        'executed_at' => 'datetime'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function server()
    {
        return $this->belongsTo(Server::class);
    }
}
