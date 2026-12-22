<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('credential_parameters', function (Blueprint $table) {
            $table->id();
            $table->uuid()->unique();
            $table->foreignId('provider_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('description')->nullable();
            $table->string('input_type', 20);
            $table->boolean('required')->default(true);
            $table->unsignedSmallInteger('position')->default(1);
            $table->timestamps();
            $table->unique(['provider_id', 'title']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('credential_parameters');
    }
};
