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
}
