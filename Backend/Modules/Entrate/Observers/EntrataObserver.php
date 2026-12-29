<?php

namespace Modules\Entrate\Observers;

use Modules\AuditTrail\Services\AuditTrailService;
use Modules\Entrate\Models\Entrata;

class EntrataObserver
{
    public function created(Entrata $entrata): void
    {
        AuditTrailService::log(
            'created',
            $entrata,
            null,
            $entrata->toArray()
        );
    }

    public function updated(Entrata $entrata): void
    {
        AuditTrailService::log(
            'updated',
            $entrata,
            $entrata->getOriginal(),
            $entrata->toArray()
        );
    }

    public function deleted(Entrata $entrata): void
    {
        AuditTrailService::log(
            'deleted',
            $entrata,
            $entrata->getOriginal(),
            null
        );
    }

    public function restored(Entrata $entrata): void
    {
        AuditTrailService::log(
            'restored',
            $entrata,
            $entrata->getOriginal(),
            $entrata->toArray()
        );
    }

    public function forceDeleted(Entrata $entrata): void
    {
        AuditTrailService::log(
            'forceDeleted',
            $entrata,
            $entrata->getOriginal(),
            null
        );
    }
}
