<?php

namespace Tests\Unit;

use App\Enums\InputType;
use App\Models\CredentialParameter;
use App\Support\ParameterValueRules;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ParameterValueRulesTest extends TestCase
{
    #[DataProvider('values')]
    public function test_checks_value_by_input_type(InputType $type, mixed $value, bool $valid): void
    {
        $errors = (new ParameterValueRules)->check($this->parameter($type), $value);

        $this->assertSame($valid, $errors === [], implode(' ', $errors));
    }

    /** @return iterable<string, array{InputType, mixed, bool}> */
    public static function values(): iterable
    {
        yield 'texto' => [InputType::Text, 'abc', true];
        yield 'texto numérico JSON' => [InputType::Text, 123, false];
        yield 'senha' => [InputType::Password, 's3nh@', true];
        yield 'e-mail' => [InputType::Email, 'a@example.com', true];
        yield 'e-mail inválido' => [InputType::Email, 'a@', false];
        yield 'url https' => [InputType::Url, 'https://example.com/x?y=1', true];
        yield 'url localhost' => [InputType::Url, 'http://localhost', true];
        yield 'url javascript' => [InputType::Url, 'javascript:alert(1)', false];
        yield 'url ftp' => [InputType::Url, 'ftp://example.com', false];
        yield 'inteiro JSON' => [InputType::Number, 10, true];
        yield 'decimal texto' => [InputType::Number, '-10.5', true];
        yield 'vírgula' => [InputType::Number, '10,5', false];
        yield 'científico' => [InputType::Number, '1e5', false];
        yield 'quebra de linha' => [InputType::Number, "10\n", false];
    }

    #[DataProvider('types')]
    public function test_empty_is_valid_only_when_optional(InputType $type): void
    {
        $this->assertNotSame([], (new ParameterValueRules)->check($this->parameter($type), null));
        $this->assertSame([], (new ParameterValueRules)->check($this->parameter($type, required: false), null));
    }

    /** @return iterable<string, array{InputType}> */
    public static function types(): iterable
    {
        foreach (InputType::cases() as $type) {
            yield $type->value => [$type];
        }
    }

    public function test_mask_only_matters_for_secrets(): void
    {
        $rules = new ParameterValueRules;

        $this->assertTrue($rules->isMask($this->parameter(InputType::Password), '********'));
        $this->assertFalse($rules->isMask($this->parameter(InputType::Text), '********'));
    }

    private function parameter(InputType $type, bool $required = true): CredentialParameter
    {
        return new CredentialParameter(['title' => 'Campo', 'input_type' => $type, 'required' => $required]);
    }
}
