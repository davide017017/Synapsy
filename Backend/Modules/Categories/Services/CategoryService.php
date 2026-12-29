<?php

namespace Modules\Categories\Services;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Auth;
use Modules\Categories\Models\Category;

/**
 * Gestione delle categorie per l'utente autenticato.
 */
class CategoryService
{
    public function getAllForUser(string $sortBy = 'type', string $sortDirection = 'asc'): Collection
    {
        return Auth::user()
            ->categories()
            ->orderBy($sortBy, $sortDirection)
            ->get();
    }

    /**
     * Restituisce la categoria solo se appartiene all'utente autenticato.
     */
    public function findForUser(int $categoryId): ?Category
    {
        return Auth::user()
            ->categories()
            ->find($categoryId);
    }

    /**
     * @param  array{name: string, type: string, color?: string|null, icon?: string|null}  $data
     */
    public function createForUser(array $data): Category
    {
        return Auth::user()
            ->categories()
            ->create([
                'name' => $data['name'],
                'type' => $data['type'],
                'color' => $data['color'] ?? null,
                'icon' => $data['icon'] ?? null,
            ]);
    }

    /**
     * @param  array{name: string, type: string, color?: string|null, icon?: string|null}  $data
     */
    public function update(Category $category, array $data): Category
    {
        $category->update($data);

        return $category->fresh();
    }

    public function delete(Category $category): bool
    {
        return $category->delete();
    }
}
