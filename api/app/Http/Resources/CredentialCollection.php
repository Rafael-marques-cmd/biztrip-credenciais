<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Support\Arr;

class CredentialCollection extends ResourceCollection
{
    public $collects = CredentialResource::class;

    /**
     * @param  array<string, mixed>  $paginated
     * @param  array<string, mixed>  $default
     * @return array<string, mixed>
     */
    public function paginationInformation(Request $request, array $paginated, array $default): array
    {
        return ['meta' => Arr::only($paginated, ['current_page', 'last_page', 'per_page', 'total'])];
    }
}
