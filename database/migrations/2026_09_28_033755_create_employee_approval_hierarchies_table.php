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
        Schema::create('employee_approval_hierarchies', function (Blueprint $table) {
            $table->id();
            $table->string('requester_office');
            $table->string('requester_position_name');
            $table->foreignId('kabag_user_id')
                ->nullable()->constrained('users')->restrictOnDelete();

            $table->foreignId('manager_user_id')
                ->nullable()->constrained('users')->restrictOnDelete();

            $table->foreignId('director_1_user_id')
                ->nullable()->constrained('users')->restrictOnDelete();

            $table->foreignId('director_2_user_id')
                ->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->unique(
                [
                    'requester_office',
                    'requester_hierarchy',
                    'requester_position_name',
                ],
                'approval_routes_requester_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employee_hierarchies');
    }
};
