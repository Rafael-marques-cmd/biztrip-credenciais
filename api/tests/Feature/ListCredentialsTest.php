<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\BuildsCredentials;
use Tests\TestCase;

class ListCredentialsTest extends TestCase
{
    use BuildsCredentials, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->signInWithProviders();
    }

    public function test_paginates_newest_first_with_the_documented_meta(): void
    {
        foreach (range(1, 11) as $i) {
            $this->createCredential(description: "Conta $i");
        }

        $first = $this->getJson('/api/v1/credentials')->assertOk();
        $this->assertSame(['data', 'meta'], array_keys($first->json()));
        $this->assertSame(['current_page' => 1, 'last_page' => 2, 'per_page' => 10, 'total' => 11], $first->json('meta'));
        $this->assertCount(10, $first->json('data'));
        $this->assertSame('Conta 11', $first->json('data.0.description'));

        $this->assertSame(['Conta 1'], $this->names('page=2'));
        $this->assertSame([], $this->names('page=99'));
        $this->getJson('/api/v1/credentials?page=0')->assertUnprocessable()->assertJsonValidationErrors('page');
    }

    public function test_filters_alone_and_combined(): void
    {
        $this->createCredential('wooba', 'Matriz São Paulo');
        $this->createCredential('trend', 'Matriz Recife');
        $this->createCredential('trend', 'Filial');

        $this->assertSame(['Matriz Recife', 'Matriz São Paulo'], $this->names('name=matriz'));
        $this->assertSame(['Filial', 'Matriz Recife'], $this->names('provider=TREN'));
        $this->assertSame(['Matriz Recife'], $this->names('name=matriz&provider=trend'));
        $this->assertSame([], $this->names('name=inexistente'));
        $this->assertCount(3, $this->names('name=&provider='));
    }

    public function test_search_treats_wildcards_and_zero_as_text(): void
    {
        $this->createCredential(description: 'Desconto 10%');
        $this->createCredential(description: 'conta_teste');
        $this->createCredential(description: 'Sem especiais');

        $this->assertSame(['Desconto 10%'], $this->names('name=%25'));
        $this->assertSame(['conta_teste'], $this->names('name=_'));
        $this->assertSame(['Desconto 10%'], $this->names('name=0'));
    }

    public function test_invalid_utf8_does_not_break_the_search(): void
    {
        $this->getJson('/api/v1/credentials?name=%FF')->assertOk()->assertJsonPath('data', []);
    }

    public function test_query_count_does_not_grow_with_the_page(): void
    {
        $this->createCredential();
        $one = $this->countQueries();

        foreach (range(1, 9) as $i) {
            $this->createCredential(['wooba', 'trend', 'distribusion'][$i % 3]);
        }

        $this->assertSame($one, $this->countQueries());
    }

    private function countQueries(): int
    {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->getJson('/api/v1/credentials')->assertOk();
        DB::disableQueryLog();

        return count(DB::getQueryLog());
    }

    /** @return list<string> */
    private function names(string $query): array
    {
        return $this->getJson("/api/v1/credentials?$query")->assertOk()->json('data.*.description');
    }
}
