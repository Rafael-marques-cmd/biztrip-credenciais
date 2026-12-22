<?php

namespace App\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Info(
    version: '1.0.0',
    title: 'Biztrip - API de credenciais de fornecedores',
    description: 'Faça login em POST /api/v1/login, clique em "Authorize" e cole o campo token.value. Usuário de teste: teste@biztrip.com.br / password.',
)]
#[OA\Server(url: '/', description: 'Servidor atual')]
#[OA\SecurityScheme(securityScheme: 'bearer', type: 'http', scheme: 'bearer')]
#[OA\Tag(name: 'Autenticação')]
#[OA\Tag(name: 'Fornecedores')]
#[OA\Tag(name: 'Credenciais')]
#[OA\Response(response: 'Unauthenticated', description: 'Token ausente, inválido ou expirado', content: new OA\JsonContent(ref: '#/components/schemas/Message', example: ['message' => 'Não autenticado.']))]
#[OA\Response(response: 'NotFound', description: 'UUID inexistente ou malformado', content: new OA\JsonContent(ref: '#/components/schemas/Message', example: ['message' => 'Recurso não encontrado.']))]
#[OA\Response(response: 'Invalid', description: 'Dados inválidos', content: new OA\JsonContent(ref: '#/components/schemas/ValidationError'))]
final class ApiDoc {}
