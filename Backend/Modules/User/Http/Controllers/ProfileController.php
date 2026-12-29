<?php

namespace Modules\User\Http\Controllers;

use ApiResponse;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Modules\User\Http\Requests\ProfileUpdateRequest;
use Modules\User\Services\ReseedDemoDataService;
use Modules\User\Support\AvatarPresets;

class ProfileController extends Controller
{
    public function edit(Request $request)
    {
        if ($request->wantsJson()) {
            return response()->json([
                'data' => $request->user(),
            ]);
        }

        return view('profile.edit', [
            'user' => $request->user(),
        ]);
    }

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        $avatarUrl = null;
        $avatarPath = $user->avatar;
        if ($avatarPath && Storage::disk('public')->exists($avatarPath)) {
            $avatarUrl = asset('storage/'.$avatarPath);
        }

        return ApiResponse::success('Profilo corrente.', [
            'id' => $user->id,
            'name' => $user->name,
            'surname' => $user->surname,
            'username' => $user->username,
            'email' => $user->email,
            'pending_email' => $user->pending_email,
            'theme' => $user->theme,
            'avatar' => $avatarPath,
            'avatar_url' => $avatarUrl,
            'is_admin' => (bool) $user->is_admin,
            'is_demo' => (bool) $user->is_demo,
        ]);
    }

    public function update(ProfileUpdateRequest $request): JsonResponse|RedirectResponse
    {
        /** @var \Illuminate\Http\Request $request */
        $user = $request->user();

        $data = $request->validated();

        // L'avatar è gestito a parte, sotto
        unset($data['avatar']);

        if (array_key_exists('email', $data) && $data['email'] !== $user->email) {
            if ($user->pending_email) {
                return ApiResponse::error('Hai già una richiesta di cambio email in sospeso.', null, 422);
            }
            $user->pending_email = $data['email'];
            unset($data['email']);
            $user->sendPendingEmailVerificationNotification();
        }

        $user->fill($data);

        if ($request->hasFile('avatar')) {
            $this->deleteOwnUploadedAvatar($user);
            $user->avatar = $request->file('avatar')->store(AvatarPresets::uploadDirectory($user->id), 'public');
        } elseif ($request->filled('avatar')) {
            if ($request->input('avatar') !== $user->avatar) {
                $this->deleteOwnUploadedAvatar($user);
            }
            $user->avatar = $request->input('avatar');
        } elseif ($request->has('avatar') && $request->input('avatar') === '') {
            $this->deleteOwnUploadedAvatar($user);
            $user->avatar = null;
        }

        $user->save();

        $avatarUrl = null;
        $avatarPath = $user->avatar;
        if ($avatarPath && Storage::disk('public')->exists($avatarPath)) {
            $avatarUrl = asset('storage/'.$avatarPath);
        }

        return $request->wantsJson()
            ? ApiResponse::success('Profilo aggiornato.', [

                'id' => $user->id,
                'name' => $user->name,
                'surname' => $user->surname,
                'username' => $user->username,
                'email' => $user->email,
                'pending_email' => $user->pending_email,
                'theme' => $user->theme,
                'avatar' => $avatarPath,
                'avatar_url' => $avatarUrl,
            ])
            : Redirect::route('profile.edit')->with('status', 'profile-updated');
    }

    public function cancelPendingEmail(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->pending_email) {
            return ApiResponse::error('Nessun cambio email in sospeso.', null, 400);
        }

        $user->pending_email = null;
        $user->save();

        $avatarUrl = null;
        $avatarPath = $user->avatar;
        if ($avatarPath && Storage::disk('public')->exists($avatarPath)) {
            $avatarUrl = asset('storage/'.$avatarPath);
        }

        return ApiResponse::success('Richiesta annullata.', [
            'id' => $user->id,
            'name' => $user->name,
            'surname' => $user->surname,
            'username' => $user->username,
            'email' => $user->email,
            'pending_email' => $user->pending_email,
            'theme' => $user->theme,
            'avatar' => $avatarPath,
            'avatar_url' => $avatarUrl,
        ]);
    }

    public function resendPendingEmail(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->pending_email) {
            return ApiResponse::error('Nessuna email da confermare.', null, 400);
        }

        $user->sendPendingEmailVerificationNotification();

        return ApiResponse::success('Email di conferma inviata.', null);
    }

    public function destroy(Request $request): RedirectResponse|JsonResponse
    {
        $request->validateWithBag('userDeletion', [
            'password' => ['required', 'current_password'],
        ]);

        /** @var \Modules\User\Models\User $user */
        $user = $request->user();

        // Web (sessione) → logout + invalidazione; API (sanctum) → revoca token.
        // RequestGuard di sanctum non ha logout() e il gruppo 'api' non ha sessione.
        if ($request->hasSession()) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        } else {
            $user->tokens()->delete();
        }

        $user->delete();

        return $request->expectsJson()
            ? ApiResponse::success('Account disattivato. Potrai recuperarlo entro 30 giorni.')
            : Redirect::to('/');
    }

    public function reseedDemoData(Request $request): JsonResponse
    {
        $request->validate([
            'secret' => ['required', 'string'],
        ]);

        $user = $request->user();
        $expectedSecret = (string) config('app.demo_reseed_secret');
        $providedSecret = (string) $request->input('secret');

        // Messaggio volutamente generico: non rivela se a fallire è stato il
        // check "utente demo" o il secret, per non dare indizi a un attaccante.
        if ($expectedSecret === '' || ! $user?->isDemo() || ! hash_equals($expectedSecret, $providedSecret)) {
            return ApiResponse::error('Operazione non consentita.', null, 403);
        }

        // Rate limit basato sull'ultimo reseed RIUSCITO, non sui tentativi falliti:
        // un secret sbagliato non deve consumare il tentativo giornaliero.
        if ($user->last_demo_reseed_at && $user->last_demo_reseed_at->copy()->addDay()->isFuture()) {
            return ApiResponse::error('Puoi rigenerare i dati demo una sola volta al giorno. Riprova domani.', null, 429);
        }

        $risultato = ReseedDemoDataService::run($user);

        $user->last_demo_reseed_at = now();
        $user->save();

        return ApiResponse::success('Dati demo rigenerati con successo.', $risultato);
    }

    // Cancella solo file caricati dall'utente stesso: un preset o un path altrui non va mai toccato.
    private function deleteOwnUploadedAvatar(\Modules\User\Models\User $user): void
    {
        if (AvatarPresets::isUploadOf($user->avatar, $user->id) && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }
    }
}
