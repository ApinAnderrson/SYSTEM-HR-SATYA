<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('leave_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->integer('days');
            $table->string('gender_eligibility', 20)->default('all');
            $table->string('marriage_eligibility', 20)->default('all');
            $table->unsignedSmallInteger('dependents_eligibility')->default(0);
            $table->string('religion_eligibility', 30)->default('all');
            $table->string('worship_visit_eligibility', 30)->default('all');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('leave_types');
    }
};
