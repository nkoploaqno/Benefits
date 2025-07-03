<?php

namespace App\Http\Controllers;

use App\Helpers\MyHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;
use Inertia\Inertia;

class PageController extends Controller
{
    public function index()
    {
        return Inertia::render('home');
    }
    // public function home()
    // {
    //     return Inertia::render('home');
    // }
    public function resignationHome()
    {
        return Inertia::render('resignation/home');
    }

    /** ------------------- Approval Page --------------- */
    public function approval()
    {
        return Inertia::render('resignation-app/myapproval');
    }

    public function history($EmpRes_ID)
    {
        return Inertia::render('resignation-app/other/history', [
            'EmpRes_ID' => $EmpRes_ID,
        ]);
    }

    /** ------------------ Acceptance Page --------------- */
    public function acceptance()
    {
        return Inertia::render('resignation-acc/myacceptance');
    }
    public function historyAcc($EmpRes_ID)
    {
        return Inertia::render('resignation-acc/other/history', [
            'EmpRes_ID' => $EmpRes_ID,
        ]);
    }
    /** ------------------ Report Page --------------- */

    public function report()
    {
        return Inertia::render('report/report');
    }
}
