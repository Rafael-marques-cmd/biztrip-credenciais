<?php

namespace App\OpenApi;

use App\Enums\InputType;
use App\Enums\ServiceType;
use OpenApi\Attributes as OA;

#[OA\Schema(schema: 'Message', required: ['message'], properties: [new OA\Property(property: 'message', type: 'string')])]
#[OA\Schema(
    schema: 'ValidationError',
    required: ['message', 'errors'],
    properties: [
        new OA\Property(property: 'message', type: 'string'),
        new OA\Property(property: 'errors', type: 'object', additionalProperties: new OA\AdditionalProperties(type: 'array', items: new OA\Items(type: 'string'))),
    ],
    example: ['message' => 'O campo Secret é obrigatório.', 'errors' => ['parameters.1.value' => ['O campo Secret é obrigatório.']]],
)]
#[OA\Schema(
    schema: 'PaginationMeta',
    required: ['current_page', 'last_page', 'per_page', 'total'],
    properties: [
        new OA\Property(property: 'current_page', type: 'integer', example: 1),
        new OA\Property(property: 'last_page', type: 'integer', example: 3),
        new OA\Property(property: 'per_page', type: 'integer', example: 10),
        new OA\Property(property: 'total', type: 'integer', example: 25),
    ],
)]
#[OA\Schema(
    schema: 'Provider',
    required: ['uuid', 'name', 'slug', 'logo', 'service_type', 'active'],
    properties: [
        new OA\Property(property: 'uuid', type: 'string', format: 'uuid'),
        new OA\Property(property: 'name', type: 'string', example: 'Hotel Prime'),
        new OA\Property(property: 'slug', type: 'string', example: 'hotel-prime'),
        new OA\Property(property: 'logo', type: 'string', format: 'uri', nullable: true, example: null),
        new OA\Property(property: 'service_type', description: 'Tipo principal do fornecedor', type: 'string', enum: ServiceType::class, nullable: true, example: 'hotel'),
        new OA\Property(property: 'active', type: 'boolean', example: true),
    ],
)]
#[OA\Schema(
    schema: 'CredentialParameter',
    required: ['uuid', 'title', 'description', 'input_type', 'required'],
    properties: [
        new OA\Property(property: 'uuid', type: 'string', format: 'uuid'),
        new OA\Property(property: 'title', type: 'string', example: 'API Key'),
        new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Chave de acesso fornecida pelo hotel'),
        new OA\Property(property: 'input_type', type: 'string', enum: InputType::class, example: 'text'),
        new OA\Property(property: 'required', type: 'boolean', example: true),
    ],
)]
#[OA\Schema(
    schema: 'CredentialValue',
    required: ['uuid', 'value', 'parameter'],
    properties: [
        new OA\Property(property: 'uuid', type: 'string', format: 'uuid'),
        new OA\Property(property: 'value', description: 'Campos password preenchidos voltam como ********', type: 'string', nullable: true, example: 'minha-api-key'),
        new OA\Property(property: 'parameter', ref: '#/components/schemas/CredentialParameter'),
    ],
)]
#[OA\Schema(
    schema: 'Credential',
    required: ['credential_uuid', 'description', 'service_type', 'active', 'provider', 'credential_values'],
    properties: [
        new OA\Property(property: 'credential_uuid', type: 'string', format: 'uuid'),
        new OA\Property(property: 'description', type: 'string', example: 'Hotel Prime - conta principal'),
        new OA\Property(property: 'service_type', type: 'string', enum: ServiceType::class, example: 'hotel'),
        new OA\Property(property: 'active', type: 'boolean', example: true),
        new OA\Property(property: 'provider', ref: '#/components/schemas/Provider'),
        new OA\Property(property: 'credential_values', type: 'array', items: new OA\Items(ref: '#/components/schemas/CredentialValue')),
    ],
)]
final class Schemas {}
