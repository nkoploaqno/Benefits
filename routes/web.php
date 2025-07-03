<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\PageController;
use App\Http\Controllers\ResignationController;
use App\Http\Controllers\ResignationReportController;



Route::middleware('auth:sanctum')->group(function () {
    Route::controller(PageController::class)->group(function () {
        Route::get('/', 'index')->name('home');
        // Route::get('/', 'home')->name('home');
        Route::get('/resignation/home', 'resignationHome')->name('myresignation');

        /** ------------------- My Resignation Approval ------------------------------------------- */
        Route::get('/resignation-app/myapproval', 'approval')->name('myapproval');
        Route::get('/resignation-app/viewHistory/{EmpRes_ID}', 'history')->name('viewHistory');

        /** ------------------- My Resignation Acceptance ----------------------------------------- */
        Route::get('/resignation-acc/myacceptance', 'acceptance')->name('myacceptance');
        Route::get('/resignation-acc/viewHistoryAcc/{EmpRes_ID}', 'historyAcc')->name('viewHistoryAcc');

        /** ------------------- Reports ----------------------------------------- */
        Route::get('/resignation-report/report', 'report')->name('report');
    });

    /** ------------view Resignation Letter ---------------- */
    Route::get('resignation/{EmpRes_ID}/{ResignationFileName}', [ResignationController::class, 'viewResignationLetter'])
        ->name('resignation.viewResignationLetter');

        
    /** ------------view Resignation Letter | File Size ---------------- */
    Route::get('resignation/{EmpRes_ID}/{ResignationFileName}/size', [ResignationController::class, 'getResignationFileSize'])
    ->name('resignation.getResignationFileSize');


    /** ------------------------- Resignation Report */
     Route::get('resignation-report/within-allowable-date', [ResignationReportController::class, 'exportWithinAllowableDate'])
            ->name('within-allowable-date.download');


    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
