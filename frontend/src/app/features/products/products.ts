import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from './models/product.model';
import { ProductService } from './services/product.service';

@Component({
    selector: 'app-products',
    imports: [CommonModule],
    templateUrl: './products.html',
    styleUrl: './products.scss'
})
export class Products implements OnInit {
    private readonly productService = inject(ProductService);
    products: Product[] = [];
    isLoading = false;
    errorMessage = '';

    ngOnInit(): void {
        this.loadProducts();
    }

    loadProducts(): void {
        this.isLoading = true;
        this.errorMessage = '';

        this.productService.getProducts().subscribe({
            next: (response) => {
                this.products = response.data;
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading products:', error);

                this.errorMessage =
                    error.error?.message || 'Unable to load products. Please try again.';

                this.isLoading = false;
            }
        });
    }
}
