<?php

namespace App\Http\Controllers;

use App\Models\EmployeeApprovalHierarchy;
use App\Models\EmployeeHierarchy;
use App\Models\ExamHistory;
use App\Models\Quiz;
use App\Models\QuizApproval;
use App\Models\QuizEntry;
use App\Models\QuizQuestion;
use App\Models\QuizQuestionOption;
use App\Models\QuizRequest;
use App\Models\User;
use App\Services\NotificationService;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class QuizController extends Controller
{
    public function index()
    {
        $quizzes = Quiz::withCount('questions')->get();
        // dd($approvedQuizRequest);
        return Inertia::render('LearnAndGrow/Quiz/Quiz', [
            'quizzes' => $quizzes,
        ]);
    }

    public function store(Request $request){
        $request->validate([
            'title' => 'required|string',
            'description' => 'required|string',
            'quiz_type' => 'required|string',
            'quiz_time' => 'required',
            'passing_score' => 'required',
            'unique_position' => 'required',
        ]);
        // dd($request);

        Quiz::create([
            'title' => $request['title'],
            'description' => $request['description'],
            'quiz_type' => $request['quiz_type'],
            'quiz_time' => $request['quiz_time'],
            'passing_score' => $request['passing_score'],
            'unique_position' => $request['unique_position'],
        ]);
        return back()->with('message', 'Berhasil menambahkan quiz.');
    }

    public function update(Request $request, $id){
        $request->validate([
            'title' => 'required|string',
            'description' => 'required|string',
            'quiz_type' => 'required|string',
            'quiz_time' => 'required',
            'passing_score' => 'required',
            'unique_position' => 'required',
        ]);

        $quizUpdate = Quiz::where('id', $id)->firstOrFail();

        // dd($quizUpdate, $request);

        $quizUpdate->update([
            'title' => $request['title'],
            'description' => $request['description'],
            'quiz_type' => $request['quiz_type'],
            'quiz_time' => $request['quiz_time'],
            'passing_score' => $request['passing_score'],
            'unique_position' => $request['unique_position'],
        ]);
        // dd($request);
        return back()->with('message', 'Berhasil diperbarui quiz.');
    }

    public function delete(Request $request, $id)
    {
        // dd($request);
        $quizDelete = Quiz::where('id', $id)->firstOrFail();

        $quizDelete->delete();

        // Perbarui teks flash message agar sesuai
        return back()->with('message', 'Berhasil menghapus quiz.');
    }   

    public function quizDetails(Request $request, $quiz){
        $quizData = Quiz::where('id', $quiz)->first();
        $quizQuestion = QuizQuestion::where('quiz_id', $quiz)->get();
        $questionId = $quizQuestion->pluck('id');
        $questionOption = QuizQuestionOption::whereIn('quiz_question_id', $questionId)->get();
        $quizzesHistory = ExamHistory::with('Quiz')->with('User')->where('quiz_id', $quiz)->get();
        $quizzesEntry = QuizEntry::with('Quiz')->get();

        // dd($quizData, $quizQuestion, $questionOption);
        return Inertia::render('LearnAndGrow/Quiz/QuizDetails', [
            'quiz' => $quizData,
            'quizQuestion' => $quizQuestion,
            'questionOption' => $questionOption,
            'quizzesHistory' => $quizzesHistory,
            'quizzesEntry' => $quizzesEntry
        ]);
    }

    public function submitQuestion(Request $request){
        $request->validate([
            'quiz_id' => 'required',
            'quiz_question' => 'required',
            'point' => 'required',
            'options' => 'required',
        ]);
        // dd($request);
        $quizQuestion = QuizQuestion::create([
            'quiz_id' => $request['quiz_id'],
            'quiz_question' => $request['quiz_question'],
            'point' => $request['point'],
        ]);

        foreach ($request['options'] as $key => $value) {
            QuizQuestionOption::create([
                'quiz_question_id' => $quizQuestion->id,
                'option' => $value['option_text'],
                'is_true' => $value['is_correct'],
            ]);
        }
        
    }

    public function updateQuestion(Request $request, $id)
    {
        $validated = $request->validate([
            'quiz_id' => 'required|exists:quizzes,id',
            'quiz_question' => 'required|string',
            'point' => 'required|integer|min:1',
            'options' => 'required|array|min:2',
            'options.*.option_text' => 'required|string',
            'options.*.is_correct' => 'required|boolean',
        ]);

        // Pastikan pertanyaan memang milik kuis tersebut
        $quizQuestion = QuizQuestion::where('id', $id)
            ->where('quiz_id', $validated['quiz_id'])
            ->firstOrFail();

        // Pastikan hanya ada satu jawaban benar
        $correctCount = collect($validated['options'])
            ->where('is_correct', true)
            ->count();

        if ($correctCount !== 1) {
            return back()->withErrors([
                'options' => 'Harus ada tepat satu jawaban yang benar.',
            ]);
        }

        DB::transaction(function () use ($quizQuestion, $validated) {

            // Update pertanyaan
            $quizQuestion->update([
                'quiz_question' => $validated['quiz_question'],
                'point' => $validated['point'],
            ]);

            // Hapus opsi lama
            QuizQuestionOption::where(
                'quiz_question_id',
                $quizQuestion->id
            )->delete();

            // Simpan opsi terbaru
            foreach ($validated['options'] as $option) {
                QuizQuestionOption::create([
                    'quiz_question_id' => $quizQuestion->id,
                    'option' => $option['option_text'],
                    'is_true' => $option['is_correct'] ? 1 : 0,
                ]);
            }
        });

        return back()->with(
            'message',
            'Berhasil memperbarui pertanyaan kuis.'
        );
    }

    public function deleteQuestion(Request $request, $id){
        // dd($request, $id);
        $questionDelete = QuizQuestion::where('id', $id)->firstOrFail();

        $questionDelete->delete();

        // Perbarui teks flash message agar sesuai
        return back()->with('message', 'Berhasil menghapus pertanyaan.');
    }

    public function quizTest(){
        $user = Auth::user();
        $approvedQuizRequest = QuizRequest::where('user_id', $user->id)
                                ->where('status', 'approved')
                                ->with('QuizDetails')
                                ->with('RequestorUser:id,position_name')
                                ->get();

        // dd($user, $approvedQuizRequest);
        $quizzes = Quiz::has('questions')->withCount('questions')->whereIn('unique_position', ['All', $user->position_name])->get();
        return Inertia::render('LearnAndGrow/Quiz/QuizTest', [
            'quizzes' => $quizzes,
            'approvedQuizRequest' => $approvedQuizRequest
        ]);
    }

    public function quizExam(Request $request, $id){
        $quizRequest = QuizRequest::where('id', $request->quiz_detail_id)->first();
        // dd($quizRequest, $id);
        $quizData = Quiz::where('id', $id)->first();
        $quizQuestion = QuizQuestion::where('quiz_id', $id)->get();
        $questionId = $quizQuestion->pluck('id');
        $questionOption = QuizQuestionOption::whereIn('quiz_question_id', $questionId)->get();
        // dd($quizData, $quizQuestion, $questionOption);
        return Inertia::render('LearnAndGrow/Quiz/QuizExam', [
            'quiz' => $quizData,
            'quizQuestion' => $quizQuestion,
            'questionOption' => $questionOption,
            'quizRequest' => $quizRequest,
        ]);
    }

    public function quizExamSubmit(Request $request, $id){
        $request->validate([
            'selectedAnswers' => 'required',
            'quizRequestId' => 'required',
        ]);

        $user = Auth::user();

        // dd($request);
        $date = Carbon::now()->toDateString();
        $next3Days = Carbon::now()->addDays(3)->toDateString();

        $quiz = Quiz::where('id', $id)->first();
        $quizQuestion = QuizQuestion::where('quiz_id', $quiz->id)->get();
        // $quizOption = QuizQuestionOption::whereIn();

        $selectedAnswers = $request->input('selectedAnswers');

        $totalScore = 0;



        foreach ($quizQuestion as $key => $value) {
            if(isset($selectedAnswers[$value->id])){
                $userSelectedOptionId = $selectedAnswers[$value->id];
                
                $selectedOption = QuizQuestionOption::where('id', $userSelectedOptionId)->first();
                // dd($selectedOption);
                if($selectedOption && $selectedOption->is_true == 1){
                    $totalScore += $value->point;
                }
            }
        }

        $isPassed = $totalScore >= $quiz->passing_score;

        $quizRequestDetails = QuizRequest::where('id', $request->quizRequestId)->first();
        // dd($quizRequestDetails);

        $quizRequestDetails->update([
            'status' => 'completed',
            'submitted_at' => $date,
            'next_exam_date' => $next3Days,
        ]);

        ExamHistory::create([
            'user_id' => $quizRequestDetails->username,
            'quiz_id' => $id,
            'score' => $totalScore,
            'is_passed' => $isPassed,
            'answer' => json_encode($selectedAnswers),
        ]);

        // $selectedAnswers = $request->input('selectedAnswers');

        return redirect()->route('quizzes.score', [
            'id' => $id,
            'username' => $request->username,
            'score' => $totalScore,
            'is_passed' => $isPassed,
        ])->with('success', 'Kuis berhasil disubmit.');
    }

    public function quizEntry(Request $request, $id){

        // $user = auth()->user();

        QuizEntry::create([
            'user_entry' => $request->username,
            'quiz_id' => $id,
        ]);

        return back();
    }
    
    public function quizExamPreview(Request $request, $id){

    // dd($request->userAttempt, $id);
        $quizData = Quiz::where('id', $id)->first();
        $quizQuestion = QuizQuestion::where('quiz_id', $id)->get();
        $questionId = $quizQuestion->pluck('id');
        $questionOption = QuizQuestionOption::whereIn('quiz_question_id', $questionId)->get();
        $quizzesHistory = ExamHistory::with('Quiz')->with('User')->where('user_id', $request->userAttempt)->where('quiz_id', $id)->first();
        $quizzesEntry = QuizEntry::with('Quiz')->get();

        // dd($quizData, $quizQuestion, $questionOption, $quizzesHistory);
        return Inertia::render('LearnAndGrow/Quiz/QuizPreview', [
            'quiz' => $quizData,
            'quizQuestion' => $quizQuestion,
            'questionOption' => $questionOption,
            'quizzesHistory' => $quizzesHistory,
            'quizzesEntry' => $quizzesEntry
        ]);
    }

    public function quizExamScore(Request $request, $id){
        $quiz = Quiz::findOrFail($id);
        $username = $request->query('username', 'Peserta');
        $score = $request->query('score', '0');
        // $is_passed = $request->query('is_passed', 'false');
        // dd($request->query(), $quiz);

        // Fetch user's score from database or session
        // $result = ExamHistory::where('user_id', auth()->id())
        //     ->where('quiz_id', $id)
        //     ->latest()
        //     ->first();

        return Inertia::render('LearnAndGrow/Quiz/QuizScore', [
            'quiz' => $quiz,
            'username' => $username,
            'score' => $score,
            // 'totalQuestions' => $total_questions,
            // 'correctAnswers' => $result->correct_answers,
        ]);
    }

    public function quizRequest(Request $request, NotificationService $notificationService)
    {
        $request->validate([
            'username' => 'required',
            'quizId' => 'required',
        ]);

        $user = Auth::user();

        try {
            // 1. Run database operations inside the transaction
            $notificationData = DB::transaction(function () use ($request, $user) {
                $alreadyRequest = QuizRequest::where('username', $request->username)
                    ->where('quiz_id', $request->quizId)
                    ->orderByDesc('created_at')
                    ->first();

                // dd($alreadyRequest);

                $quiz = Quiz::where('id', $request->quizId)->first();

                $employeeHierarchy = EmployeeApprovalHierarchy::where('requester_position_name', $user->position_name)->first();

                $allIds = [
                    $employeeHierarchy->kabag_user_id ?? null,
                    $employeeHierarchy->manager_user_id ?? null,
                    $employeeHierarchy->director_1_user_id ?? null,
                    $employeeHierarchy->director_2_user_id ?? null,
                ];

                // Fixed: changed take(1) to take(2) so we have enough IDs for our loop
                $approvers = collect($allIds)->filter()->take(2)->values();

                if ($approvers->count() < 2) {
                    throw new \Exception('Approval hierarchy is not fully configured for this position.');
                }

                $userApprover = User::where('id', $approvers[0])->where('is_active', 1)->first();

                if ($alreadyRequest) {
                    if ($alreadyRequest['status'] === 'pending') {
                        throw ValidationException::withMessages([
                            'quiz' => 'Sudah melakukan Pengajuan'
                        ]);
                    }

                    if ($alreadyRequest['status'] === 'approved') {

                        if ($alreadyRequest['next_exam_date'] === null) {
                            throw ValidationException::withMessages([
                                'quiz' => 'Kerjakan quiz terlebih dahulu'
                            ]);
                        }
                    }
                    if($alreadyRequest['status'] === 'completed        '){
                        $nextExam = Carbon::parse($alreadyRequest['next_exam_date']);
                        $today = Carbon::parse(now());

                        
                        if ($nextExam >= $today) {
                            throw ValidationException::withMessages([
                                'quiz' => 'Tunggu hingga ' . $nextExam->format('d M Y')
                            ]);
                        }
                    }
                }

                // Create Quiz Request (reused for new, accept after date, and reject cases)
                $quizRequest = QuizRequest::create([
                    'username' => $request->username,
                    'user_id' => $user->id,
                    'quiz_id' => $request->quizId,
                    'status' => 'pending',
                ]);

                $quizRequestId = $quizRequest->id;

                // Create Approval stages
                for ($i = 0; $i < 2; $i++) {
                    QuizApproval::create([
                        'quiz_request_id' => $quizRequestId, // Ensure this matches your column name
                        'approver_id' => $approvers[$i],
                        'stage' => $i === 0 ? 'approval1' : 'approval2',
                        'status' => $i === 0 ? 'pending' : 'waiting'
                    ]);
                }

                // Return data needed for notification after commit
                return [
                    'username' => $request->username,
                    'quizTitle' => $quiz->title,
                    'userApprover' => $userApprover,
                ];
            });

            // 2. Send notification safely AFTER the database transaction commits successfully
            if (!empty($notificationData['userApprover'])) {
                $notificationService->sendQuizRequestNotification(
                    $notificationData['username'],
                    $notificationData['quizTitle'],
                    $notificationData['userApprover']
                );
            }

            return back()->with('message', 'Pengajuan quiz berhasil dikirim.');

        } catch (ValidationException $e) {
            throw $e; // biarkan Laravel/Inertia yang handle, errors masuk ke form.errors
        } catch (\Throwable $e) {
            report($e); // tercatat di storage/logs/laravel.log
            return back()->with('error', 'Gagal mengirim pengajuan quiz. Silakan coba lagi.');
        }
    }


    public function approveQuizRequest(Request $request, $id, NotificationService $notificationService)
    {
        $user = Auth::user();

        try {
            // Semua perubahan database di dalam transaction.
            // Closure mengembalikan fungsi notifikasi, dijalankan setelah commit.
            $sendNotification = DB::transaction(function () use ($id, $user) {
                $quizApproval = QuizApproval::where('id', $id)
                    ->where('approver_id', $user->id)
                    ->where('status', 'pending')
                    ->lockForUpdate()
                    ->firstOrFail();

                $quizRequest = QuizRequest::with('QuizDetails')
                    ->findOrFail($quizApproval->quiz_request_id);

                $notify = fn() => null;

                if ($quizApproval->stage === 'approval1') {
                    $nextApprover = QuizApproval::where('quiz_request_id', $quizRequest->id)
                        ->where('stage', 'approval2')
                        ->firstOrFail();

                    $nextApproverUser = User::findOrFail($nextApprover->approver_id);

                    $nextApprover->update(['status' => 'pending']);

                    $notify = fn(NotificationService $service) => $service->sendQuizRequestNotification(
                        $quizRequest->username,
                        $quizRequest->QuizDetails->title,
                        $nextApproverUser
                    );
                } elseif ($quizApproval->stage === 'approval2') {
                    $firstApproval = QuizApproval::where('quiz_request_id', $quizRequest->id)
                        ->where('stage', 'approval1')
                        ->firstOrFail();

                    $quizRequest->update(['status' => 'approved']);

                    $notify = fn(NotificationService $service) => $service->sendQuizApprovalNotification(
                        $user,
                        $quizRequest->username,
                        $firstApproval->approver_id
                    );
                }

                $quizApproval->update(['status' => 'approved']);

                return $notify;
            });

            // Notifikasi dikirim setelah commit. Kalau gagal, approval tetap tersimpan.
            try {
                $sendNotification($notificationService);
            } catch (\Throwable $e) {
                report($e);
            }

            return back()->with('success', 'Pengajuan quiz berhasil disetujui.');
        } catch (ModelNotFoundException $e) {
            return back()->with('error', 'Data approval tidak ditemukan atau sudah diproses.');
        } catch (\Throwable $e) {
            report($e);
            return back()->with('error', 'Gagal menyetujui pengajuan quiz.');
        }
    }
}
