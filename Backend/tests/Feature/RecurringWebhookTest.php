<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class RecurringWebhookTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/internal/process-recurring';

    protected function setUp(): void
    {
        parent::setUp();
        config(['app.cron_secret' => 'test-secret']);
    }

    #[Test]
    public function accepts_token_in_header(): void
    {
        $this->getJson(self::URL, ['X-Cron-Token' => 'test-secret'])
            ->assertOk()
            ->assertJson(['status' => 'ok']);
    }

    #[Test]
    public function rejects_token_in_query_string(): void
    {
        $this->getJson(self::URL.'?token=test-secret')->assertUnauthorized();
    }

    #[Test]
    public function rejects_wrong_header_token(): void
    {
        $this->getJson(self::URL, ['X-Cron-Token' => 'wrong'])->assertUnauthorized();
    }
}
