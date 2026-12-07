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

        return back()->with('message', 'Berhasil menginput dokumen.');
    }

    public function update(Request $request, $document)
    {
        // dd($document);
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:255'],
            'document_url'   => ['required', 'url', 'max:255'],
            'category'    => ['required', 'string', 'max:255'],
        ]);

        $documentDetails = LearnAndGrowDocument::findOrFail($document);

        $documentDetails->update($validated);

        return back()->with('success', 'Dokumen berhasil diperbarui.');
    }

    public function destroy(LearnAndGrowDocument $document)
    {
        $document->delete();

        return back()->with('success', 'Dokumen berhasil dihapus.');
    }
}
