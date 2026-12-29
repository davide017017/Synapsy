<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Throwable;
use Modules\User\Services\CreateUserWithDefaults;

class UserCreateAdmin extends Command
{
  protected $signature = 'user:create-admin
        {email : Email utente}
        {username : Username}
        {--name= : Nome (se assente viene chiesto)}
        {--surname= : Cognome}
        {--theme=dark : Theme}
        {--avatar=avatar_01_boy.webp : Avatar filename}
        {--verify=1 : 1=email verified subito}
        {--admin=1 : 1=admin}';

  protected $description = 'Crea un utente admin con defaults (categorie); la password viene chiesta in modo nascosto.';

  public function handle(): int
  {
    $name = (string) ($this->option('name') ?: $this->ask('Nome'));

    // Password solo da prompt nascosto: come argomento finirebbe nella history della shell.
    $password = (string) $this->secret('Password');
    $confirm = (string) $this->secret('Conferma password');

    if ($password === '' || $password !== $confirm) {
      $this->error('Le password sono vuote o non corrispondono.');

      return self::FAILURE;
    }

    $payload = [
      'name' => $name,
      'surname' => (string) ($this->option('surname') ?: ''),
      'email' => (string) $this->argument('email'),
      'username' => (string) $this->argument('username'),
      'password' => $password,
      'theme' => (string) $this->option('theme'),
      'avatar' => (string) $this->option('avatar'),
      'has_accepted_terms' => true,
    ];

    $verify = (bool) ((int) $this->option('verify'));
    $admin  = (bool) ((int) $this->option('admin'));

    try {
      $user = CreateUserWithDefaults::run($payload, $verify, $admin);

      $this->info("✅ Creato user ID={$user->id} email={$user->email} admin=" . (int)$user->is_admin);

      return self::SUCCESS;
    } catch (Throwable $e) {
      $this->error("❌ ERRORE: " . $e->getMessage());
      $this->line($e->getTraceAsString());

      return self::FAILURE;
    }
  }
}
