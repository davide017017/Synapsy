<?php

namespace Modules\Spese\Policies;

use Modules\Spese\Models\Spesa;
use Modules\User\Models\User;

class SpesaPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Spesa $spesa): bool
    {
        return $user->id === $spesa->user_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Spesa $spesa): bool
    {
        return $user->id === $spesa->user_id;
    }

    public function delete(User $user, Spesa $spesa): bool
    {
        return $user->id === $spesa->user_id;
    }

    public function restore(User $user, Spesa $spesa): bool
    {
        return false;
    }

    public function forceDelete(User $user, Spesa $spesa): bool
    {
        return false;
    }
}
