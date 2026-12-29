<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Modules\User\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ProfileAvatarTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    #[Test]
    public function avatars_endpoint_lists_the_presets(): void
    {
        $this->getJson('/api/v1/avatars')
            ->assertOk()
            ->assertJsonCount(15)
            ->assertJsonFragment(['id' => 1, 'label' => 'Ragazzo con giacca', 'src' => 'avatar_01_boy.webp'])
            ->assertJsonFragment(['id' => 15, 'label' => 'Business con occhiali', 'src' => 'avatar_15_business.webp']);
    }

    #[Test]
    public function arbitrary_path_is_rejected_as_avatar(): void
    {
        $user = User::factory()->create(['avatar' => 'avatar_01_boy.webp']);
        Sanctum::actingAs($user);

        $this->putJson('/api/v1/profile', ['avatar' => 'avatars/someone-else.png'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('avatar');

        $this->assertSame('avatar_01_boy.webp', $user->fresh()->avatar);
    }

    #[Test]
    public function preset_avatar_is_accepted(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/v1/profile', ['avatar' => 'avatar_05_classico.webp'])->assertOk();

        $this->assertSame('avatar_05_classico.webp', $user->fresh()->avatar);
    }

    #[Test]
    public function changing_avatar_never_deletes_files_of_other_users(): void
    {
        $victim = User::factory()->create();
        Sanctum::actingAs($victim);
        $this->put('/api/v1/profile', ['avatar' => UploadedFile::fake()->image('v.png')], ['Accept' => 'application/json'])->assertOk();
        $victimFile = $victim->fresh()->avatar;
        Storage::disk('public')->assertExists($victimFile);

        // Un altro utente con lo stesso path salvato nel DB (es. dato preesistente).
        $attacker = User::factory()->create(['avatar' => $victimFile]);
        Sanctum::actingAs($attacker);
        $this->put('/api/v1/profile', ['avatar' => UploadedFile::fake()->image('a.png')], ['Accept' => 'application/json'])->assertOk();
        $this->putJson('/api/v1/profile', ['avatar' => 'avatar_02_anziano.webp'])->assertOk();
        $this->putJson('/api/v1/profile', ['avatar' => ''])->assertOk();

        Storage::disk('public')->assertExists($victimFile);
    }

    #[Test]
    public function own_previous_upload_is_deleted_when_replaced(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->put('/api/v1/profile', ['avatar' => UploadedFile::fake()->image('1.png')], ['Accept' => 'application/json'])->assertOk();
        $first = $user->fresh()->avatar;

        $this->putJson('/api/v1/profile', ['avatar' => 'avatar_03_felice.webp'])->assertOk();

        Storage::disk('public')->assertMissing($first);
        $this->assertSame('avatar_03_felice.webp', $user->fresh()->avatar);
    }
}
