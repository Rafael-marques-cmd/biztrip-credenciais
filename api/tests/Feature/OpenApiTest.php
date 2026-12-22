<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class OpenApiTest extends TestCase
{
    /** Documentação escrita à mão envelhece; este teste quebra quando uma rota fica de fora (ou sobra). */
    public function test_every_route_is_documented_and_vice_versa(): void
    {
        $this->artisan('l5-swagger:generate')->assertSuccessful();
        $docs = json_decode((string) file_get_contents(storage_path('api-docs/api-docs.json')), true, flags: JSON_THROW_ON_ERROR);

        $documented = [];
        foreach ($docs['paths'] as $path => $operations) {
            foreach ($operations as $method => $operation) {
                $documented[] = strtoupper($method).' '.$path;
                $this->assertSame($path !== '/api/v1/login', isset($operation['security']), "Segurança de $method $path");
            }
        }

        $registered = collect(Route::getRoutes()->getRoutes())
            ->filter(fn ($route) => str_starts_with($route->uri(), 'api/v1/'))
            ->flatMap(fn ($route) => array_map(fn ($method) => "$method /{$route->uri()}", array_diff($route->methods(), ['HEAD'])))
            ->all();

        $this->assertNotEmpty($registered);
        $this->assertEqualsCanonicalizing($registered, $documented);
    }
}
