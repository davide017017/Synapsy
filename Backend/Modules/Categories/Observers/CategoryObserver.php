<?php

namespace Modules\Categories\Observers;

use Modules\AuditTrail\Services\AuditTrailService;
use Modules\Categories\Models\Category;

class CategoryObserver
{
    public function created(Category $category): void
    {
        AuditTrailService::log(
            'created',
            $category,
            null,
            $category->toArray()
        );
    }

    public function updated(Category $category): void
    {
        AuditTrailService::log(
            'updated',
            $category,
            $category->getOriginal(),
            $category->toArray()
        );
    }

    public function deleted(Category $category): void
    {
        AuditTrailService::log(
            'deleted',
            $category,
            $category->getOriginal(),
            null
        );
    }

    public function restored(Category $category): void
    {
        AuditTrailService::log(
            'restored',
            $category,
            $category->getOriginal(),
            $category->toArray()
        );
    }

    public function forceDeleted(Category $category): void
    {
        AuditTrailService::log(
            'forceDeleted',
            $category,
            $category->getOriginal(),
            null
        );
    }
}
