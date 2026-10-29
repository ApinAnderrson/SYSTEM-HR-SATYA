<?php

namespace App\Http\Controllers;

use App\Models\LearnAndGrowDocument;
use App\Models\LearnAndGrowVideo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LearnAndGrowController extends Controller
{
    public function dashboard(){
        $document = LearnAndGrowDocument::latest()->limit(6)->get();
        $video = LearnAndGrowVideo::latest()->limit(4)->get();
        // dd($document, $video);
        return Inertia::render('LearnAndGrow/LearnAndGrowDashboard/Dashboard', [
            'document' => $document,
            'video' => $video,
        ]);
    }
}
