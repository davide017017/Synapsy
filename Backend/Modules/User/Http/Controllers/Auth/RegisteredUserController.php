<?php

namespace Modules\User\Http\Controllers\Auth;

use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Illuminate\View\View;
use Modules\User\Http\Controllers\Controller;
use Modules\User\Models\User;
use Modules\User\Services\CreateUserWithDefaults;

class RegisteredUserController extends Controller
{
  public function create(): View
  {
    return view('auth.register');
  }

  public function store(Request $request): RedirectResponse
  {
    $validated = $request->validate([
      'name' => ['required', 'string', 'max:255'],
      'surname' => ['nullable', 'string', 'max:255'],
      'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:' . User::class],
      'username' => ['required', 'string', 'max:64', 'unique:' . User::class],
      'has_accepted_terms' => ['accepted'],
      'theme' => ['nullable', 'string', Rule::in(['system', 'light', 'dark', 'emerald', 'solarized'])],
      'password' => ['required', 'confirmed', Rules\Password::defaults()],
    ]);

    $avatar = 'avatar_01_boy.webp';

    $userData = [
      'name' => $validated['name'],
      'surname' => $validated['surname'] ?? null,
      'email' => $validated['email'],
      'username' => $validated['username'],
      'password' => $validated['password'],
      'theme' => $validated['theme'] ?? 'system',
      'has_accepted_terms' => (bool)($validated['has_accepted_terms'] ?? false),
      'avatar' => $avatar,
    ];

    $user = CreateUserWithDefaults::run($userData, true, false);

    event(new Registered($user));

    Auth::login($user);

    return redirect(route('dashboard', absolute: false));
  }
}
