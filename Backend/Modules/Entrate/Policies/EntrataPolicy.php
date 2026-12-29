<?php

namespace Modules\Entrate\Policies;

use Modules\Entrate\Models\Entrata;
use Modules\User\Models\User;

class EntrataPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Entrata $entrata): bool
    {
        return $user->id === $entrata->user_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Entrata $entrata): bool
    {
        return $user->id === $entrata->user_id;
    }

    public function delete(User $user, Entrata $entrata): bool
    {
        return $user->id === $entrata->user_id;
    }

    public function restore(User $user, Entrata $entrata): bool
    {
        return false;
    }

    public function forceDelete(User $user, Entrata $entrata): bool
    {
        return false;
    }
}
