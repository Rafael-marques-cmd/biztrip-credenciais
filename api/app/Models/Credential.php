<?php

namespace App\Models;

use App\Enums\ServiceType;
use App\Models\Concerns\HasPublicUuid;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['description', 'service_type', 'active'])]
class Credential extends Model
{
    use HasPublicUuid;

    /** Relações exigidas por CredentialResource (evita N+1). */
    public const array RESOURCE_RELATIONS = ['provider.serviceTypes', 'values.parameter'];

    protected $attributes = ['active' => true];

    protected function casts(): array
    {
        return ['service_type' => ServiceType::class, 'active' => 'boolean'];
    }

    /** @return BelongsTo<Provider, $this> */
    public function provider(): BelongsTo
    {
        return $this->belongsTo(Provider::class);
    }

    /** @return HasMany<CredentialValue, $this> */
    public function values(): HasMany
    {
        return $this->hasMany(CredentialValue::class)->orderBy('id');
    }

    /**
     * @param  Builder<self>  $query
     * @param  array{name?: string|null, provider?: string|null}  $filters
     */
    #[Scope]
    protected function filter(Builder $query, array $filters): void
    {
        $query
            // filled() e não o valor puro: a busca por "0" seria ignorada.
            ->when(filled($filters['name'] ?? null), fn (Builder $q) => $q
                ->whereLike('description', self::contains($filters['name'])))
            ->when(filled($filters['provider'] ?? null), fn (Builder $q) => $q
                ->whereHas('provider', fn (Builder $p) => $p->whereLike('name', self::contains($filters['provider']))));
    }

    private static function contains(string $term): string
    {
        return '%'.addcslashes($term, '\\%_').'%';
    }
}
