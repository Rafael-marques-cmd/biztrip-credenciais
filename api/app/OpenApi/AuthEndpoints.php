<?php

namespace App\OpenApi;

use OpenApi\Attributes as OA;

interface AuthEndpoints
{
    #[OA\Post(
        path: '/api/v1/login',
        operationId: 'login',
        summary: 'Autentica e devolve um token Bearer (validade de 8 horas)',
        tags: ['Autenticação'],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            required: ['email', 'password'],
            properties: [
                new OA\Property(property: 'email', type: 'string', format: 'email', example: 'teste@biztrip.com.br'),
                new OA\Property(property: 'password', type: 'string', format: 'password', example: 'password'),
            ],
        )),
        responses: [
            new OA\Response(response: 200, description: 'Autenticado', content: new OA\JsonContent(
                required: ['token', 'user'],
                properties: [
                    new OA\Property(property: 'token', type: 'object', required: ['type', 'value', 'created_at'], properties: [
                        new OA\Property(property: 'type', type: 'string', example: 'Bearer'),
                        new OA\Property(property: 'value', type: 'string', example: '1|abcdef123456'),
                        new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
                    ]),
                    new OA\Property(property: 'user', type: 'object', required: ['uuid', 'name', 'email'], properties: [
                        new OA\Property(property: 'uuid', type: 'string', format: 'uuid'),
                        new OA\Property(property: 'name', type: 'string', example: 'Usuário Teste'),
                        new OA\Property(property: 'email', type: 'string', format: 'email', example: 'teste@biztrip.com.br'),
                    ]),
                ],
            )),
            new OA\Response(response: 401, description: 'E-mail ou senha inválidos', content: new OA\JsonContent(ref: '#/components/schemas/Message', example: ['message' => 'E-mail ou senha inválidos.'])),
            new OA\Response(response: 422, ref: '#/components/responses/Invalid'),
            new OA\Response(response: 429, description: 'Mais de 5 tentativas por minuto', content: new OA\JsonContent(ref: '#/components/schemas/Message', example: ['message' => 'Muitas tentativas. Aguarde um minuto e tente de novo.'])),
        ],
    )]
    public function login(): void;

    #[OA\Post(
        path: '/api/v1/logout',
        operationId: 'logout',
        summary: 'Revoga o token atual',
        security: [['bearer' => []]],
        tags: ['Autenticação'],
        responses: [
            new OA\Response(response: 204, description: 'Token revogado'),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthenticated'),
        ],
    )]
    public function logout(): void;
}
