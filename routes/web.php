<?php

use App\Http\Controllers\AttendancesController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\CalendarGroupEventController;
use App\Http\Controllers\CareerLogController;
use App\Http\Controllers\EmployeeApprovalHierarchyController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\EmployeeHierarchyController;
use App\Http\Controllers\ExportDataController;
use App\Http\Controllers\GeneratePDFController;
use App\Http\Controllers\LearnAndGrowController;
use App\Http\Controllers\LearnAndGrowDocumentController;
use App\Http\Controllers\LearnAndGrowVideoController;
use App\Http\Controllers\LeaveApproval;
use App\Http\Controllers\LeaveApprovalController;
use App\Http\Controllers\LeaveRequestController;
use App\Http\Controllers\MutasiCutiController;
use App\Http\Controllers\MutationLeaveController;
use App\Http\Controllers\NominativeController;
use App\Http\Controllers\OvertimeController;
use App\Http\Controllers\PermissionRequestController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PushController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\QuizQuestionController;
use App\Models\LearnAndGrowDocument;
use App\Models\LearnAndGrowVideo;
use App\Models\LeaveRequest;
use App\Models\PermissionRequest;
use App\Models\User;
use App\Notifications\NominativeUpdateNotification;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
    use App\Http\Controllers\ExcelController;



Route::middleware('auth')->group(function () {
    Route::middleware(['auth'])->group(function () {
        Route::get('/complete-profile', function(){
            return Inertia::render('CompleteProfile/ProfileForm');
        })->name('profile.complete.index');
        Route::put('/complete-profile/{id}', [ProfileController::class, 'updateNullableData'])->name('profile.complete.update');
    });
    
    Route::middleware(['auth'])->group(function () {
        Route::get('/complete-nominative', function(){
            return Inertia::render('CompleteProfile/NominativeForm');
        })->name('nominative.complete.index');
        Route::post('/complete-nominative', [NominativeController::class, 'NewUpdateNominative'])->name('nominative.complete.createUpdate');
    });

    Route::middleware(['auth', 'profile.complete'])->group(function () {
        Route::get('/dashboard', function () {
            $user = Auth::user();
            $isDireksi = $user->position_name === 'Direksi';

            // Sort helper: newest first, ties broken by id
            $newestFirst = fn ($collection) => $collection->sortBy([
                fn ($a, $b) => ($b->created_at?->timestamp ?? 0) <=> ($a->created_at?->timestamp ?? 0),
                fn ($a, $b) => $b->id <=> $a->id,
            ]);

            // Leave & permission requests (Direksi sees everyone, others only their own)
            $userLeaveRequest = LeaveRequest::with(['userLeaveRequest', 'leaveType'])
                ->when(!$isDireksi, fn ($q) => $q->where('user_id', $user->id))
                ->latest()
                ->limit(10)
                ->get()
                ->each(fn ($item) => $item->request_type = 'leave');

            $userPermissionRequest = PermissionRequest::with('userPermissionRequest')
                ->when(!$isDireksi, fn ($q) => $q->where('request_by', $user->id))
                ->latest()
                ->limit(10)
                ->get()
                ->each(fn ($item) => $item->request_type = 'permission');

            $combine = $newestFirst($userLeaveRequest->concat($userPermissionRequest))
                ->take(10)
                ->values();

            // Learn & Grow (10 each, so the final 10 are the newest overall)
            $documents = LearnAndGrowDocument::latest()
                ->limit(10)
                ->get()
                ->each(fn ($item) => $item->type = 'documents');

            $videos = LearnAndGrowVideo::latest()
                ->limit(10)
                ->get()
                ->each(fn ($item) => $item->type = 'videos');

            $learnAndGrowCombine = $newestFirst($documents->concat($videos))
                ->take(10)
                ->values();

            return Inertia::render('Dashboard', [
                'combine' => $combine,
                'learnAndGrowCombine' => $learnAndGrowCombine,
            ]);
        })->name('dashboard');
        
        Route::get('/', function () {
            return redirect()->route('dashboard');
        })->name('home');

        Route::get('/audit-log', [AuditLogController::class, 'index'])->name('auditlog.index');

        Route::get('/absensi', [AttendancesController::class, 'index'])->name('attendance.index');

        Route::get('/profile', [ProfileController::class, 'index'])
            ->name('profile');
            
        Route::put('/profile/updateSignature', [ProfileController::class, 'updateSignature'])
            ->name('profile.updateSignature');
            
        Route::put('/profile/updatePassword', [ProfileController::class, 'updatePassword'])
            ->name('profile.updatePassword');
        
        Route::put('/profile/updateInformation', [ProfileController::class, 'updateInformation'])
            ->name('profile.updateInformation');
        
        Route::patch('/profile', [ProfileController::class, 'update'])
                ->name('profile.update');
        
        Route::delete('/profile', [ProfileController::class, 'destroy'])
                ->name('profile.destroy');

        Route::get("/riwayat", [LeaveApprovalController::class, 'leaveHistory']);

        Route::get("/kalender-satya", [CalendarController::class, 'index'])->name('calendar.index');

        Route::get('/sop-prosedur/video', [LearnAndGrowVideoController::class, 'index']);
        Route::get('/sop-prosedur/dokumen', [LearnAndGrowDocumentController::class, 'index']);
        Route::get('/sop-prosedur', [LearnAndGrowController::class, 'dashboard']);

        // HALAMAN PENGAJUAN CUTI
        Route::get("/pengajuan-cuti", [LeaveRequestController::class, 'create']);
        Route::get("/pengajuan-izin-sakit", [PermissionRequestController::class, 'create']);
        Route::get("/pengajuan-lembur", [OvertimeController::class, 'create']);

        // STORE PENGAJUAN CUTI
        Route::post("/pengajuan-cuti", [LeaveRequestController::class, 'store']);
        Route::post("/pengajuan-izin-sakit", [PermissionRequestController::class, 'store']);
        Route::post("/pengajuan-lembur", [OvertimeController::class, 'store']);


        Route::get(
            '/permission-requests/{permissionRequest}/pdf',
            [GeneratePDFController::class, 'permissionPDF']
        )->name('permission-requests.pdf');

        Route::get(
            '/overtime-requests/{overtimeRequest}/pdf',
            [GeneratePDFController::class, 'overtimePDF']
        )->name('overtime-requests.pdf');

        Route::get(
            '/leave-requests/{leaveRequest}/pdf',
            [GeneratePDFController::class, 'leavePDF']
        )->name('leave-requests.pdf');
        
        Route::get(
            '/nominative/{nominative}/pdf',
            [GeneratePDFController::class, 'nominative']
        )->name('nominative.pdf');

        Route::post("/logout", function (Request $request) {
            Auth::logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();
        })->name('logout');

        Route::post('/nominative/trigger-update', function (NotificationService $notificationService) {
            $resetTime = now()->addDay();
            $targetDate = $resetTime->copy()->locale('id')->translatedFormat('l, d F Y');

            // Fast single-query update
            User::where('is_active', true)->update([
                'update_nominative_at' => $resetTime,
            ]);

            // Run notification loop AFTER sending response back to React
            dispatch(function () use ($notificationService, $targetDate) {
                set_time_limit(0);
                $employees = User::where('is_active', true)->get();
                foreach ($employees as $employee) {
                    $notificationService->sendNominativeUpdateNotification($employee, $targetDate);
                }
            })->afterResponse();

            return back()->with('success', 'Pembaruan berhasil dijadwalkan & notifikasi sedang diproses.');
        })->name('nominative.trigger');
    });

    Route::middleware(['auth', 'hierarchy:Guest, Admin, pos:Admin', 'profile.complete'])->group(function(){
        Route::get('/kuis', [QuizController::class, 'quizTest'])->name('quizzes.list');
        Route::post('/ajukan-kuis', [QuizController::class, 'quizRequest'])->name('quizzes.request');
        // Route::get('/kuis-history', [QuizController::class, 'quizTest']);
        Route::get('/kuis/ujian/{id}', [QuizController::class, 'quizExam'])->name('quizzes.exam');
        Route::post('/kuis/ujian/{id}', [QuizController::class, 'quizEntry'])->name('quizzes.entry');
        Route::post('/kuis/ujian/{id}/submit', [QuizController::class, 'quizExamSubmit'])->name('quizzes.submit');
        Route::get('/kuis/ujian/{id}/score', [QuizController::class, 'quizExamScore'])->name('quizzes.score');
    });

    Route::middleware(['auth', 'hierarchy:Kepala Bagian, Manajer, Direksi, Admin, pos:HRD, pos:Admin', 'profile.complete'])->group(function(){
        Route::get("/persetujuan", [LeaveApprovalController::class, 'index'])->name('persetujuan-cuti.index');
        Route::put("/persetujuan-cuti/{id}", [LeaveApprovalController::class, 'approveUpdate']);
        Route::put("/penolakan-cuti/{id}", [LeaveApprovalController::class, 'rejectUpdate']);

        Route::put("/persetujuan-reset-saldo-cuti/{id}", [MutationLeaveController::class, 'approveReset']);
        Route::put("/penolakan-reset-saldo-cuti/{id}", [MutationLeaveController::class, 'rejectReset']);

        Route::put("/persetujuan-penambahan-pengurangan-cuti-semua-karyawan/{id}", [MutationLeaveController::class, 'approveAllEmployeeLeave']);
        Route::put("/penolakan-penambahan-pengurangan-cuti-semua-karyawan/{id}", [MutationLeaveController::class, 'rejectAllEmployeeLeave']);

        Route::put("/persetujuan-perubahan-saldo-cuti-hierarchy/{id}", [MutationLeaveController::class, 'approveChangeTotalHierarchy']);
        Route::put("/penolakan-perubahan-saldo-cuti-hierarchy/{id}", [MutationLeaveController::class, 'rejectChangeTotalHierarchy']);

        Route::put("/persetujuan-perubahan-saldo-cuti-karyawan/{id}", [MutationLeaveController::class, 'approveChangeEmployeeLeave']);
        Route::put("/penolakan-perubahan-saldo-cuti-karyawan/{id}", [MutationLeaveController::class, 'rejectChangeEmployeeLeave']);

        Route::put("/persetujuan-izin-sakit/{id}", [PermissionRequestController::class, 'approvePermission']);
        Route::put("/penolakan-izin-sakit/{id}", [PermissionRequestController::class, 'rejectPermission']);

        Route::put("/persetujuan-lembur/{id}", [OvertimeController::class, 'approveOvertime']);
        Route::put("/penolakan-lembur/{id}", [OvertimeController::class, 'rejectOvertime']);
        
        Route::put("/persetujuan-pengajuan-kuis/{id}", [QuizController::class, 'approveQuizRequest']);
        Route::put("/penolakan-pengajuan-kuis/{id}", [QuizController::class, 'rejectQuizRequest']);
    });

    Route::middleware(['auth', 'position:HRD, Direksi, Admin, pos:Admin', 'profile.complete'])->group(function(){
        Route::get("/karyawan", [EmployeeController::class, 'index']);
        Route::post("/karyawan", [EmployeeController::class, 'store']);
        Route::put("/karyawan/{id}", [EmployeeController::class, 'update'])->name('karyawan.update');
        Route::delete("/karyawan/{id}", [EmployeeController::class, 'destroy'])->name('karyawan.destroy');

        Route::get("/data-pengajuan-karyawan", [ExportDataController::class, 'exportToGoogleSheets'])->name('export.exportAllApprovalData');

        Route::get("/hirarki-karyawan", [EmployeeApprovalHierarchyController::class, 'index']);
        Route::post("/hirarki-karyawan", [EmployeeApprovalHierarchyController::class, 'store']);
        Route::delete("/hirarki-delete/{id}", [EmployeeApprovalHierarchyController::class, 'delete'])->name('hierarchy.delete');
        Route::put("/hirarki-update/{id}", [EmployeeApprovalHierarchyController::class, 'update'])->name('hierarchy.update');

        Route::post('/buat-agenda', [CalendarController::class, 'store'])->name('calendar.store');
        Route::put('/edit-agenda/{id}', [CalendarController::class, 'update'])->name('calendar.update');
        Route::delete('/delete-agenda/{id}', [CalendarController::class, 'delete'])->name('calendar.delete');
        
        Route::post('/buat-group', [CalendarGroupEventController::class, 'store'])->name('calendarGroup.store');
        Route::put('/buat-group/{id}', [CalendarGroupEventController::class, 'update'])->name('calendarGroup.update');
        Route::delete('/buat-group/{id}', [CalendarGroupEventController::class, 'destroy'])->name('calendarGroup.destroy');

        Route::put('/edit-agenda/{id}', [CalendarController::class, 'update'])->name('calendar.update');
        Route::delete('/delete-agenda/{id}', [CalendarController::class, 'delete'])->name('calendar.delete');

        // Route::post('/careerlog-create', [CareerLogController::class, 'store'])->name('careerlog.store');
        Route::post('/career-logs', [CareerLogController::class, 'store'])->name('careerlog.store');
        Route::put('/career-logs/{careerLog}', [CareerLogController::class, 'update'])->name('careerlog.update');
        Route::delete('/career-logs/{careerLog}', [CareerLogController::class, 'destroy'])->name('careerlog.destroy');
    });

    Route::middleware(['auth', 'position:HRD, Admin, pos:admin', 'profile.complete'])->group(function(){
        Route::get("/mutasi-saldo-cuti", [MutationLeaveController::class, 'index']);
        Route::post("/ajukan-saldo-cuti", [MutationLeaveController::class, 'applyLeaveBalance']);

        Route::put("/ajukan-ubah-jumlah-saldo-cuti/{id}", [MutationLeaveController::class, 'applyChangeTotalHierarchy']);
        Route::post("/ajukan-perubahan-saldo-cuti-semua-karyawan", [MutationLeaveController::class, 'applyAllEmployeeLeave']);
    });

    Route::middleware(['auth', 'position:Kepatuhan, Direksi, Admin, pos:Admin', 'profile.complete'])->group(function(){
        Route::get('/penginputan-video', [LearnAndGrowVideoController::class, 'videoInput']);
        Route::post('/penginputan-video', [LearnAndGrowVideoController::class, 'createVideoInput']);

        Route::get('/penginputan-dokumen', [LearnAndGrowDocumentController::class, 'documentInput']);
        Route::post('/penginputan-dokumen', [LearnAndGrowDocumentController::class, 'createDocumentInput']);

        Route::put('learn-and-grow-video/{video}', [LearnAndGrowVideoController::class, 'update'])->name('learn-and-grow-video.update');
        Route::put('learn-and-grow-document/{document}', [LearnAndGrowDocumentController::class, 'update'])->name('learn-and-grow-document.update');

        Route::delete('learn-and-grow-video/{video}', [LearnAndGrowVideoController::class, 'destroy'])->name('learn-and-grow-video.destroy');
        Route::delete('learn-and-grow-document/{document}', [LearnAndGrowDocumentController::class, 'destroy'])->name('learn-and-grow-document.destroy');

        Route::get('/kumpulan-kuis', [QuizController::class, 'index'])->name('quizzes.index');
        Route::post('/kumpulan-kuis', [QuizController::class, 'store'])->name('quizzes.store');
        Route::put('/kumpulan-kuis/{quiz}', [QuizController::class, 'update'])->name('quizzes.update');
        Route::delete('/kumpulan-kuis/{quiz}', [QuizController::class, 'delete'])->name('quizzes.delete');

        Route::get('kumpulan-kuis/pertanyaan-kuis/{quiz}', [QuizController::class, 'quizDetails'])->name('quizzes.details');
        Route::post('/penginputan-pertanyaan', [QuizController::class, 'submitQuestion'])->name('quizzes.questions.store');
        Route::put('/update-pertanyaan/{quiz}', [QuizController::class, 'updateQuestion'])->name('quizzes.questions.update');
        Route::delete('/delete-pertanyaan/{quiz}', [QuizController::class, 'deleteQuestion'])->name('quizzes.questions.destroy');
        Route::get('/kumpulan-kuis/ujian/{id}/preview', [QuizController::class, 'quizExamPreview'])->name('quizzes.preview');
    });

Route::get('/excel', [ExcelController::class, 'index'])->name('excel.index');
Route::post('/excel', [ExcelController::class, 'store'])->name('excel.read');
});

require __DIR__ . '/auth.php';