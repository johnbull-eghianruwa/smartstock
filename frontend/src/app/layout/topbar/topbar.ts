
import {
    Component,
    EventEmitter,
    Output,
    inject,
    ChangeDetectorRef
} from '@angular/core';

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
    private readonly cdr = inject(ChangeDetectorRef);

    @Output() menuToggle = new EventEmitter<void>();

    currentUser = this.authService.getCurrentUser();
    pageTitle = 'Dashboard';
    profileMenuOpen = false;

    constructor() {
        // Set the title for the current page on application load.
        this.updatePageTitle(this.router.url);

        // Listen for completed route navigation.
        this.router.events
            .pipe(
                filter(
                    (event): event is NavigationEnd =>
                        event instanceof NavigationEnd
                )
            )
            .subscribe((event) => {
                this.updatePageTitle(event.urlAfterRedirects);

                this.profileMenuOpen = false;

                // Refresh the topbar view.
                this.cdr.detectChanges();
            });
    }

    private updatePageTitle(url: string): void {
        const routeTitles: Record<string, string> = {
            dashboard: 'Dashboard',
            products: 'Products',
            inventory: 'Inventory',
            orders: 'Orders',
            suppliers: 'Suppliers',
            reports: 'Reports',
            settings: 'Settings',
        };

        const currentRoute = url
            .split('?')[0]
            .split('#')[0]
            .split('/')
            .filter(Boolean)[0] ?? '';

        this.pageTitle = routeTitles[currentRoute] ?? 'SmartStock';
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
