<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ServiceType;
use App\Http\Controllers\Controller;
use App\Http\Resources\CredentialParameterResource;
use App\Http\Resources\ProviderResource;
use App\Models\Provider;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class ProviderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['service_type' => ['nullable', Rule::enum(ServiceType::class)]]);

        return ProviderResource::collection(
            Provider::query()
                ->with('serviceTypes')
                ->when($request->enum('service_type', ServiceType::class), fn ($query, ServiceType $type) => $query->servingType($type))
                ->orderBy('name')
                ->get()
        );
    }

    public function parameters(Provider $provider): JsonResponse
    {
        return response()->json(['data' => [
            'service_types' => $provider->serviceTypes->pluck('service_type'),
            'parameters' => CredentialParameterResource::collection($provider->parameters),
        ]]);
    }
}
