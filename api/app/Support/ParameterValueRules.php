<?php

namespace App\Support;

use App\Models\CredentialParameter;
use App\Models\CredentialValue;
use Illuminate\Support\Facades\Validator;

/** Valida um valor contra a definição (vinda do banco) do parâmetro. */
final class ParameterValueRules
{
    /** @return list<string> mensagens de erro; vazio quando válido */
    public function check(CredentialParameter $parameter, mixed $value): array
    {
        return Validator::make(
            ['value' => $value],
            ['value' => ['bail', $parameter->required ? 'required' : 'nullable', ...$parameter->input_type->rules()]],
            attributes: ['value' => $parameter->title],
        )->errors()->get('value');
    }

    public function isMask(CredentialParameter $parameter, mixed $value): bool
    {
        return $parameter->input_type->isSecret() && $value === CredentialValue::MASK;
    }
}
