<?php

namespace Modules\User\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Modules\User\Models\User;
use Modules\User\Support\AvatarPresets;

class ProfileUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        /** @var \Illuminate\Http\Request $request */
        $request = $this;

        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'surname' => ['sometimes', 'nullable', 'string', 'max:255'],

            'username' => [
                'sometimes',
                'nullable',
                'string',
                'max:64',
                Rule::unique(User::class)->ignore($request->user()->id),
            ],

            'email' => [
                'sometimes',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique(User::class, 'email')->ignore($request->user()->id),
                Rule::unique(User::class, 'pending_email')->ignore($request->user()->id),
            ],

            'avatar' => ['sometimes', function ($attribute, $value, $fail) {

                if ($this->hasFile($attribute)) {
                    $validator = Validator::make(
                        $this->all(),
                        [$attribute => 'image|max:2048'],
                        $this->messages()
                    );
                    if ($validator->fails()) {
                        foreach ($validator->errors()->get($attribute) as $msg) {
                            $fail($msg);
                        }
                    }
                } elseif ($value !== null && ! is_string($value)) {
                    $fail('L\'avatar deve essere un percorso o un file valido.');
                } elseif (is_string($value) && $value !== '' && ! AvatarPresets::isPreset($value)) {
                    $fail('Avatar non valido: scegli un avatar predefinito o carica un\'immagine.');
                }
            }],

            'theme' => [
                'sometimes',
                'nullable',
                'string',
                Rule::in(['system', 'light', 'dark', 'emerald', 'solarized']),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'username.unique' => 'Questo username è già in uso.',
            'email.unique' => 'Questa email è già in uso.',
            'avatar.image' => "L'avatar deve essere un'immagine valida.",
            'avatar.max' => "L'avatar non può superare i 2MB.",
            'theme.in' => 'Tema selezionato non valido.',
        ];
    }
}
