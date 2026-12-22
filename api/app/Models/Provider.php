<?php

namespace App\Models;

use App\Enums\ServiceType;
use App\Models\Concerns\HasPublicUuid;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'logo', 'active'])]
class Provider extends Model
{
    use HasPublicUuid;

    protected function casts(): array
    {
        return ['active' => 'boolean'];
    }

    /** @return HasMany<ProviderServiceType, $this> */
    public function serviceTypes(): HasMany
    {
        return $this->hasMany(ProviderServiceType::class)->orderBy('position');
    }

    /** @return HasMany<CredentialParameter, $this> */
    public function parameters(): HasMany
    {
        return $this->hasMany(CredentialParameter::class)->orderBy('position');
    }

    /** @param Builder<self> $query */
    #[Scope]
    protected function servingType(Builder $query, ServiceType $type): void
    {
        $query->whereHas('serviceTypes', fn (Builder $q) => $q->where('service_type', $type));
    }
}
