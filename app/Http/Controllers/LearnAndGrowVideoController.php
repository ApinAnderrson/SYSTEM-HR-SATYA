<?php

namespace App\Http\Controllers;

use App\Models\LearnAndGrowVideo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LearnAndGrowVideoController extends Controller
{
    public function index(){
        $video = LearnAndGrowVideo::latest()->paginate(9);

        return Inertia::render('LearnAndGrow/LearnAndGrowVideo/VideoDashboard', [
            'videos' => $video,
        ]);
    }

    public function videoInput(){
        return Inertia::render('LearnAndGrow/LearnAndGrowVideo/InputVideo');
    }

    public function createVideoInput(Request $request){
        $request->validate([
            'title' => 'required|string',
            'description' => 'required|string',
            'video_url' => 'required|string',
            'category' => 'required|string',
        ]);
        // dd($request);
        LearnAndGrowVideo::create([
            'title' => $request->title,
            'description' => $request->description,
            'video_url' => $request->video_url,
            'category' => $request->category,
        ]);

        return back()->with('message', 'Berhasil menginput video.');
    }

    public function update(Request $request, $video)
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:255'],
            'video_url'   => ['required', 'url', 'max:255'],
            'category'    => ['required', 'string', 'max:255'],
        ]);

        // dd($validated);

        $videoDetails = LearnAndGrowVideo::findOrFail($video);

        $videoDetails->update($validated);

        return back()->with('success', 'Video berhasil diperbarui.');
    }

    public function destroy(LearnAndGrowVideo $video)
    {
        $video->delete();

        return back()->with('success', 'Video berhasil dihapus.');
    }
}
