<?php

namespace Modules\User\Http\Controllers;

use App\Helpers\ApiResponse;
use Illuminate\Http\JsonResponse;
use Modules\User\Http\Requests\Auth\RegisterRequest;
use Modules\User\Services\CreateUserWithDefaults;

class ApiRegisterController extends Controller
{
  public function register(RegisterRequest $request): JsonResponse
  {
    $data = $request->validated();

    $avatar = 'avatar_01_boy.webp';

    $userData = [
      'name' => $data['name'],
      'surname' => $data['surname'] ?? null,
      'email' => $data['email'],
      'username' => $data['username'],
      'password' => $data['password'],
      'theme' => $data['theme'] ?? 'system',
      'has_accepted_terms' => (bool)($data['has_accepted_terms'] ?? false),
      'avatar' => $avatar,
    ];

    $user = CreateUserWithDefaults::run($userData, true, false);

    $user->sendEmailVerificationNotification();

    return ApiResponse::success(
      "Registrazione completata. Controlla la tua email per confermare l'account.",
      null,
      201
    );
  }
}
