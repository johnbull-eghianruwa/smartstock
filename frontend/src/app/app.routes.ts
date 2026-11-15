import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { authGuard } from './core/guards/auth-guard';
import { AppShellComponent } from './layout/app-shell/app-shell';
export const routes: Routes = [
    {
        path: 'login',
        component: Login
    },
    {
        path: '',
        component: AppShellComponent,
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/dashboard/dashboard').then(
                        (m) => m.Dashboard
                    )
            },
            {
                path: 'products',
                loadComponent: () =>
                    import('./features/products/products').then(
                        (m) => m.Products
                    )
            },
            {
                path: '',
                pathMatch: 'full',
                redirectTo: 'dashboard'
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'dashboard'
    }
];
