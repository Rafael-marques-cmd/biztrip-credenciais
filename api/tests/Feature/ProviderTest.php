<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\Concerns\BuildsCredentials;
use Tests\TestCase;

class ProviderTest extends TestCase
{
    use BuildsCredentials, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->signInWithProviders();
    }

    public function test_lists_providers_by_name(): void
    {
        $response = $this->getJson('/api/v1/providers')->assertOk();

        $this->assertSame(['Distribusion', 'Hotel Prime', 'Trend', 'Wooba'], $response->json('data.*.name'));
        $this->assertSame(['uuid', 'name', 'slug', 'logo', 'service_type', 'active'], array_keys($response->json('data.0')));
        $this->assertSame('flight', $response->json('data.3.service_type'));
    }

    public function test_filter_considers_secondary_service_types(): void
    {
        $names = $this->getJson('/api/v1/providers?service_type=hotel')->assertOk()->json('data.*.name');

        $this->assertSame(['Hotel Prime', 'Trend', 'Wooba'], $names);
    }

    public function test_unknown_service_type_is_rejected(): void
    {
        $this->getJson('/api/v1/providers?service_type=foguete')->assertUnprocessable()->assertJsonValidationErrors('service_type');
    }

    public function test_returns_parameters_in_order(): void
    {
        $response = $this->getJson("/api/v1/credentials/providers/{$this->provider('wooba')->uuid}/parameters")->assertOk();

        $this->assertSame(['flight', 'hotel'], $response->json('data.service_types'));
        $this->assertSame(['Usuário', 'Senha', 'E-mail de contato'], $response->json('data.parameters.*.title'));
        $this->assertSame(['uuid', 'title', 'description', 'input_type', 'required'], array_keys($response->json('data.parameters.0')));
    }

    public function test_unknown_or_malformed_uuid_is_404(): void
    {
        foreach ([Str::uuid7(), 'nao-e-uuid'] as $uuid) {
            $this->getJson("/api/v1/credentials/providers/$uuid/parameters")
                ->assertNotFound()->assertExactJson(['message' => 'Recurso não encontrado.']);
        }
    }

    public function test_seeder_is_idempotent(): void
    {
        $this->seed();
        $this->seed();

        $this->assertDatabaseCount('providers', 4);
        $this->assertDatabaseCount('credential_parameters', 12);
        $this->assertDatabaseCount('provider_service_types', 5);
    }

    public function test_demo_seeder_only_runs_once_and_when_enabled(): void
    {
        $this->seed();
        $this->assertDatabaseCount('credentials', 0);

        config(['app.seed_demo' => true]);
        $this->seed();
        $this->seed();
        $this->assertDatabaseCount('credentials', 12);
    }
}
