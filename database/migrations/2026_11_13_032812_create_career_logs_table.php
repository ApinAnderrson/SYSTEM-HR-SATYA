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
        Schema::create('career_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');

            // Category: 'mutation' (pindah divisi/promosi) | 'committee' (kepanitiaan)
            $table->string('category', 50)->index();

            // Summary title, e.g., "Mutasi Divisi", "HUT Perusahaan ke-15"
            $table->string('title');

            // Used for 'mutation' (tracks before & after cleanly)
            $table->string('from_division')->nullable();
            $table->string('from_position')->nullable();
            $table->string('to_division')->nullable();
            $table->string('to_position')->nullable();

            // Used for 'committee' or general role, e.g., "Ketua Panitia", "Sekretaris"
            $table->string('role')->nullable();

            // Optional official document/SK number & notes
            $table->string('reference_number')->nullable();
            $table->text('notes')->nullable();

            $table->date('start_date');
            $table->date('end_date')->nullable(); // null = masih aktif / berlangsung

            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('career_logs');
    }
};
