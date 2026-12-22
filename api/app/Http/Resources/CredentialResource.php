<?php

namespace App\Http\Resources;

use App\Models\Credential;
use App\Models\CredentialValue;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Credential */
class CredentialResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'credential_uuid' => $this->uuid,
            'description' => $this->description,
            'service_type' => $this->service_type,
            'active' => $this->active,
            'provider' => ProviderResource::make($this->provider),
            'credential_values' => $this->values->map(fn (CredentialValue $value) => [
                'uuid' => $value->uuid,
                'value' => $value->publicValue(),
                'parameter' => CredentialParameterResource::make($value->parameter),
            ]),
        ];
    }
}
