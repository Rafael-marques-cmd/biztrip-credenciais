<?php

namespace Tests\Feature;

use App\Models\Credential;
use App\Models\CredentialValue;
use App\Models\Provider;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\BuildsCredentials;
use Tests\TestCase;

class CreateCredentialTest extends TestCase
{
    use BuildsCredentials, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->signInWithProviders();
    }

    public function test_creates_and_returns_the_credential(): void
    {
        $response = $this->store($this->provider())->assertCreated();
        $uuid = $response->json('data.credential_uuid');

        $response->assertHeader('Location', url("/api/v1/credentials/$uuid"));
        $this->assertSame(
            ['credential_uuid', 'description', 'service_type', 'active', 'provider', 'credential_values'],
            array_keys($response->json('data')),
        );
        $this->assertTrue($response->json('data.active'));
        $this->assertSame('Hotel Prime', $response->json('data.provider.name'));
        $this->assertSame(['API Key', 'Secret', 'URL de callback'], $response->json('data.credential_values.*.parameter.title'));
        $this->getJson("/api/v1/credentials/$uuid")->assertOk()->assertExactJson($response->json());
    }

    /** Prova do requisito "novo fornecedor sem mudança de código": tudo aqui são linhas no banco. */
    public function test_brand_new_provider_works_without_code_changes(): void
    {
        $provider = Provider::create(['name' => 'LocaCar', 'slug' => 'locacar', 'active' => true]);
        $provider->serviceTypes()->create(['service_type' => 'car', 'position' => 1]);
        $provider->parameters()->create(['title' => 'Frota', 'input_type' => 'number', 'required' => true, 'position' => 1]);
        $provider->parameters()->create(['title' => 'PIN', 'input_type' => 'password', 'required' => true, 'position' => 2]);

        $this->getJson("/api/v1/credentials/providers/$provider->uuid/parameters")
            ->assertOk()->assertJsonPath('data.parameters.*.title', ['Frota', 'PIN']);

        $this->store($provider, ['Frota' => 'abc'], 'car')->assertJsonValidationErrors('parameters.0.value');
        $this->store($provider, ['Frota' => 12.5, 'PIN' => '4321'], 'car')
            ->assertCreated()->assertJsonPath('data.credential_values.*.value', ['12.5', '********']);
    }

    public function test_omitted_optional_parameter_gets_a_null_row(): void
    {
        $provider = $this->provider();
        $parameters = array_slice($this->parametersPayload($provider), 0, 2);

        $response = $this->postJson($this->url($provider), ['description' => 'X', 'service_type' => 'hotel', 'parameters' => $parameters])->assertCreated();

        $this->assertNull($response->json('data.credential_values.2.value'));
        $this->assertDatabaseCount('credential_values', 3);
    }

    public function test_missing_required_parameter_is_reported(): void
    {
        $provider = $this->provider();
        $parameters = array_slice($this->parametersPayload($provider), 0, 1);

        $this->postJson($this->url($provider), ['description' => 'X', 'service_type' => 'hotel', 'parameters' => $parameters])
            ->assertUnprocessable()->assertJsonPath('errors.parameters', ['O campo Secret é obrigatório.']);
        $this->assertNothingStored();
    }

    #[DataProvider('invalidValues')]
    public function test_invalid_value_points_to_its_position(string $slug, string $title, mixed $value, int $index): void
    {
        $this->store($this->provider($slug), [$title => $value], $slug === 'distribusion' ? 'bus' : 'hotel')
            ->assertUnprocessable()->assertJsonValidationErrors("parameters.$index.value");
        $this->assertNothingStored();
    }

    /** @return array<string, array{string, string, mixed, int}> */
    public static function invalidValues(): array
    {
        return [
            'obrigatório vazio' => ['hotel-prime', 'API Key', '', 0],
            'texto como lista' => ['hotel-prime', 'API Key', ['a'], 0],
            'texto longo' => ['hotel-prime', 'API Key', str_repeat('a', 2049), 0],
            'senha como máscara' => ['hotel-prime', 'Secret', '********', 1],
            'url sem http' => ['hotel-prime', 'URL de callback', 'ftp://example.com', 2],
            'e-mail' => ['wooba', 'E-mail de contato', 'nao-e-email', 2],
            'número com vírgula' => ['trend', 'Código do cliente', '10,5', 2],
            'número científico' => ['trend', 'Código do cliente', '1e5', 2],
            'número como lista' => ['distribusion', 'Código da agência', [1], 0],
        ];
    }

    public function test_parameter_from_another_provider_is_rejected(): void
    {
        $provider = $this->provider();
        $parameters = $this->parametersPayload($provider);
        $parameters[] = ['credential_parameter_uuid' => $this->provider('trend')->parameters[0]->uuid, 'value' => 'x'];

        $this->postJson($this->url($provider), ['description' => 'X', 'service_type' => 'hotel', 'parameters' => $parameters])
            ->assertUnprocessable()->assertJsonValidationErrors('parameters.3.credential_parameter_uuid');
    }

    public function test_repeated_parameter_is_rejected_even_with_other_case(): void
    {
        $provider = $this->provider();
        $parameters = $this->parametersPayload($provider);
        $parameters[] = ['credential_parameter_uuid' => strtoupper($parameters[0]['credential_parameter_uuid']), 'value' => 'x'];

        $this->postJson($this->url($provider), ['description' => 'X', 'service_type' => 'hotel', 'parameters' => $parameters])
            ->assertUnprocessable()->assertJsonValidationErrors('parameters.3.credential_parameter_uuid');
    }

    public function test_service_type_must_be_served_by_the_provider(): void
    {
        $this->store($this->provider(), type: 'bus')->assertUnprocessable()->assertJsonValidationErrors('service_type');
        $this->store($this->provider('wooba'), type: 'hotel')->assertCreated();
    }

    public function test_inactive_provider_does_not_accept_credentials(): void
    {
        $provider = $this->provider();
        $provider->update(['active' => false]);

        $this->store($provider)->assertUnprocessable()->assertJsonValidationErrors('provider');
        $this->assertNothingStored();
    }

    public function test_required_top_level_fields(): void
    {
        $this->postJson($this->url($this->provider()))
            ->assertUnprocessable()->assertJsonValidationErrors(['description', 'service_type', 'parameters']);
        $this->postJson('/api/v1/credentials/providers/'.Str::uuid7())->assertNotFound();
    }

    public function test_secrets_are_masked_and_every_value_is_encrypted(): void
    {
        $response = $this->store($this->provider())->assertCreated();
        $uuid = $response->json('data.credential_uuid');
        $value = $response->json('data.credential_values.1.uuid');

        $bodies = [
            $response->getContent(),
            $this->getJson('/api/v1/credentials')->getContent(),
            $this->getJson("/api/v1/credentials/$uuid")->getContent(),
            $this->putJson("/api/v1/credentials/$uuid", ['description' => 'X', 'service_type' => 'hotel', 'credentials' => [['uuid' => $value, 'value' => 'segredo-original']]])->getContent(),
        ];
        foreach ($bodies as $body) {
            $this->assertStringContainsString('********', $body);
            $this->assertStringNotContainsString('segredo-original', $body);
        }

        $stored = DB::table('credential_values')->pluck('value')->implode(' ');
        foreach (['texto-original', 'segredo-original', 'https://example.com'] as $plain) {
            $this->assertStringNotContainsString($plain, $stored);
        }
        $this->assertSame('segredo-original', CredentialValue::query()->where('uuid', $value)->firstOrFail()->value);
    }

    /** @param array<string, mixed> $values */
    private function store(Provider $provider, array $values = [], string $type = 'hotel'): TestResponse
    {
        return $this->postJson($this->url($provider), [
            'description' => 'Conta principal',
            'service_type' => $type,
            'parameters' => $this->parametersPayload($provider, $values),
        ]);
    }

    private function url(Provider $provider): string
    {
        return "/api/v1/credentials/providers/$provider->uuid";
    }

    private function assertNothingStored(): void
    {
        $this->assertSame(0, Credential::query()->count());
        $this->assertSame(0, CredentialValue::query()->count());
    }
}
