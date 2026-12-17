<?php

namespace Modules\FinancialOverview\Tests\Feature;

use Modules\Categories\Models\Category;
use Modules\Entrate\Models\Entrata;
use Modules\Spese\Models\Spesa;
use PHPUnit\Framework\Attributes\Test;
use Tests\AuthenticatedTestCase;

class TransactionsCategoryTest extends AuthenticatedTestCase
{
    #[Test]
    public function all_transactions_have_a_category_with_required_fields(): void
    {
        $incomeCat = Category::factory()->create([
            'user_id' => $this->user->id,
            'type' => 'entrata',
            'color' => '#fff',
            'icon' => 'FaMoneyBillWave',
        ]);

        $expenseCat = Category::factory()->expense()->create([
            'user_id' => $this->user->id,
            'color' => '#000',
            'icon' => 'FaCar',
        ]);

        Entrata::factory()->forUser($this->user)->forCategory($incomeCat)->create();
        Spesa::factory()->forUser($this->user)->forCategory($expenseCat)->create();

        $response = $this->getJson('/api/v1/financialoverview');
        $response->assertStatus(200);

        foreach ($response->json() as $entry) {
            $this->assertNotEmpty($entry['category'], 'Missing category');
            $this->assertArrayHasKey('id', $entry['category']);
            $this->assertArrayHasKey('name', $entry['category']);
            $this->assertArrayHasKey('type', $entry['category']);
            $this->assertArrayHasKey('color', $entry['category']);
            $this->assertArrayHasKey('icon', $entry['category']);
        }
    }

    #[Test]
    public function overview_marks_recurring_generated_transactions_without_returning_notes(): void
    {
        $recurring = Spesa::factory()->forUser($this->user)->create([
            'notes' => 'Generata da regola ricorrente ID: 42 - nota della regola',
        ]);
        $manual = Entrata::factory()->forUser($this->user)->create([
            'notes' => 'Nota privata manuale',
        ]);

        $entries = $this->getJson('/api/v1/financialoverview')
            ->assertStatus(200)
            ->json();

        $recurringEntry = collect($entries)->first(
            fn (array $entry) => $entry['type'] === 'spesa' && $entry['id'] === $recurring->id
        );
        $manualEntry = collect($entries)->first(
            fn (array $entry) => $entry['type'] === 'entrata' && $entry['id'] === $manual->id
        );

        $this->assertTrue($recurringEntry['is_recurring']);
        $this->assertFalse($manualEntry['is_recurring']);
        $this->assertArrayNotHasKey('notes', $recurringEntry);
    }
}
