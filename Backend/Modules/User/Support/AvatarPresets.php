<?php

namespace Modules\User\Support;

class AvatarPresets
{
    private const PRESETS = [
        ['id' => 1, 'label' => 'Ragazzo con giacca', 'src' => 'avatar_01_boy.webp'],
        ['id' => 2, 'label' => 'Anziano elegante', 'src' => 'avatar_02_anziano.webp'],
        ['id' => 3, 'label' => 'Scimmia felice', 'src' => 'avatar_03_felice.webp'],
        ['id' => 4, 'label' => 'Affamato e sorridente', 'src' => 'avatar_04_affamato.webp'],
        ['id' => 5, 'label' => 'Classico', 'src' => 'avatar_05_classico.webp'],
        ['id' => 6, 'label' => 'Anziana gentile', 'src' => 'avatar_06_anziana.webp'],
        ['id' => 7, 'label' => 'Professionale (rossa)', 'src' => 'avatar_07_professionale.webp'],
        ['id' => 8, 'label' => 'Elegante (rossa)', 'src' => 'avatar_08_elegante_rossa.webp'],
        ['id' => 9, 'label' => 'Elegante (castana)', 'src' => 'avatar_09_elegante_castana.webp'],
        ['id' => 10, 'label' => 'Elegante (chiara)', 'src' => 'avatar_10_elegante_chiara.webp'],
        ['id' => 11, 'label' => 'Muscoloso', 'src' => 'avatar_11_muscoloso.webp'],
        ['id' => 12, 'label' => 'Giovane Rosa', 'src' => 'avatar_12_pink_beta.webp'],
        ['id' => 13, 'label' => 'Surfista', 'src' => 'avatar_13_surfista.webp'],
        ['id' => 14, 'label' => 'Surfista donna', 'src' => 'avatar_14_surfista_donna.webp'],
        ['id' => 15, 'label' => 'Business con occhiali', 'src' => 'avatar_15_business.webp'],
    ];

    /** @return list<array{id: int, label: string, src: string}> */
    public static function all(): array
    {
        return self::PRESETS;
    }

    // Accetta il nome del file ("avatar_01_boy.webp") e la forma con cartella usata dai dati esistenti.
    public static function isPreset(string $value): bool
    {
        $file = str_starts_with($value, 'images/avatars/') ? substr($value, strlen('images/avatars/')) : $value;

        return in_array($file, array_column(self::PRESETS, 'src'), true);
    }

    public static function uploadDirectory(int $userId): string
    {
        return "avatars/{$userId}";
    }

    public static function isUploadOf(?string $path, int $userId): bool
    {
        return $path !== null && str_starts_with($path, self::uploadDirectory($userId).'/');
    }
}
