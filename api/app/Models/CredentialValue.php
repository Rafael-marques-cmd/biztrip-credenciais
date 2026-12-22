<?php

namespace App\Models;

use App\Models\Concerns\HasPublicUuid;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['credential_parameter_id', 'value'])]
class CredentialValue extends Model
{
    use HasPublicUuid;

    public const string MASK = '********';

    protected $hidden = ['value'];

    protected function casts(): array
    {
        return ['value' => 'encrypted'];
    }

    /** @return BelongsTo<CredentialParameter, $this> */
    public function parameter(): BelongsTo
    {
        return $this->belongsTo(CredentialParameter::class, 'credential_parameter_id');
    }

    /** Valor seguro para respostas: segredos nunca saem da API. */
    public function publicValue(): ?string
    {
        return $this->value !== null && $this->parameter->input_type->isSecret() ? self::MASK : $this->value;
    }
}
