<?php

namespace Database\Seeders;

use App\Actions\Credentials\CreateCredential;
use App\Enums\InputType;
use App\Models\Credential;
use App\Models\CredentialParameter;
use App\Models\Provider;
use Illuminate\Database\Seeder;

class DemoCredentialSeeder extends Seeder
{
    private const array CREDENTIALS = [
        ['wooba', 'Wooba - conta principal', 'flight', true],
        ['wooba', 'Wooba - hotéis corporativos', 'hotel', true],
        ['wooba', 'Wooba - filial Curitiba', 'flight', false],
        ['trend', 'Trend - tarifa acordo', 'hotel', true],
        ['trend', 'Trend - grupos e eventos', 'hotel', true],
        ['trend', 'Trend - homologação', 'hotel', false],
        ['hotel-prime', 'Hotel Prime - conta principal', 'hotel', true],
        ['hotel-prime', 'Hotel Prime - unidade Recife', 'hotel', true],
        ['hotel-prime', 'Hotel Prime - unidade Porto Alegre', 'hotel', true],
        ['distribusion', 'Distribusion - rodoviário nacional', 'bus', true],
        ['distribusion', 'Distribusion - rotas internacionais', 'bus', true],
        ['distribusion', 'Distribusion - ambiente de testes', 'bus', false],
    ];

    public function run(CreateCredential $create): void
    {
        if (! config('app.seed_demo') || Credential::query()->exists()) {
            return;
        }

        $providers = Provider::query()->with('parameters')->get()->keyBy('slug');

        foreach (self::CREDENTIALS as $i => [$slug, $description, $serviceType, $active]) {
            $provider = $providers[$slug];
            $values = $provider->parameters
                ->mapWithKeys(fn (CredentialParameter $parameter) => [$parameter->uuid => $this->sampleValue($parameter->input_type, $i + 1)])
                ->all();

            $credential = $create($provider, ['description' => $description, 'service_type' => $serviceType], $values);
            $credential->update(['active' => $active]);
        }
    }

    private function sampleValue(InputType $type, int $number): string
    {
        return match ($type) {
            InputType::Text => "demo-usuario-$number",
            InputType::Password => "demo-segredo-$number",
            InputType::Email => "contato$number@example.com",
            InputType::Url => "https://example.com/integracao/$number",
            InputType::Number => (string) (1000 + $number),
        };
    }
}
