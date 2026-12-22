<?php

namespace App\OpenApi;

use App\Enums\ServiceType;
use OpenApi\Attributes as OA;

interface CredentialEndpoints
{
    #[OA\Get(
        path: '/api/v1/credentials',
        operationId: 'listCredentials',
        summary: 'Lista credenciais, da mais recente para a mais antiga (10 por página)',
        security: [['bearer' => []]],
        tags: ['Credenciais'],
        parameters: [
            new OA\QueryParameter(name: 'name', description: 'Parte do nome da credencial', required: false, schema: new OA\Schema(type: 'string', maxLength: 255)),
            new OA\QueryParameter(name: 'provider', description: 'Parte do nome do fornecedor', required: false, schema: new OA\Schema(type: 'string', maxLength: 255)),
            new OA\QueryParameter(name: 'page', required: false, schema: new OA\Schema(type: 'integer', minimum: 1, default: 1)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Página de credenciais', content: new OA\JsonContent(
                required: ['data', 'meta'],
                properties: [
                    new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/Credential')),
                    new OA\Property(property: 'meta', ref: '#/components/schemas/PaginationMeta'),
                ],
            )),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 422, ref: '#/components/responses/Invalid'),
        ],
    )]
    public function index(): void;

    #[OA\Post(
        path: '/api/v1/credentials/providers/{provider}',
        operationId: 'createCredential',
        summary: 'Cadastra uma credencial para o fornecedor',
        security: [['bearer' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            required: ['description', 'service_type', 'parameters'],
            properties: [
                new OA\Property(property: 'description', type: 'string', maxLength: 255, example: 'Hotel Prime - conta principal'),
                new OA\Property(property: 'service_type', type: 'string', enum: ServiceType::class, example: 'hotel'),
                new OA\Property(property: 'parameters', type: 'array', items: new OA\Items(
                    required: ['credential_parameter_uuid'],
                    properties: [
                        new OA\Property(property: 'credential_parameter_uuid', type: 'string', format: 'uuid'),
                        new OA\Property(property: 'value', type: 'string', nullable: true, example: 'minha-api-key'),
                    ],
                )),
            ],
        )),
        tags: ['Credenciais'],
        parameters: [
            new OA\PathParameter(name: 'provider', description: 'UUID do fornecedor', schema: new OA\Schema(type: 'string', format: 'uuid')),
        ],
        responses: [
            new OA\Response(response: 201, description: 'Credencial criada', headers: [new OA\Header(header: 'Location', description: 'URL da credencial', schema: new OA\Schema(type: 'string', format: 'uri'))], content: new OA\JsonContent(
                required: ['data'],
                properties: [new OA\Property(property: 'data', ref: '#/components/schemas/Credential')],
            )),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 404, ref: '#/components/responses/NotFound'),
            new OA\Response(response: 422, ref: '#/components/responses/Invalid'),
        ],
    )]
    public function store(): void;

    #[OA\Get(
        path: '/api/v1/credentials/{credential}',
        operationId: 'showCredential',
        summary: 'Consulta uma credencial',
        security: [['bearer' => []]],
        tags: ['Credenciais'],
        parameters: [
            new OA\PathParameter(name: 'credential', description: 'UUID da credencial', schema: new OA\Schema(type: 'string', format: 'uuid')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Credencial', content: new OA\JsonContent(
                required: ['data'],
                properties: [new OA\Property(property: 'data', ref: '#/components/schemas/Credential')],
            )),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 404, ref: '#/components/responses/NotFound'),
        ],
    )]
    public function show(): void;

    #[OA\Put(
        path: '/api/v1/credentials/{credential}',
        operationId: 'updateCredential',
        summary: 'Edita a credencial. Valores omitidos, ou ******** em campo password, não mudam',
        security: [['bearer' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            required: ['description', 'service_type'],
            properties: [
                new OA\Property(property: 'description', type: 'string', maxLength: 255, example: 'Hotel Prime - conta principal'),
                new OA\Property(property: 'service_type', type: 'string', enum: ServiceType::class, example: 'hotel'),
                new OA\Property(property: 'credentials', type: 'array', items: new OA\Items(
                    required: ['uuid', 'value'],
                    properties: [
                        new OA\Property(property: 'uuid', type: 'string', format: 'uuid'),
                        new OA\Property(property: 'value', type: 'string', nullable: true, example: 'nova-api-key'),
                    ],
                )),
            ],
        )),
        tags: ['Credenciais'],
        parameters: [
            new OA\PathParameter(name: 'credential', description: 'UUID da credencial', schema: new OA\Schema(type: 'string', format: 'uuid')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Credencial atualizada', content: new OA\JsonContent(
                required: ['data'],
                properties: [new OA\Property(property: 'data', ref: '#/components/schemas/Credential')],
            )),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 404, ref: '#/components/responses/NotFound'),
            new OA\Response(response: 422, ref: '#/components/responses/Invalid'),
        ],
    )]
    public function update(): void;

    #[OA\Patch(
        path: '/api/v1/credentials/{credential}/active',
        operationId: 'activateCredential',
        summary: 'Ativa a credencial (idempotente)',
        security: [['bearer' => []]],
        tags: ['Credenciais'],
        parameters: [
            new OA\PathParameter(name: 'credential', description: 'UUID da credencial', schema: new OA\Schema(type: 'string', format: 'uuid')),
        ],
        responses: [
            new OA\Response(response: 204, description: 'Credencial ativa'),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 404, ref: '#/components/responses/NotFound'),
        ],
    )]
    public function activate(): void;

    #[OA\Patch(
        path: '/api/v1/credentials/{credential}/inactive',
        operationId: 'inactivateCredential',
        summary: 'Inativa a credencial (idempotente)',
        security: [['bearer' => []]],
        tags: ['Credenciais'],
        parameters: [
            new OA\PathParameter(name: 'credential', description: 'UUID da credencial', schema: new OA\Schema(type: 'string', format: 'uuid')),
        ],
        responses: [
            new OA\Response(response: 204, description: 'Credencial inativa'),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 404, ref: '#/components/responses/NotFound'),
        ],
    )]
    public function inactivate(): void;
}
