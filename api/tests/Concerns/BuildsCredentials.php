<?php

namespace Tests\Concerns;

use App\Actions\Credentials\CreateCredential;
use App\Enums\InputType;
use App\Models\Credential;
use App\Models\CredentialParameter;
use App\Models\Provider;
use App\Models\User;
use Database\Seeders\ProviderSeeder;
use Laravel\Sanctum\Sanctum;

trait BuildsCredentials
{
    protected function signInWithProviders(): void
    {
        $this->seed(ProviderSeeder::class);
        Sanctum::actingAs(User::factory()->create());
    }

    protected function provider(string $slug = 'hotel-prime'): Provider
    {
        return Provider::query()->where('slug', $slug)->firstOrFail();
    }

    /**
     * @param  array<string, mixed>  $overrides  valores pelo título do parâmetro
     * @return list<array{credential_parameter_uuid: string, value: mixed}>
     */
    protected function parametersPayload(Provider $provider, array $overrides = []): array
    {
        return $provider->parameters->map(fn (CredentialParameter $parameter) => [
            'credential_parameter_uuid' => $parameter->uuid,
            'value' => array_key_exists($parameter->title, $overrides) ? $overrides[$parameter->title] : $this->validValue($parameter),
        ])->all();
    }

    protected function createCredential(string $slug = 'hotel-prime', string $description = 'Conta principal'): Credential
    {
        $provider = $this->provider($slug);

        return app(CreateCredential::class)(
            $provider,
            ['description' => $description, 'service_type' => $provider->serviceTypes->first()->service_type->value],
            $provider->parameters->mapWithKeys(fn (CredentialParameter $p) => [$p->uuid => $this->validValue($p)])->all(),
        );
    }

    protected function valueUuid(Credential $credential, string $title): string
    {
        return $credential->values->firstWhere('parameter.title', $title)->uuid;
    }

    private function validValue(CredentialParameter $parameter): string
    {
        return match ($parameter->input_type) {
            InputType::Text => 'texto-original',
            InputType::Password => 'segredo-original',
            InputType::Email => 'contato@example.com',
            InputType::Url => 'https://example.com/callback',
            InputType::Number => '123',
        };
    }
}
