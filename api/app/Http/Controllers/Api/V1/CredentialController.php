<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\Credentials\CreateCredential;
use App\Actions\Credentials\UpdateCredential;
use App\Http\Controllers\Controller;
use App\Http\Requests\IndexCredentialRequest;
use App\Http\Requests\StoreCredentialRequest;
use App\Http\Requests\UpdateCredentialRequest;
use App\Http\Resources\CredentialCollection;
use App\Http\Resources\CredentialResource;
use App\Models\Credential;
use App\Models\Provider;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class CredentialController extends Controller
{
    private const int PER_PAGE = 10;

    public function index(IndexCredentialRequest $request): CredentialCollection
    {
        return new CredentialCollection(
            Credential::query()
                ->with(Credential::RESOURCE_RELATIONS)
                ->filter($request->validated())
                ->latest('id')
                ->paginate(self::PER_PAGE)
        );
    }

    public function store(StoreCredentialRequest $request, Provider $provider, CreateCredential $create): JsonResponse
    {
        $credential = $create($provider, $request->safe(['description', 'service_type']), $request->valuesByParameter());

        return CredentialResource::make($credential)
            ->response()
            ->setStatusCode(Response::HTTP_CREATED)
            ->header('Location', route('credentials.show', $credential));
    }

    public function show(Credential $credential): CredentialResource
    {
        return CredentialResource::make($credential->load(Credential::RESOURCE_RELATIONS));
    }

    public function update(UpdateCredentialRequest $request, Credential $credential, UpdateCredential $update): CredentialResource
    {
        return CredentialResource::make(
            $update($credential, $request->safe(['description', 'service_type']), $request->changedValues())
        );
    }

    public function activate(Credential $credential): Response
    {
        $credential->update(['active' => true]);

        return response()->noContent();
    }

    public function inactivate(Credential $credential): Response
    {
        $credential->update(['active' => false]);

        return response()->noContent();
    }
}
