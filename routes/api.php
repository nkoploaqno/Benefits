<?php

use App\Http\Controllers\ResignationAppController;
use App\Http\Controllers\ResignationAccController;
use App\Http\Controllers\ResignationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Route::get('/user', function (Request $request) {
//     return $request->user();
// })->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    /** ------------------------- My Resignation Letter */
    Route::get('/resignation', [ResignationController::class, 'getEmpResDTJson']);
    Route::post('/resignation/insert-resignation', [ResignationController::class, 'insertResignation'])->name('insert-resignation');
    Route::post('/resignation/update-resignation', [ResignationController::class, 'updateResignation'])->name('update-resignation');
    Route::post('/resignation/withdraw-resignation', [ResignationController::class, 'withdrawResignation'])->name('withdraw-resignation');
    Route::get('/resignation/get-effectivity-date/{EffectiveDate}', [ResignationController::class, 'getEffectivityDate'])->name('get-effectivity-date');


    /** ------------------------- Resignation Acknowledge */
    Route::get('/resignation-approval', [ResignationAppController::class, 'getEmpResDTJson']);
    Route::get('/resignation-approval/view-history/{EmpRes_ID}', [ResignationAppController::class, 'viewHistory'])->name('view-history');
    Route::post('/resignation-approval/approve-resignation', [ResignationAppController::class, 'updateResignationApprove'])->name('approve-resignation');
    Route::post('/resignation-approval/decline-resignation', [ResignationAppController::class, 'updateResignationDecline'])->name('decline-resignation');

    /** ------------------------- Resignation Acceptance */
    Route::get('/resignation-acceptance', [ResignationAccController::class, 'getEmpResDTJson']);
    Route::get('/resignation-acceptance/view-history/{EmpRes_ID}', [ResignationAccController::class, 'viewHistory'])->name('view-history');
    Route::post('/resignation-acceptance/accept-resignation', [ResignationAccController::class, 'updateResignationAccept'])->name('acceptance-resignation');
    Route::post('/resignation-acceptance/reject-resignation', [ResignationAccController::class, 'updateResignationReject'])->name('reject-resignation');
    Route::get('/resignation-acceptance/get-category-list', [ResignationAccController::class, 'getCategoryList'])->name('get-category-list');

    
});
