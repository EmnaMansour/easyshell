<?php
namespace App\Traits;

use App\Models\Activity;

trait LogsActivity
{
    protected static function bootLogsActivity()
    {
        // Enregistrer l'activité lors de la création
        static::created(function ($model) {
            $model->logCreatedActivity();
        });

        // Enregistrer l'activité lors de la mise à jour
        static::updated(function ($model) {
            $model->logUpdatedActivity();
        });
    }

    public function logCreatedActivity()
    {
        $modelName = class_basename($this);
        $message = $this->getCreatedMessage();

        Activity::create([
            'type' => strtolower($modelName) . '_created',
            'message' => $message,
            'icon' => $this->getActivityIcon(),
            'related_id' => $this->id,
            'related_type' => get_class($this)
        ]);
    }

    public function logUpdatedActivity()
    {
        if ($this->isDirty('status')) {
            $modelName = class_basename($this);
            $message = $this->getUpdatedMessage();

            Activity::create([
                'type' => strtolower($modelName) . '_updated',
                'message' => $message,
                'icon' => $this->getActivityIcon(),
                'related_id' => $this->id,
                'related_type' => get_class($this)
            ]);
        }
    }

    // Méthodes à implémenter dans chaque modèle
    abstract protected function getCreatedMessage();
    abstract protected function getUpdatedMessage();
    abstract protected function getActivityIcon();
}
