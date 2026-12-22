<?php

namespace App\Http\Requests;

use App\Models\Provider;
use App\Support\ParameterValueRules;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreCredentialRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'description' => ['required', 'string', 'max:255'],
            'service_type' => ['required', Rule::in($this->provider()->serviceTypes->pluck('service_type')->map->value)],
            'parameters' => ['present', 'list'],
            'parameters.*' => ['array:credential_parameter_uuid,value'],
            'parameters.*.credential_parameter_uuid' => ['required', 'uuid', 'distinct:ignore_case'],
            'parameters.*.value' => ['nullable'],
        ];
    }

    /** @return list<Closure> */
    public function after(ParameterValueRules $values): array
    {
        return [function (Validator $validator) use ($values): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            if (! $this->provider()->active) {
                $validator->errors()->add('provider', __('credentials.provider_inactive'));
            }

            $definitions = $this->provider()->parameters->keyBy('uuid');

            foreach ($this->submittedValues() as $index => [$uuid, $value]) {
                $parameter = $definitions->pull($uuid);

                if ($parameter === null) {
                    $validator->errors()->add("parameters.$index.credential_parameter_uuid", __('credentials.parameter_foreign'));

                    continue;
                }
                if ($values->isMask($parameter, $value)) {
                    $validator->errors()->add("parameters.$index.value", __('credentials.value_is_mask'));
                }
                foreach ($values->check($parameter, $value) as $message) {
                    $validator->errors()->add("parameters.$index.value", $message);
                }
            }

            // O que sobrou em $definitions não foi enviado.
            foreach ($definitions->where('required', true) as $missing) {
                $validator->errors()->add('parameters', __('validation.required', ['attribute' => $missing->title]));
            }
        }];
    }

    /** @return array<string, string|null> valores indexados pelo uuid do parâmetro */
    public function valuesByParameter(): array
    {
        return collect($this->submittedValues())
            ->mapWithKeys(fn (array $pair) => [$pair[0] => $pair[1] === null ? null : (string) $pair[1]])
            ->all();
    }

    /** @return array<int, array{string, mixed}> */
    private function submittedValues(): array
    {
        return array_map(
            fn (array $item) => [strtolower($item['credential_parameter_uuid']), $item['value'] ?? null],
            $this->array('parameters'),
        );
    }

    private function provider(): Provider
    {
        return $this->route('provider');
    }
}
