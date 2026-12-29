<?php

namespace Modules\Entrate\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Modules\Entrate\Http\Requests\StoreEntrataRequest;
use Modules\Entrate\Http\Requests\UpdateEntrataRequest;
use Modules\Entrate\Models\Entrata;
use Modules\Entrate\Services\EntrateService;
use Illuminate\Support\Facades\Auth;

class EntrateController extends Controller {
  protected EntrateService $service;

  public function __construct(EntrateService $service) {
    $this->service = $service;
  }

  public function indexWeb(Request $request): View {
    $user = $request->user();
    $filters = $request->only(['start_date', 'end_date', 'description', 'category_id']);
    $sortBy = $request->query('sort_by', 'date');
    $sortDirection = $request->query('sort_direction', 'desc');

    $entrate = $this->service->getFilteredAndSortedForUser($user, $filters, $sortBy, $sortDirection);
    $categories = $this->service->getCategoriesForUser($user);

    return view('entrate::entrate.index', [
      'entrate' => $entrate,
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

    return view('entrate::entrate.create', compact('categories'));
  }

  public function editWeb(Request $request, Entrata $entrata): View {
    $this->authorize('update', $entrata);

    $categories = $this->service->getCategoriesForUser($request->user());

    return view('entrate::entrate.edit', compact('entrata', 'categories'));
  }

  public function showWeb(Request $request, Entrata $entrata): View {
    $this->authorize('view', $entrata);

    return view('entrate::entrate.show', compact('entrata'));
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

    $entrate = $this->service->listForUserPaginated($request->user(), $filters, $sort, $page, $perPage);
    // Compatibilità: senza page/per_page (o con legacy=1) restituisce una lista non paginata
    $legacy = ! $request->hasAny(['page', 'per_page']) || $request->boolean('legacy', false);

    return response()->json($legacy ? $entrate->items() : $entrate);
  }

  public function showApi(Request $request, Entrata $entrata): JsonResponse {
    $this->authorize('view', $entrata);

    return response()->json($entrata);
  }

  public function storeApi(StoreEntrataRequest $request): JsonResponse {
    try {
      $entrata = $this->service->createForUser($request->validated(), $request->user());
    } catch (UniqueConstraintViolationException) {
      return response()->json([
        'message' => "Esiste già un'entrata con questa descrizione e data.",
        'errors'  => ['description' => ['Descrizione già presente per questa data.']],
      ], 422);
    }

    return response()->json($entrata, 201);
  }

  public function updateApi(UpdateEntrataRequest $request, Entrata $entrata): JsonResponse {
    $this->authorize('update', $entrata);

    try {
      $this->service->update($entrata, $request->validated());
    } catch (UniqueConstraintViolationException) {
      return response()->json([
        'message' => "Esiste già un'entrata con questa descrizione e data.",
        'errors'  => ['description' => ['Descrizione già presente per questa data.']],
      ], 422);
    }

    return response()->json($entrata->fresh());
  }

  public function destroyApi(Request $request, Entrata $entrata): JsonResponse {
    $this->authorize('delete', $entrata);

    $this->service->delete($entrata);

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
          ->where('type', 'entrata'),
      ],
    ]);

    \Modules\Entrate\Models\Entrata::where('category_id', $request->oldCategoryId)
      ->where('user_id', Auth::id())
      ->update(['category_id' => $request->newCategoryId]);

    return response()->json(['status' => 'ok']);
  }

  public function storeWeb(StoreEntrataRequest $request): RedirectResponse {
    $entrata = $this->service->createForUser($request->validated(), $request->user());

    return redirect()->route('entrate.web.index')->with('status', 'Entrata aggiunta con successo!');
  }

  public function updateWeb(UpdateEntrataRequest $request, Entrata $entrata): RedirectResponse {
    $this->authorize('update', $entrata);

    $this->service->update($entrata, $request->validated());

    return redirect()->route('entrate.web.index')->with('status', 'Entrata aggiornata con successo!');
  }

  public function destroyWeb(Request $request, Entrata $entrata): RedirectResponse {
    $this->authorize('delete', $entrata);

    $this->service->delete($entrata);

    return redirect()->route('entrate.web.index')->with('status', 'Entrata eliminata con successo!');
  }
}
