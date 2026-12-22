<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        // Mesma mensagem para e-mail inexistente e senha errada (não revela usuários).
        $credentials['email'] = mb_strtolower($credentials['email']);

        // validate() confere a senha sem deixar o usuário preso no guard.
        if (! Auth::guard('web')->validate($credentials)) {
            throw new AuthenticationException(__('auth.failed'));
        }

        $user = User::query()->where('email', $credentials['email'])->firstOrFail();
        $token = $user->createToken('web', expiresAt: now()->addMinutes(config('sanctum.expiration')));

        return response()->json([
            'token' => [
                'type' => 'Bearer',
                'value' => $token->plainTextToken,
                'created_at' => $token->accessToken->created_at,
            ],
            'user' => $user->only(['uuid', 'name', 'email']),
        ]);
    }

    public function logout(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
