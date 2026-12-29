<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Modules\User\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    private const API_PAYLOAD = [
        'name' => 'Api User',
        'username' => 'apiuser',
        'email' => 'api@example.com',
        'has_accepted_terms' => true,
        'password' => 'password1234',
        'password_confirmation' => 'password1234',
    ];

    #[Test]
    public function registration_is_disabled_by_default(): void
    {
        $this->assertFalse(config('auth.registration_enabled'));
    }

    #[Test]
    public function registration_screen_can_be_rendered_when_enabled(): void
    {
        config(['auth.registration_enabled' => true]);

        $this->get('/register')->assertStatus(200);
    }

    #[Test]
    public function new_users_can_register_when_enabled(): void
    {
        config(['auth.registration_enabled' => true]);

        $response = $this
            ->withSession(['_token' => 'test_csrf_token'])
            ->post('/register', [
                '_token' => 'test_csrf_token',
                'name' => 'Test User',
                'username' => 'testuser',
                'email' => 'test@example.com',
                'has_accepted_terms' => '1',
                'password' => 'password',
                'password_confirmation' => 'password',
            ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    #[Test]
    public function api_registration_works_when_enabled(): void
    {
        Notification::fake();
        config(['auth.registration_enabled' => true]);

        $this->postJson('/api/v1/register', self::API_PAYLOAD)->assertStatus(201);

        $this->assertDatabaseHas('users', ['email' => 'api@example.com']);
    }

    #[Test]
    public function web_registration_returns_404_when_disabled(): void
    {
        config(['auth.registration_enabled' => false]);

        $this->get('/register')->assertNotFound();
        $this->post('/register', [
            'name' => 'Test User',
            'username' => 'testuser',
            'email' => 'test@example.com',
            'has_accepted_terms' => '1',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertNotFound();

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
    }

    #[Test]
    public function api_registration_returns_404_when_disabled(): void
    {
        config(['auth.registration_enabled' => false]);

        $this->postJson('/api/v1/register', self::API_PAYLOAD)->assertNotFound();

        $this->assertDatabaseMissing('users', ['email' => 'api@example.com']);
    }

    #[Test]
    public function artisan_can_create_users_when_registration_is_disabled(): void
    {
        config(['auth.registration_enabled' => false]);

        $this->artisan('user:create')
            ->expectsQuestion('Nome', 'Cli')
            ->expectsQuestion('Email', 'cli@example.com')
            ->expectsQuestion('Username', 'cliuser')
            ->expectsQuestion('Password', 'password1234')
            ->expectsQuestion('Conferma password', 'password1234')
            ->assertSuccessful();

        $this->assertNotNull(User::where('email', 'cli@example.com')->first());
    }

    #[Test]
    public function login_still_works_when_registration_is_disabled(): void
    {
        config(['auth.registration_enabled' => false]);
        $user = User::factory()->create(['password' => 'password1234']);

        $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'password1234'])->assertOk();
    }
}
