<?php

namespace App\Http\Controllers;

use App\Models\LearnAndGrowDocument;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LearnAndGrowDocumentController extends Controller
{
    public function index()
    {
        $doc = LearnAndGrowDocument::latest()->paginate(9);

        return Inertia::render('LearnAndGrow/LearnAndGrowDocument/DocDashboard', [
            'documents' => $doc,
        ]);
    }

    public function documentInput()
    {
        return Inertia::render('LearnAndGrow/LearnAndGrowDocument/InputDocument');
    }

    public function createDocumentInput(Request $request)
    {
        $request->validate([
            'title' => 'required|string',
            'description' => 'required|string',
            'document_url' => 'required|string',
            'category' => 'required|string',
        ]);
        // dd($request);
        LearnAndGrowDocument::create([
            'title' => $request->title,
            'description' => $request->description,
            'document_url' => $request->document_url,
            'category' => $request->category,
        ]);

        return back()->with('message', 'Berhasil menginput video.');
    }
}
