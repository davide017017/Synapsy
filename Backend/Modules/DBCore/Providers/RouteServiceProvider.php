<?php

namespace Modules\DBCore\Providers;

use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Route;

class RouteServiceProvider extends ServiceProvider
{
    protected string $apiPrefix = 'api';

    public function boot(): void
    {
        $this->routes(function () {
            $this->mapWebRoutes();
            $this->mapApiRoutes();
        });
    }

    protected function mapWebRoutes(): void
    {
        $webRoutesPath = module_path('DBCore', 'Routes/web.php');

        if (file_exists($webRoutesPath)) {
            Route::middleware('web')
                ->namespace($this->namespace)
                ->group($webRoutesPath);
        }
    }

    protected function mapApiRoutes(): void
    {
        $apiRoutesPath = module_path('DBCore', 'Routes/api.php');

        if (file_exists($apiRoutesPath)) {
            Route::prefix($this->apiPrefix)
                ->middleware('api')
                ->namespace($this->namespace)
                ->group($apiRoutesPath);
        }
    }
}
