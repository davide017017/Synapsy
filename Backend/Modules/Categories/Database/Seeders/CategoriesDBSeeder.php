<?php

namespace Modules\Categories\Database\Seeders;

use App\Traits\LogsSeederOutput;
use App\Traits\TruncatesTable;
use Illuminate\Database\Seeder;
use Modules\Categories\Models\Category;
use Modules\Categories\Services\CreateDefaultCategoriesForUser;
use Modules\User\Models\User;

class CategoriesDBSeeder extends Seeder
{
  use LogsSeederOutput, TruncatesTable;

  public function run(): void
  {
    $this->initOutput();

    $this->logInfo('Categories', 'Pulizia tabella `categories`...', '🧹');
    $this->clearTable(Category::class);

    $utenti = User::all();
    if ($utenti->isEmpty()) {
      $this->logWarning(
        'Categories',
        'Nessun utente trovato. Seeder categorie SKIPPATO.',
        '⚠️'
      );
      return;
    }

    foreach ($utenti as $utente) {
      CreateDefaultCategoriesForUser::run($utente);
      $this->logInfo('Categories', "Categorie standard generate per utente ID {$utente->id}", '➕');
    }

    $this->logSuccess('Categories', 'Tutti gli utenti hanno le categorie standard.');
    $this->logNewLine();
  }
}
