<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();

            // Who did it (null = system / cron / queue job)
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();

            // What happened: created, updated, deleted, login, logout, export, etc.
            $table->string('event', 50);

            // Which record it happened to (nullable for events like login/export)
            $table->string('auditable_type', 150)->nullable();
            $table->string('auditable_id', 64)->nullable();

            // What changed (only the changed fields, never passwords/PINs/tokens)
            $table->jsonb('old_values')->nullable();
            $table->jsonb('new_values')->nullable();

            $table->ipAddress('ip_address')->nullable();

            // When (no updated_at: audit logs are append-only)
            $table->timestamps();

            $table->index(['auditable_type', 'auditable_id']);
            $table->index(['user_id', 'created_at']);
            $table->index('event');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
