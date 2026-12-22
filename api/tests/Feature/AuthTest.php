<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create(['email' => 'teste@biztrip.com.br', 'password' => 'password']);
    }

    public function test_login_returns_the_documented_format(): void
    {
        $response = $this->postJson('/api/v1/login', ['email' => 'teste@biztrip.com.br', 'password' => 'password'])->assertOk();

        $this->assertSame(['token', 'user'], array_keys($response->json()));
        $this->assertSame(['type', 'value', 'created_at'], array_keys($response->json('token')));
        $this->assertSame('Bearer', $response->json('token.type'));
        $this->assertMatchesRegularExpression('/^\d+\|\w+$/', $response->json('token.value'));
        $this->assertMatchesRegularExpression('/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/', $response->json('token.created_at'));
        $this->assertSame(['uuid' => $this->user->uuid, 'name' => $this->user->name, 'email' => 'teste@biztrip.com.br'], $response->json('user'));
    }

    public function test_login_ignores_email_case(): void
    {
        $this->postJson('/api/v1/login', ['email' => 'Teste@BizTrip.com.br', 'password' => 'password'])->assertOk();
    }

    public function test_wrong_password_and_unknown_email_get_the_same_401(): void
    {
        foreach (['teste@biztrip.com.br', 'ninguem@biztrip.com.br'] as $email) {
            $this->postJson('/api/v1/login', ['email' => $email, 'password' => 'errada'])
                ->assertUnauthorized()->assertExactJson(['message' => 'E-mail ou senha inválidos.']);
        }
    }

    public function test_invalid_login_payload_is_rejected(): void
    {
        $this->postJson('/api/v1/login')->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);
        $this->postJson('/api/v1/login', ['email' => ['a@b.com'], 'password' => 'x'])
            ->assertUnprocessable()->assertJsonValidationErrors(['email']);
    }

    public function test_sixth_attempt_in_a_minute_is_throttled(): void
    {
        $attempt = fn () => $this->postJson('/api/v1/login', ['email' => 'teste@biztrip.com.br', 'password' => 'errada']);

        for ($i = 0; $i < 5; $i++) {
            $attempt()->assertUnauthorized();
        }

        $attempt()->assertTooManyRequests()
            ->assertHeader('Retry-After')
            ->assertExactJson(['message' => 'Muitas tentativas. Aguarde um minuto e tente de novo.']);
    }

    public function test_logout_revokes_the_token(): void
    {
        $token = $this->postJson('/api/v1/login', ['email' => 'teste@biztrip.com.br', 'password' => 'password'])->json('token.value');

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->postJson('/api/v1/logout')->assertNoContent();

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/v1/providers')->assertUnauthorized();
    }

    public function test_expired_token_is_rejected(): void
    {
        $token = $this->postJson('/api/v1/login', ['email' => 'teste@biztrip.com.br', 'password' => 'password'])->json('token.value');

        $this->app['auth']->forgetGuards();
        $this->travel(481)->minutes();
        $this->withToken($token)->getJson('/api/v1/providers')->assertUnauthorized();
    }

    public function test_protected_route_answers_json_even_without_accept_header(): void
    {
        $this->get('/api/v1/credentials')->assertUnauthorized()->assertExactJson(['message' => 'Não autenticado.']);
    }
}
