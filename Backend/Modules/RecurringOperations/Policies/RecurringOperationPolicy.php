<?php

namespace Modules\RecurringOperations\Policies;

use Modules\RecurringOperations\Models\RecurringOperation;
use Modules\User\Models\User;

class RecurringOperationPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, RecurringOperation $operation): bool
    {
        return $user->id === $operation->user_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, RecurringOperation $operation): bool
    {
        return $user->id === $operation->user_id;
    }

    public function delete(User $user, RecurringOperation $operation): bool
    {
        return $user->id === $operation->user_id;
    }

    public function restore(User $user, RecurringOperation $operation): bool
    {
        return false;
    }

    public function forceDelete(User $user, RecurringOperation $operation): bool
    {
        return false;
    }
}
