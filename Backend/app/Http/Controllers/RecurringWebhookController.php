<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Modules\RecurringOperations\Jobs\ProcessRecurringOperation;
use Modules\RecurringOperations\Models\RecurringOperation;

/**
 * Trigger esterno delle ricorrenze, per hosting dove lo scheduler non gira in modo affidabile
 * (es. istanze che vanno in sleep). Un cron esterno chiama ogni 5-10 minuti
 * GET /api/v1/internal/process-recurring con header X-Cron-Token: <CRON_SECRET>.
 * Autenticazione machine-to-machine tramite token segreto, non Sanctum.
 */
class RecurringWebhookController extends Controller
{
    public function process(Request $request): JsonResponse
    {
        $expectedToken = config('app.cron_secret');

        if (! $expectedToken) {
            Log::warning('[RecurringWebhook] CRON_SECRET non configurato.');
            return response()->json(['error' => 'Endpoint non configurato'], 500);
        }

        // Solo header: un token nell'URL finirebbe nei log di server e proxy.
        $providedToken = $request->header('X-Cron-Token');

        if (! hash_equals((string) $expectedToken, (string) $providedToken)) {
            Log::warning('[RecurringWebhook] Token non valido.', ['ip' => $request->ip()]);
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $rules = RecurringOperation::whereRaw('is_active = true')
            ->where('next_occurrence_date', '<=', Carbon::today()->endOfDay())
            ->get();

        $count = $rules->count();

        if ($count === 0) {
            return response()->json([
                'status'    => 'ok',
                'processed' => 0,
                'message'   => 'Nessuna ricorrente scaduta.',
            ]);
        }

        // Job eseguito inline: senza un queue worker persistente la coda non verrebbe processata.
        // Il loop di catch-up del job recupera le date arretrate.
        $processed = 0;
        $errors    = 0;

        foreach ($rules as $rule) {
            try {
                (new ProcessRecurringOperation($rule))->handle();
                $processed++;
            } catch (\Throwable $e) {
                $errors++;
                Log::error("[RecurringWebhook] Errore su regola ID {$rule->id}: {$e->getMessage()}");
            }
        }

        Log::info("[RecurringWebhook] Completato: {$processed} ok, {$errors} errori.");

        return response()->json([
            'status'    => 'ok',
            'processed' => $processed,
            'errors'    => $errors,
            'timestamp' => now()->toIso8601String(),
        ]);
    }
}
