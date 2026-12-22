<?php

namespace App\Http\Requests;

use App\Models\Credential;
use App\Support\ParameterValueRules;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateCredentialRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'description' => ['required', 'string', 'max:255'],
            'service_type' => ['required', Rule::in($this->credential()->provider->serviceTypes->pluck('service_type')->map->value)],
            'credentials' => ['sometimes', 'list'],
            'credentials.*' => ['array:uuid,value'],
            'credentials.*.uuid' => ['required', 'uuid', 'distinct:ignore_case'],
            'credentials.*.value' => ['present', 'nullable'],
        ];
    }

    /** @return list<Closure> */
    public function after(ParameterValueRules $values): array
    {
        return [function (Validator $validator) use ($values): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $current = $this->credential()->values->keyBy('uuid');

            foreach ($this->submittedValues() as $index => [$uuid, $value]) {
                $stored = $current->get($uuid);

                if ($stored === null) {
                    $validator->errors()->add("credentials.$index.uuid", __('credentials.value_foreign'));

                    continue;
                }
                if ($values->isMask($stored->parameter, $value)) {
                    continue; // máscara devolvida pelo cliente = "não alterar"
                }
                foreach ($values->check($stored->parameter, $value) as $message) {
                    $validator->errors()->add("credentials.$index.value", $message);
                }
            }
        }];
    }

    /** @return array<string, string|null> apenas valores que devem mudar, pelo uuid de credential_values */
    public function changedValues(): array
    {
        $rules = app(ParameterValueRules::class);
        $current = $this->credential()->values->keyBy('uuid');

        return collect($this->submittedValues())
            ->reject(fn (array $pair) => $rules->isMask($current[$pair[0]]->parameter, $pair[1]))
            ->mapWithKeys(fn (array $pair) => [$pair[0] => $pair[1] === null ? null : (string) $pair[1]])
            ->all();
    }

    /** @return array<int, array{string, mixed}> */
    private function submittedValues(): array
    {
        return array_map(
            fn (array $item) => [strtolower($item['uuid']), $item['value'] ?? null],
            $this->array('credentials'),
        );
    }

    private function credential(): Credential
    {
        return $this->route('credential')->loadMissing(Credential::RESOURCE_RELATIONS);
    }
}
