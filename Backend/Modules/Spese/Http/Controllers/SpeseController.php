<?php

namespace Modules\Spese\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Modules\Spese\Http\Requests\StoreSpesaRequest;
use Modules\Spese\Http\Requests\UpdateSpesaRequest;
use Modules\Spese\Models\Spesa;
use Modules\Spese\Services\SpeseService;
use Illuminate\Support\Facades\Auth;

class SpeseController extends Controller {
  protected SpeseService $service;

  public function __construct(SpeseService $service) {
    $this->service = $service;
  }

  public function indexWeb(Request $request): View {
    $user = $request->user();
    $filters = $request->only(['start_date', 'end_date', 'description', 'category_id']);
    $sortBy = $request->query('sort_by', 'date');
    $sortDirection = $request->query('sort_direction', 'desc');

    $spese = $this->service->getFilteredAndSortedForUser($user, $filters, $sortBy, $sortDirection);
    $categories = $this->service->getCategoriesForUser($user);

    return view('spese::spese.index', [
      'spese' => $spese,
      'categories' => $categories,
      'sortBy' => $sortBy,
      'sortDirection' => $sortDirection,
      'filterStartDate' => $filters['start_date'] ?? null,
      'filterEndDate' => $filters['end_date'] ?? null,
      'filterDescription' => $filters['description'] ?? null,
      'filterCategoryId' => $filters['category_id'] ?? null,
    ]);
  }

  public function createWeb(Request $request): View {
    $categories = $this->service->getCategoriesForUser($request->user());

    return view('spese::spese.create', compact('categories'));
  }

  public function editWeb(Request $request, Spesa $spesa): View {
    $this->authorize('update', $spesa);

    $categories = $this->service->getCategoriesForUser($request->user());

    return view('spese::spese.edit', compact('spesa', 'categories'));
  }

  public function showWeb(Request $request, Spesa $spesa): View {
    $this->authorize('view', $spesa);

    return view('spese::spese.show', compact('spesa'));
  }

  public function storeWeb(StoreSpesaRequest $request): RedirectResponse {
    $spesa = $this->service->createForUser($request->validated(), $request->user());

    return redirect()->route('spese.web.index')->with('status', 'Spesa aggiunta con successo!');
  }

  public function updateWeb(UpdateSpesaRequest $request, Spesa $spesa): RedirectResponse {
    $this->authorize('update', $spesa);

    $this->service->update($spesa, $request->validated());

    return redirect()->route('spese.web.index')->with('status', 'Spesa aggiornata con successo!');
  }

  public function destroyWeb(Request $request, Spesa $spesa): RedirectResponse {
    $this->authorize('delete', $spesa);

    $this->service->delete($spesa);

    return redirect()->route('spese.web.index')->with('status', 'Spesa eliminata con successo!');
  }

  public function indexApi(Request $request): JsonResponse {
    $validated = $request->validate([
      'start_date' => 'date|nullable',
      'end_date' => 'date|nullable',
      'description' => 'string|nullable',
      'category_id' => 'integer|nullable',
      'sort' => 'string|nullable',   // es: "-date,amount"
      'page' => 'integer|min:1|nullable',
      'per_page' => 'integer|min:1|max:100|nullable',
    ]);
    // Compatibilità: converte sort_by/sort_direction nel formato di sort
    $sort = $validated['sort'] ?? null;
    if ($sort === null) {
      $legacyCol = $request->query('sort_by');
      $legacyDir = $request->query('sort_direction', 'desc');
      if ($legacyCol) {
        $sort = ($legacyDir === 'desc' ? '-' : '') . $legacyCol;
      }
    }
    $sort = $sort ?: '-date';
    $page = (int) ($validated['page'] ?? 1);
    $perPage = (int) ($validated['per_page'] ?? 50);

    $filters = [
      'start_date' => $validated['start_date'] ?? null,
      'end_date' => $validated['end_date'] ?? null,
      'description' => $validated['description'] ?? null,
      'category_id' => $validated['category_id'] ?? null,
    ];
    $spese = $this->service->listForUserPaginated($request->user(), $filters, $sort, $page, $perPage);
    // Compatibilità: senza page/per_page (o con legacy=1) restituisce una lista non paginata
    $legacy = ! $request->hasAny(['page', 'per_page']) || $request->boolean('legacy', false);

    return response()->json($legacy ? $spese->items() : $spese);
  }

  public function showApi(Request $request, Spesa $spesa): JsonResponse {
    $this->authorize('view', $spesa);

    return response()->json($spesa);
  }

  public function storeApi(StoreSpesaRequest $request): JsonResponse {
    try {
      $spesa = $this->service->createForUser($request->validated(), $request->user());
    } catch (UniqueConstraintViolationException) {
      return response()->json([
        'message' => 'Esiste già una spesa con questa descrizione e data.',
        'errors'  => ['description' => ['Descrizione già presente per questa data.']],
      ], 422);
    }

    return response()->json($spesa, 201);
  }

  public function updateApi(UpdateSpesaRequest $request, Spesa $spesa): JsonResponse {
    $this->authorize('update', $spesa);

    try {
      $this->service->update($spesa, $request->validated());
    } catch (UniqueConstraintViolationException) {
      return response()->json([
        'message' => 'Esiste già una spesa con questa descrizione e data.',
        'errors'  => ['description' => ['Descrizione già presente per questa data.']],
      ], 422);
    }

    return response()->json($spesa->fresh());
  }

  public function destroyApi(Request $request, Spesa $spesa): JsonResponse {
    $this->authorize('delete', $spesa);

    $this->service->delete($spesa);

    return response()->json(['success' => true], 204);
  }

  public function moveCategory(Request $request): JsonResponse {
    $request->validate([
      'oldCategoryId' => 'required|integer',
      'newCategoryId' => [
        'required',
        'integer',
        Rule::exists('categories', 'id')
          ->where('user_id', Auth::id())
          ->where('type', 'spesa'),
      ],
    ]);

    \Modules\Spese\Models\Spesa::where('category_id', $request->oldCategoryId)
      ->where('user_id', Auth::id())
      ->update(['category_id' => $request->newCategoryId]);

    return response()->json(['status' => 'ok']);
  }
}
