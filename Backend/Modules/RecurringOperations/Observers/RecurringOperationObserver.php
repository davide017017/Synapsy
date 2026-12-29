<?php

namespace Modules\RecurringOperations\Observers;

use Modules\AuditTrail\Services\AuditTrailService;
use Modules\RecurringOperations\Models\RecurringOperation;

class RecurringOperationObserver
{
    public function created(RecurringOperation $recOp): void
    {
        AuditTrailService::log(
            'created',
            $recOp,
            null,
            $recOp->toArray()
        );
    }

    public function updated(RecurringOperation $recOp): void
    {
        AuditTrailService::log(
            'updated',
            $recOp,
            $recOp->getOriginal(),
            $recOp->toArray()
        );
    }

    public function deleted(RecurringOperation $recOp): void
    {
        AuditTrailService::log(
            'deleted',
            $recOp,
            $recOp->getOriginal(),
            null
        );
    }

    public function restored(RecurringOperation $recOp): void
    {
        AuditTrailService::log(
            'restored',
            $recOp,
            $recOp->getOriginal(),
            $recOp->toArray()
        );
    }

    public function forceDeleted(RecurringOperation $recOp): void
    {
        AuditTrailService::log(
            'forceDeleted',
            $recOp,
            $recOp->getOriginal(),
            null
        );
    }
}
