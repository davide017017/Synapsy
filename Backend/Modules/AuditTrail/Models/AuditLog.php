<?php

namespace Modules\AuditTrail\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/**
 * Azione registrata su un modello, con lo stato prima e dopo (old_values, new_values).
 */
class AuditLog extends Model
{
    protected $table = 'audit_logs';

    protected $fillable = [
        'user_id',
        'action',
        'auditable_type',
        'auditable_id',
        'old_values',
        'new_values',
        'reason',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
    ];

    /** Modello su cui è stata eseguita l'azione (es. Spesa, Entrata). */
    public function auditable(): MorphTo
    {
        return $this->morphTo();
    }

    /** Utente che ha eseguito l'azione; null se eliminato. */
    public function user(): BelongsTo
    {
        return $this->belongsTo(\Modules\User\Models\User::class, 'user_id');
    }
}
