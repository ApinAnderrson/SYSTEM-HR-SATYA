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
        Schema::create('nominatives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->string('nip')->unique();
            $table->string('full_name');
            $table->string('place_of_birth');
            $table->date('date_of_birth');
            $table->string('religion')->nullable();
            $table->string('highest_education')->nullable();
            $table->string('current_education')->nullable();
            $table->string('university_name')->nullable();
            $table->string('major')->nullable();
            $table->string('position');
            $table->string('extension_number')->nullable();
            $table->string('department');
            $table->date('date_joined');
            $table->text('domicile_address');
            $table->string('subdistrict')->nullable(); // Kelurahan
            $table->string('district')->nullable();    // Kecamatan
            $table->string('home_phone')->nullable();
            $table->string('phone_number');
            $table->string('blood_type', 3)->nullable();
            $table->string('whatsapp_number')->nullable();
            $table->string('email')->unique();
            $table->string('family_card_number', 16)->nullable(); // No KK
            $table->string('national_id_number', 16)->unique();   // No KTP (NIK)
            $table->string('id_card_expiry_date')->nullable();
            $table->string('gender');
            $table->string('tax_id_number', 20)->nullable();       // NPWP
            $table->string('mother_name')->nullable();
            $table->string('father_name')->nullable();
            $table->string('marital_status');
            $table->string('spouse_name')->nullable();
            $table->unsignedInteger('number_of_children')->default(0);

            // Child 1 Details
            $table->string('child_1_name')->nullable();
            $table->date('child_1_date_of_birth')->nullable();

            // Child 2 Details
            $table->string('child_2_name')->nullable();
            $table->date('child_2_date_of_birth')->nullable();

            // Child 3 Details
            $table->string('child_3_name')->nullable();
            $table->date('child_3_date_of_birth')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('nominatives');
    }
};
