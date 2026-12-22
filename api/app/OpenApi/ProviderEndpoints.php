<?php

namespace App\OpenApi;

use App\Enums\ServiceType;
use OpenApi\Attributes as OA;

interface ProviderEndpoints
{
    #[OA\Get(
        path: '/api/v1/providers',
        operationId: 'listProviders',
        summary: 'Lista os fornecedores',
        security: [['bearer' => []]],
        tags: ['Fornecedores'],
        parameters: [new OA\QueryParameter(name: 'service_type', description: 'Considera todos os tipos atendidos, não só o principal', required: false, schema: new OA\Schema(type: 'string', enum: ServiceType::class))],
        responses: [
            new OA\Response(response: 200, description: 'Fornecedores em ordem alfabética', content: new OA\JsonContent(
                required: ['data'],
                properties: [new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/Provider'))],
            )),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 422, ref: '#/components/responses/Invalid'),
        ],
    )]
    public function index(): void;

    #[OA\Get(
        path: '/api/v1/credentials/providers/{provider}/parameters',
        operationId: 'listProviderParameters',
        summary: 'Campos que o fornecedor exige em uma credencial',
        security: [['bearer' => []]],
        tags: ['Fornecedores'],
        parameters: [new OA\PathParameter(name: 'provider', description: 'UUID do fornecedor', schema: new OA\Schema(type: 'string', format: 'uuid'))],
        responses: [
            new OA\Response(response: 200, description: 'Tipos de serviço e parâmetros', content: new OA\JsonContent(
                required: ['data'],
                properties: [new OA\Property(property: 'data', type: 'object', required: ['service_types', 'parameters'], properties: [
                    new OA\Property(property: 'service_types', type: 'array', items: new OA\Items(type: 'string', enum: ServiceType::class), example: ['hotel']),
                    new OA\Property(property: 'parameters', type: 'array', items: new OA\Items(ref: '#/components/schemas/CredentialParameter')),
                ])],
            )),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
            new OA\Response(response: 404, ref: '#/components/responses/NotFound'),
        ],
    )]
    public function parameters(): void;
}
