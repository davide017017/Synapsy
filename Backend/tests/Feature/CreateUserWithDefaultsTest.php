<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Categories\Models\Category;
use Modules\User\Services\CreateUserWithDefaults;
use PHPUnit\Framework\Attributes\Test;
use RuntimeException;
use Tests\TestCase;

class CreateUserWithDefaultsTest extends TestCase
{
    use RefreshDatabase;

    private const DATA = [
        'name' => 'Mario',
        'email' => 'mario@example.test',
        'username' => 'mario',
        'password' => 'password1234',
    ];

    #[Test]
    public function creates_user_with_default_categories(): void
    {
        $user = CreateUserWithDefaults::run(self::DATA);

        $this->assertDatabaseHas('users', ['email' => self::DATA['email']]);
        $this->assertGreaterThan(0, Category::where('user_id', $user->id)->count());
    }

    #[Test]
    public function user_is_not_created_if_categories_fail(): void
    {
        Category::creating(function () {
            throw new RuntimeException('errore simulato');
        });

        try {
            CreateUserWithDefaults::run(self::DATA);
            $this->fail('Era attesa un\'eccezione.');
        } catch (RuntimeException $e) {
            $this->assertSame('errore simulato', $e->getMessage());
        }

        $this->assertDatabaseMissing('users', ['email' => self::DATA['email']]);
    }
}
