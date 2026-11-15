import { Component, EventEmitter, Output, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-topbar',
    imports: [MatIconModule],
    templateUrl: './topbar.html',
    styleUrl: './topbar.scss',
})
export class Topbar {
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    @Output() menuToggle = new EventEmitter<void>();

    currentUser = this.authService.getCurrentUser();
    pageTitle = 'Dashboard';
    profileMenuOpen = false;

    constructor() {
        this.updatePageTitle();
        this.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => {
            this.updatePageTitle();
            this.profileMenuOpen = false;
        });
    }

    get userInitials(): string {
        if (!this.currentUser?.name) {
            return 'U';
        }

        return this.currentUser.name
        .split(' ')
        .map((part) => part.charAt(0))
        .join('')
        .substring(0, 2)
        .toUpperCase();
    }

    private updatePageTitle(): void {
        const routeTitles: Record<string, string> = {
            dashboard: 'Dashboard',
            products: 'Products',
            inventory: 'Inventory',
            orders: 'Orders',
            suppliers: 'Suppliers',
            reports: 'Reports',
            settings: 'Settings',
        };

        const currentRoute = this.router.url.split('?')[0].split('/')[1];
        this.pageTitle = routeTitles[currentRoute] ?? 'SmartStock';
    }

    onMenuToggle(): void {
        this.menuToggle.emit();
    }

    toggleProfileMenu(): void {
        this.profileMenuOpen = !this.profileMenuOpen;
    }

    logout(): void {
        this.profileMenuOpen = false;
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
