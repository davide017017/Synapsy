<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;
use Modules\FinancialOverview\Services\FinancialOverviewService;
use Modules\User\Models\User;

class Kernel extends ConsoleKernel {
  protected function schedule(Schedule $schedule): void {
    // Le ricorrenze non sono schedulate qui: le genera il webhook cron e il catch-up al login.

    $schedule->call(function () {
      $this->forEachUser(
        fn(User $user) => app(FinancialOverviewService::class)->snapshotDaily($user, now())
      );
    })->dailyAt('23:59');

    $schedule->call(function () {
      $this->forEachUser(
        fn(User $user) => app(FinancialOverviewService::class)->snapshotMonthly($user, now())
      );
    })->monthlyOn(1, '00:01');

    $schedule->call(function () {
      $this->forEachUser(
        fn(User $user) => app(FinancialOverviewService::class)->snapshotYearly($user, now())
      );
    })->yearlyOn(12, 31, '23:59');

    $schedule->call(function () {
      $this->forEachUser(
        fn(User $user) => app(FinancialOverviewService::class)->snapshotCurrent($user)
      );
    })->dailyAt('00:15');
  }

  protected function commands(): void {
    $this->load(__DIR__ . '/Commands');
  }

  protected function forEachUser(callable $callback): void {
    User::all()->each($callback);
  }
}
