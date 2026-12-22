<?php

namespace App\Actions\Credentials;

use App\Models\Credential;
use App\Models\Provider;
use Illuminate\Support\Facades\DB;

final class CreateCredential
{
    /**
     * @param  array{description: string, service_type: string}  $attributes
     * @param  array<string, string|null>  $values  indexados pelo uuid do parâmetro
     */
    public function __invoke(Provider $provider, array $attributes, array $values): Credential
    {
        return DB::transaction(function () use ($provider, $attributes, $values): Credential {
            $credential = new Credential($attributes);
            $credential->provider()->associate($provider)->save();

            // Uma linha por parâmetro, mesmo vazio: o PUT identifica valores pelo uuid
            // de credential_values, então um opcional sem linha nunca poderia ser editado.
            $credential->values()->createMany($provider->parameters->map(fn ($parameter) => [
                'credential_parameter_id' => $parameter->id,
                'value' => $values[$parameter->uuid] ?? null,
            ]));

            return $credential->load(Credential::RESOURCE_RELATIONS);
        });
    }
}
