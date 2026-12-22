<?php

namespace App\Actions\Credentials;

use App\Models\Credential;
use Illuminate\Support\Facades\DB;

final class UpdateCredential
{
    /**
     * @param  array{description: string, service_type: string}  $attributes
     * @param  array<string, string|null>  $values  indexados pelo uuid de credential_values
     */
    public function __invoke(Credential $credential, array $attributes, array $values): Credential
    {
        return DB::transaction(function () use ($credential, $attributes, $values): Credential {
            $credential->update($attributes);

            foreach ($credential->values->whereIn('uuid', array_keys($values)) as $stored) {
                $stored->update(['value' => $values[$stored->uuid]]);
            }

            return $credential->load(Credential::RESOURCE_RELATIONS);
        });
    }
}
