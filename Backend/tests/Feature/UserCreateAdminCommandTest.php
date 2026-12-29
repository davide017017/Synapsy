<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Modules\User\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class UserCreateAdminCommandTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function creates_admin_asking_name_and_hidden_password(): void
    {
        $this->artisan('user:create-admin', ['email' => 'admin@example.test', 'username' => 'admin1'])
            ->expectsQuestion('Nome', 'Test')
            ->expectsQuestion('Password', 'password1234')
            ->expectsQuestion('Conferma password', 'password1234')
            ->assertSuccessful();

        $user = User::where('email', 'admin@example.test')->firstOrFail();
        $this->assertSame('Test', $user->name);
        $this->assertTrue((bool) $user->is_admin);
        $this->assertTrue(Hash::check('password1234', $user->password));
        $this->assertGreaterThan(0, $user->categories()->count());
    }

    #[Test]
    public function uses_name_option_without_asking(): void
    {
        $this->artisan('user:create-admin', ['email' => 'b@example.test', 'username' => 'b1', '--name' => 'Test', '--admin' => 0])
            ->expectsQuestion('Password', 'password1234')
            ->expectsQuestion('Conferma password', 'password1234')
            ->assertSuccessful();

        $user = User::where('email', 'b@example.test')->firstOrFail();
        $this->assertSame('Test', $user->name);
        $this->assertFalse((bool) $user->is_admin);
    }

    #[Test]
    public function fails_when_passwords_do_not_match(): void
    {
        $this->artisan('user:create-admin', ['email' => 'c@example.test', 'username' => 'c1', '--name' => 'Test'])
            ->expectsQuestion('Password', 'password1234')
            ->expectsQuestion('Conferma password', 'diversa')
            ->assertFailed();

        $this->assertDatabaseMissing('users', ['email' => 'c@example.test']);
    }

    #[Test]
    public function password_is_not_accepted_as_argument(): void
    {
        $this->assertFalse(
            $this->app->make(\Illuminate\Contracts\Console\Kernel::class)->all()['user:create-admin']->getDefinition()->hasArgument('password')
        );
    }
}
