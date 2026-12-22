<?php

namespace App\Models;

use App\Enums\InputType;
use App\Models\Concerns\HasPublicUuid;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property InputType $input_type
 * @property bool $required
 */
#[Fillable(['title', 'description', 'input_type', 'required', 'position'])]
class CredentialParameter extends Model
{
    use HasPublicUuid;

    protected function casts(): array
    {
        return ['input_type' => InputType::class, 'required' => 'boolean'];
    }
}
