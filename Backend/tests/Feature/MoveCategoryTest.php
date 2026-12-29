<?php

namespace Tests\Feature;

use Modules\Categories\Models\Category;
use Modules\Entrate\Models\Entrata;
use Modules\Spese\Models\Spesa;
use Modules\User\Models\User;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use Tests\AuthenticatedTestCase;

class MoveCategoryTest extends AuthenticatedTestCase
{
    /** @return array<string, array{string, class-string, string, string}> */
    public static function modules(): array
    {
        return [
            'spese' => ['/api/v1/spese/move-category', Spesa::class, 'spesa', 'entrata'],
            'entrate' => ['/api/v1/entrate/move-category', Entrata::class, 'entrata', 'spesa'],
        ];
    }

    #[Test]
    #[DataProvider('modules')]
    public function moves_to_own_category_of_the_same_type(string $url, string $model, string $type): void
    {
        [$old, $item] = $this->itemIn($model, $type);
        $new = Category::factory()->create(['user_id' => $this->user->id, 'type' => $type]);

        $this->patchJson($url, ['oldCategoryId' => $old->id, 'newCategoryId' => $new->id])->assertOk();

        $this->assertSame($new->id, $item->fresh()->category_id);
    }

    #[Test]
    #[DataProvider('modules')]
    public function rejects_category_of_another_user(string $url, string $model, string $type): void
    {
        [$old, $item] = $this->itemIn($model, $type);
        $foreign = Category::factory()->create(['user_id' => User::factory()->create()->id, 'type' => $type]);

        $this->patchJson($url, ['oldCategoryId' => $old->id, 'newCategoryId' => $foreign->id])->assertStatus(422);

        $this->assertSame($old->id, $item->fresh()->category_id);
    }

    #[Test]
    #[DataProvider('modules')]
    public function rejects_category_of_the_wrong_type(string $url, string $model, string $type, string $otherType): void
    {
        [$old, $item] = $this->itemIn($model, $type);
        $wrong = Category::factory()->create(['user_id' => $this->user->id, 'type' => $otherType]);

        $this->patchJson($url, ['oldCategoryId' => $old->id, 'newCategoryId' => $wrong->id])->assertStatus(422);

        $this->assertSame($old->id, $item->fresh()->category_id);
    }

    #[Test]
    #[DataProvider('modules')]
    public function rejects_missing_category(string $url, string $model, string $type): void
    {
        [$old, $item] = $this->itemIn($model, $type);

        $this->patchJson($url, ['oldCategoryId' => $old->id, 'newCategoryId' => 999999])->assertStatus(422);

        $this->assertSame($old->id, $item->fresh()->category_id);
    }

    /** @return array{Category, \Illuminate\Database\Eloquent\Model} */
    private function itemIn(string $model, string $type): array
    {
        $category = Category::factory()->create(['user_id' => $this->user->id, 'type' => $type]);
        $item = $model::factory()->create(['user_id' => $this->user->id, 'category_id' => $category->id]);

        return [$category, $item];
    }
}
