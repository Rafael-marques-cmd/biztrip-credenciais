<?php

namespace App\Models;

use App\Enums\ServiceType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['service_type', 'position'])]
class ProviderServiceType extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return ['service_type' => ServiceType::class];
    }
}
