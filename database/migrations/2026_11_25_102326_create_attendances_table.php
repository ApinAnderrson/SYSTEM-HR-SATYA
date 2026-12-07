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
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->string('activity', 50)->nullable();                   // Kegiatan: Work / Work-Over Time
            $table->time('schedule_start')->nullable();                   // Jam Kerja: 08:00
            $table->time('schedule_end')->nullable();                     // Jam Kerja: 17:00
            $table->time('check_in')->nullable();                         // Jam Masuk
            $table->time('check_out')->nullable();                        // Jam Keluar
            $table->unsignedInteger('late_minutes')->default(0);          // Terlambat
            $table->unsignedInteger('early_leave_minutes')->default(0);   // Cepat Pulang
            $table->unsignedInteger('effective_minutes')->default(0);     // Jam Efektif
            $table->unsignedInteger('overtime_minutes')->default(0);      // Lembur
            $table->string('status', 20);                                 // hadir, terlambat, libur, alpha
            $table->string('note')->nullable();                           // Catatan
            $table->timestamps();

            $table->unique(['user_id', 'date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
