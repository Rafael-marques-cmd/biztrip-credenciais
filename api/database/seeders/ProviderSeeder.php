<?php

namespace Database\Seeders;

use App\Models\Provider;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProviderSeeder extends Seeder
{
    /** [título, descrição, input_type, obrigatório] */
    private const array PROVIDERS = [
        ['name' => 'Wooba', 'types' => ['flight', 'hotel'], 'parameters' => [
            ['Usuário', 'Usuário de integração', 'text', true],
            ['Senha', 'Senha de integração', 'password', true],
            ['E-mail de contato', 'Recebe avisos da companhia', 'email', false],
        ]],
        ['name' => 'Trend', 'types' => ['hotel'], 'parameters' => [
            ['Usuário', 'Usuário de integração', 'text', true],
            ['Senha', 'Senha de integração', 'password', true],
            ['Código do cliente', 'Número do contrato no fornecedor', 'number', false],
        ]],
        ['name' => 'Hotel Prime', 'types' => ['hotel'], 'parameters' => [
            ['API Key', 'Chave de acesso fornecida pelo hotel', 'text', true],
            ['Secret', 'Segredo da integração', 'password', true],
            ['URL de callback', 'Endereço que recebe as notificações', 'url', false],
        ]],
        ['name' => 'Distribusion', 'types' => ['bus'], 'parameters' => [
            ['Código da agência', 'Número da agência no fornecedor', 'number', true],
            ['Token', 'Token de acesso', 'password', true],
            ['URL do ambiente', 'Endpoint da API', 'url', true],
        ]],
    ];

    public function run(): void
    {
        foreach (self::PROVIDERS as $data) {
            $slug = Str::slug($data['name']);
            $provider = Provider::updateOrCreate(['slug' => $slug], ['name' => $data['name'], 'logo' => null, 'active' => true]);

            foreach ($data['types'] as $i => $type) {
                $provider->serviceTypes()->updateOrCreate(['service_type' => $type], ['position' => $i + 1]);
            }
            foreach ($data['parameters'] as $i => [$title, $description, $inputType, $required]) {
                $provider->parameters()->updateOrCreate(['title' => $title], [
                    'description' => $description, 'input_type' => $inputType, 'required' => $required, 'position' => $i + 1,
                ]);
            }
        }
    }
}
