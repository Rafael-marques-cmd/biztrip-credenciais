<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class IndexCredentialRequest extends FormRequest
{
    /** Bytes UTF-8 inválidos fariam o PostgreSQL falhar com erro 500. */
    protected function prepareForValidation(): void
    {
        $this->merge(array_map(
            fn (mixed $value) => is_string($value) ? mb_scrub($value) : $value,
            $this->only(['name', 'provider']),
        ));
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['nullable', 'string', 'max:255'],
            'provider' => ['nullable', 'string', 'max:255'],
            'page' => ['nullable', 'integer', 'min:1', 'max:1000000'],
        ];
    }
}
