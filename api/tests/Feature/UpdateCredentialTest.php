<?php

namespace Tests\Feature;

use App\Models\Credential;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Tests\Concerns\BuildsCredentials;
use Tests\TestCase;

class UpdateCredentialTest extends TestCase
{
    use BuildsCredentials, RefreshDatabase;

    private Credential $credential;

    protected function setUp(): void
    {
        parent::setUp();
        $this->signInWithProviders();
        $this->credential = $this->createCredential();
    }

    public function test_changes_only_what_was_sent(): void
    {
        $this->update([['uuid' => $this->valueUuid($this->credential, 'API Key'), 'value' => 'nova-chave']])
            ->assertOk()
            ->assertJsonPath('data.description', 'Novo nome')
            ->assertJsonPath('data.credential_values.*.value', ['nova-chave', '********', 'https://example.com/callback']);

        $this->assertStored(['nova-chave', 'segredo-original', 'https://example.com/callback']);
    }

    public function test_values_are_optional(): void
    {
        $this->putJson($this->url(), ['description' => 'Novo nome', 'service_type' => 'hotel'])->assertOk();
        $this->assertStored(['texto-original', 'segredo-original', 'https://example.com/callback']);
    }

    public function test_mask_keeps_the_secret_and_a_new_value_replaces_it(): void
    {
        $uuid = $this->valueUuid($this->credential, 'Secret');

        $this->update([['uuid' => $uuid, 'value' => '********']])->assertOk();
        $this->assertStored(['texto-original', 'segredo-original', 'https://example.com/callback']);

        $this->update([['uuid' => $uuid, 'value' => 'segredo-novo']])->assertOk();
        $this->assertStored(['texto-original', 'segredo-novo', 'https://example.com/callback']);
    }

    public function test_optional_can_be_emptied_but_required_cannot(): void
    {
        $this->update([['uuid' => $this->valueUuid($this->credential, 'URL de callback'), 'value' => null]])->assertOk();
        $this->update([['uuid' => $this->valueUuid($this->credential, 'API Key'), 'value' => '']])
            ->assertUnprocessable()->assertJsonValidationErrors('credentials.0.value');

        $this->assertStored(['texto-original', 'segredo-original', null]);
    }

    public function test_value_from_another_credential_is_rejected(): void
    {
        $other = $this->createCredential();

        $this->update([['uuid' => $this->valueUuid($other, 'API Key'), 'value' => 'invasão']])
            ->assertUnprocessable()->assertJsonValidationErrors('credentials.0.uuid');
        $this->assertSame('Conta principal', $this->credential->fresh()->description);
    }

    public function test_top_level_fields_are_validated(): void
    {
        $this->putJson($this->url())->assertUnprocessable()->assertJsonValidationErrors(['description', 'service_type']);
        $this->putJson($this->url(), ['description' => 'X', 'service_type' => 'bus'])->assertJsonValidationErrors('service_type');
        $this->putJson('/api/v1/credentials/'.Str::uuid7(), ['description' => 'X', 'service_type' => 'hotel'])->assertNotFound();
    }

    public function test_credential_of_inactive_provider_is_still_editable(): void
    {
        $this->provider()->update(['active' => false]);

        $this->update([])->assertOk();
    }

    public function test_activation_is_idempotent_both_ways(): void
    {
        foreach (['inactive' => false, 'inactive ' => false, 'active' => true, 'active ' => true] as $action => $expected) {
            $this->patchJson($this->url().'/'.trim($action))->assertNoContent();
            $this->assertSame($expected, $this->credential->fresh()->active);
        }
        $this->patchJson('/api/v1/credentials/nao-e-uuid/active')->assertNotFound();
    }

    public function test_unsupported_method_is_405_in_portuguese(): void
    {
        $this->deleteJson($this->url())
            ->assertMethodNotAllowed()->assertHeader('Allow')
            ->assertExactJson(['message' => 'Método não permitido para esta rota.']);
    }

    /** @param list<array{uuid: string, value: string|null}> $values */
    private function update(array $values): TestResponse
    {
        return $this->putJson($this->url(), ['description' => 'Novo nome', 'service_type' => 'hotel', 'credentials' => $values]);
    }

    private function url(): string
    {
        return "/api/v1/credentials/{$this->credential->uuid}";
    }

    /** @param list<string|null> $expected */
    private function assertStored(array $expected): void
    {
        $this->assertSame($expected, $this->credential->values()->get()->pluck('value')->all());
    }
}
