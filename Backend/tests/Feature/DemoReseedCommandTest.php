<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Modules\Categories\Models\Category;
use Modules\Entrate\Models\Entrata;
use Modules\Spese\Models\Spesa;
use Modules\User\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class DemoReseedCommandTest extends TestCase
{
    // Niente RefreshDatabase: il servizio esegue un ROLLBACK preventivo che annullerebbe la transazione
    // del test. Il DB sqlite in memoria viene ricreato a ogni test, quindi basta migrarlo qui.
    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame('sqlite', config('database.default'));
        $this->assertSame(':memory:', config('database.connections.sqlite.database'));
        $this->artisan('migrate')->run();
    }

    #[Test]
    public function reseed_touches_only_the_demo_user(): void
    {
        $demo = User::factory()->demo()->create(['email' => 'demo@synapsy.app']);
        $other = User::factory()->create();

        $category = Category::factory()->create(['user_id' => $other->id, 'type' => 'spesa']);
        $spesa = Spesa::factory()->create(['user_id' => $other->id, 'category_id' => $category->id]);
        $entrata = Entrata::factory()->create(['user_id' => $other->id]);
        $before = $this->countsFor($other);

        $this->artisan('demo:reseed')->assertSuccessful();

        $this->assertSame($before, $this->countsFor($other));
        $this->assertDatabaseHas('spese', ['id' => $spesa->id]);
        $this->assertDatabaseHas('entrate', ['id' => $entrata->id]);
        $this->assertDatabaseHas('categories', ['id' => $category->id]);
        $this->assertGreaterThan(0, Spesa::where('user_id', $demo->id)->count());
    }

    private function countsFor(User $user): array
    {
        $tables = ['categories', 'spese', 'entrate', 'recurring_operations', 'financial_snapshots'];

        return array_combine($tables, array_map(
            fn (string $t) => DB::table($t)->where('user_id', $user->id)->count(),
            $tables
        ));
    }
}
