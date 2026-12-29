<?php

return [
  'paths' => [
    'api/*',
    'v1/*',
    'v1/jwt/*',
    'sanctum/csrf-cookie',
  ],

  'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  'allowed_headers' => [
    'Content-Type',
    'X-Requested-With',
    'Authorization',
    'Accept',
    'Origin',
  ],

  'allowed_origins' => [
    // Expo web (sviluppo)
    'http://localhost:8083',

    // Next.js (sviluppo)
    'http://localhost:3000',
    'http://localhost:3001',

    ...array_filter(array_map('trim', explode(',', (string) env('CORS_DEV_ORIGINS', '')))),

    '#^https://synapsy-frontend-.*\.vercel\.app$#',

    env('FRONTEND_URL', 'https://synapsy-dev.vercel.app/'),
  ],

  // Preview di Vercel
  'allowed_origins_patterns' => [
    '#^https://synapsy-frontend-.*\.vercel\.app$#',
  ],

  'exposed_headers' => ['Authorization'],

  'max_age' => 600,

  // Autenticazione con token Bearer: nessun cookie cross-site
  'supports_credentials' => false,
];
