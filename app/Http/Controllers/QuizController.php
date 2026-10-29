<?php

namespace App\Http\Controllers;

use App\Models\ExamHistory;
use App\Models\Quiz;
use App\Models\QuizEntry;
use App\Models\QuizQuestion;
use App\Models\QuizQuestionOption;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class QuizController extends Controller
{
    public function index()
    {
        $quizzes = Quiz::withCount('questions')->get();
        // dd($quizzes);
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

        Quiz::create([
            'title' => $request['title'],
            'description' => $request['description'],
            'quiz_type' => $request['quiz_type'],
            'quiz_time' => $request['quiz_time'],
            'passing_score' => $request['passing_score'],
            'unique_position' => $request['unique_position'],
        ]);
        // dd($request);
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
        // dd($user);
        $quizzes = Quiz::has('questions')->withCount('questions')->whereIn('unique_position', ['All', $user->position_name])->get();
        return Inertia::render('LearnAndGrow/Quiz/QuizTest', [
            'quizzes' => $quizzes
        ]);
    }
    public function quizExam(Request $request, $id){
        $quizData = Quiz::where('id', $id)->first();
        $quizQuestion = QuizQuestion::where('quiz_id', $id)->get();
        $questionId = $quizQuestion->pluck('id');
        $questionOption = QuizQuestionOption::whereIn('quiz_question_id', $questionId)->get();
        // dd($quizData, $quizQuestion, $questionOption);
        return Inertia::render('LearnAndGrow/Quiz/QuizExam', [
            'quiz' => $quizData,
            'quizQuestion' => $quizQuestion,
            'questionOption' => $questionOption,
        ]);
    }

    public function quizExamSubmit(Request $request, $id){
        
        $request->validate([
            'selectedAnswers' => 'required',
            'username' => 'required',
        ]);

        $user = Auth::user();

        // dd($user);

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

        $isPassed = $totalScore >= $quiz->passing_score;;

        ExamHistory::create([
            'user_id' => $request->username,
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
}
