<?php

namespace Modules\Spese\Observers;

use Modules\AuditTrail\Services\AuditTrailService;
use Modules\Spese\Models\Spesa;

class SpesaObserver
{
    public function created(Spesa $spesa): void
    {
        AuditTrailService::log(
            'created',
            $spesa,
            null,
            $spesa->toArray()
        );
    }

    public function updated(Spesa $spesa): void
    {
        AuditTrailService::log(
            'updated',
            $spesa,
            $spesa->getOriginal(),
            $spesa->toArray()
        );
    }

    public function deleted(Spesa $spesa): void
    {
        AuditTrailService::log(
            'deleted',
            $spesa,
            $spesa->getOriginal(),
            null
        );
    }

    public function restored(Spesa $spesa): void
    {
        AuditTrailService::log(
            'restored',
            $spesa,
            $spesa->getOriginal(),
            $spesa->toArray()
        );
    }

    public function forceDeleted(Spesa $spesa): void
    {
        AuditTrailService::log(
            'forceDeleted',
            $spesa,
            $spesa->getOriginal(),
            null
        );
    }
}
