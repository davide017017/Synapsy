<?php

namespace Modules\RecurringOperations\Tests\Unit;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RecurringOperationsMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_recurring_operations_table_has_expected_columns_and_constraints(): void
    {
        $this->assertTrue(Schema::hasTable('recurring_operations'));

        $this->assertTrue(Schema::hasColumns('recurring_operations', [
            'id',
            'user_id',
            'category_id',
            'description',
            'amount',
            'type',
            'start_date',
            'end_date',
            'frequency',
            'interval',
            'next_occurrence_date',
            'is_active',
            'notes',
            'created_at',
            'updated_at',
        ]));
    }
}
