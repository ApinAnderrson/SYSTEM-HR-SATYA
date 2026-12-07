<?php

namespace App\Http\Controllers;

use App\Imports\AttendanceImport;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class ExcelController extends Controller
{
    // Shows the upload page
    public function index()
    {
        return Inertia::render('Excel/ExcelUpload', [
            'result' => null,
        ]);
    }

    // Reads the Excel file and saves every row into the attendances table
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:10240',
        ]);

        $import = new AttendanceImport;

        try {
            Excel::import($import, $request->file('file'));
        } catch (\Throwable $e) {
            report($e);

            return back()->withErrors(['file' => 'Could not read this file: '.$e->getMessage()]);
        }

        return Inertia::render('Excel/ExcelUpload', [
            'result' => [
                'saved' => $import->saved,
                'skipped' => $import->skipped,
            ],
        ]);
    }
}