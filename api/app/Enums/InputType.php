<?php

namespace App\Enums;

enum InputType: string
{
    case Text = 'text';
    case Password = 'password';
    case Email = 'email';
    case Url = 'url';
    case Number = 'number';

    /** @return list<string> */
    public function rules(): array
    {
        return match ($this) {
            self::Text, self::Password => ['string', 'max:2048'],
            self::Email => ['string', 'max:255', 'email:rfc'],
            self::Url => ['string', 'max:2048', 'url:http,https'],
            self::Number => ['max:64', 'regex:/^-?\d+(\.\d+)?$/D'],
        };
    }

    public function isSecret(): bool
    {
        return $this === self::Password;
    }
}
