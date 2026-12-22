<?php

return [
    'required' => 'O campo :attribute é obrigatório.',
    'present' => 'O campo :attribute precisa ser enviado.',
    'string' => 'O campo :attribute deve ser um texto.',
    'integer' => 'O campo :attribute deve ser um número inteiro.',
    'email' => 'O campo :attribute deve ser um e-mail válido.',
    'url' => 'O campo :attribute deve ser uma URL válida (http ou https).',
    'regex' => 'O campo :attribute deve ser um número válido (ex.: 10 ou 10.5).',
    'uuid' => 'O campo :attribute deve ser um UUID válido.',
    'in' => 'O valor selecionado para :attribute é inválido.',
    'enum' => 'O valor selecionado para :attribute é inválido.',
    'array' => 'O campo :attribute tem formato inválido.',
    'list' => 'O campo :attribute deve ser uma lista.',
    'distinct' => 'O campo :attribute está repetido.',
    'max' => ['string' => 'O campo :attribute deve ter no máximo :max caracteres.', 'numeric' => 'O campo :attribute deve ser no máximo :max.'],
    'min' => ['numeric' => 'O campo :attribute deve ser no mínimo :min.'],
    'attributes' => [
        'email' => 'e-mail', 'password' => 'senha', 'description' => 'nome da credencial',
        'service_type' => 'tipo de serviço', 'parameters' => 'parâmetros', 'credentials' => 'valores', 'page' => 'página',
    ],
];
