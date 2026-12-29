<?php

namespace Modules\Categories\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Modules\Categories\Http\Requests\StoreCategoryRequest;
use Modules\Categories\Http\Requests\UpdateCategoryRequest;
use Modules\Categories\Models\Category;
use Modules\Categories\Services\CategoryService;

class CategoriesController extends Controller
{
    protected CategoryService $service;

    public function __construct(CategoryService $service)
    {
        $this->service = $service;
        $this->authorizeResource(Category::class, 'category');
    }

    public function indexWeb(Request $request): View
    {
        $sortBy = in_array($request->query('sort_by'), ['name', 'type']) ? $request->query('sort_by') : 'type';
        $sortDirection = in_array($request->query('sort_direction'), ['asc', 'desc']) ? $request->query('sort_direction') : 'asc';
        $categories = $this->service->getAllForUser($sortBy, $sortDirection);

        return view('categories::index', [
            'categories' => $categories,
            'sortBy' => $sortBy,
            'sortDirection' => $sortDirection,
        ]);
    }

    public function createWeb(): View
    {
        return view('categories::create');
    }

    public function showWeb(Request $request, Category $category): View
    {
        return view('categories::show', compact('category'));
    }

    public function editWeb(Category $category): View
    {
        return view('categories::edit', compact('category'));
    }

    public function storeWeb(StoreCategoryRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $this->service->createForUser($data);

        return redirect()->route('categories.web.index')->with('status', 'Categoria aggiunta!');
    }

    public function updateWeb(UpdateCategoryRequest $request, Category $category): RedirectResponse
    {
        $data = $request->validated();
        $this->service->update($category, $data);

        return redirect()->route('categories.web.index')->with('status', 'Categoria aggiornata!');
    }

    public function destroyWeb(Request $request, Category $category): RedirectResponse
    {
        $this->service->delete($category);

        return redirect()->route('categories.web.index')->with('status', 'Categoria eliminata!');
    }

    public function indexApi(Request $request): JsonResponse
    {
        $sortBy = in_array($request->query('sort_by'), ['name', 'type']) ? $request->query('sort_by') : 'type';
        $sortDirection = in_array($request->query('sort_direction'), ['asc', 'desc']) ? $request->query('sort_direction') : 'asc';
        $categories = $this->service->getAllForUser($sortBy, $sortDirection);

        return response()->json($categories);
    }

    public function showApi(Request $request, Category $category): JsonResponse
    {
        $this->authorize('view', $category);

        return response()->json($category);
    }

    public function storeApi(StoreCategoryRequest $request): JsonResponse
    {
        $data = $request->validated();
        $category = $this->service->createForUser($data);

        return response()->json($category, 201);
    }

    public function updateApi(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $this->authorize('update', $category);
        $data = $request->validated();
        $this->service->update($category, $data);

        return response()->json($category);
    }

    public function destroyApi(Request $request, Category $category): JsonResponse
    {
        $this->authorize('delete', $category);
        $this->service->delete($category);

        return response()->json(['success' => true], 204);
    }
}
