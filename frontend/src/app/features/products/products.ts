
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Product } from './models/product.model';
import { ProductService } from './services/product.service';
import { AddProduct } from './components/add-product/add-product';

@Component({
    selector: 'app-products',
    imports: [
        CommonModule,
        FormsModule,
        AddProduct
    ],
    templateUrl: './products.html',
    styleUrls: [
        './products.scss',
        './products-modal.scss'
    ]
})
export class Products implements OnInit {
    private readonly productService = inject(ProductService);
    private readonly cdr = inject(ChangeDetectorRef);

    products: Product[] = [];
    filteredProducts: Product[] = [];
    categories: string[] = [];

    searchTerm = '';
    categoryFilter = 'all';
    statusFilter = 'all';

    currentPage = 1;
    pageSize = 10;
    pageSizeOptions = [10, 20, 50];

    isLoading = false;
    isDeactivating = false;
    errorMessage = '';
    deactivateErrorMessage = '';

    showAddProduct = false;
    showEditProduct = false;
    showViewProduct = false;
    showDeactivateConfirm = false;

    openProductMenuId: string | null = null;
    selectedProduct: Product | null = null;
    productToDeactivate: Product | null = null;

    ngOnInit(): void {
        this.loadProducts();
    }

    get totalPages(): number {
        return Math.max(
            1,
            Math.ceil(this.filteredProducts.length / this.pageSize)
        );
    }

    get paginatedProducts(): Product[] {
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;

        return this.filteredProducts.slice(startIndex, endIndex);
    }

    get startItem(): number {
        if (this.filteredProducts.length === 0) {
            return 0;
        }

        return (this.currentPage - 1) * this.pageSize + 1;
    }

    get endItem(): number {
        return Math.min(
            this.currentPage * this.pageSize,
            this.filteredProducts.length
        );
    }

    loadProducts(): void {
        this.isLoading = true;
        this.errorMessage = '';

        this.productService.getProducts().subscribe({
            next: (response) => {
                this.products = response.data;

                this.categories = [
                    ...new Set(
                        this.products.map((product) => product.category)
                    )
                ].sort((a, b) => a.localeCompare(b));

                this.filterProducts();

                this.isLoading = false;
                this.cdr.detectChanges();

                console.log('Products loaded:', this.products);
            },
            error: (error) => {
                console.error('Error loading products:', error);

                this.errorMessage =
                    error.error?.message ||
                    'Unable to load products. Please try again.';

                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSearch(): void {
        this.filterProducts();
    }

    onCategoryChange(): void {
        this.filterProducts();
    }

    onStatusChange(): void {
        this.filterProducts();
    }

    filterProducts(): void {
        const search = this.searchTerm.trim().toLowerCase();

        this.filteredProducts = this.products.filter((product) => {
            const matchesSearch =
                !search ||
                product.name.toLowerCase().includes(search) ||
                product.sku.toLowerCase().includes(search) ||
                product.category.toLowerCase().includes(search) ||
                (product.brand?.toLowerCase().includes(search) ?? false);

            const matchesCategory =
                this.categoryFilter === 'all' ||
                product.category === this.categoryFilter;

            const matchesStatus =
                this.statusFilter === 'all' ||
                product.status === this.statusFilter;

            return matchesSearch && matchesCategory && matchesStatus;
        });

        this.currentPage = 1;
    }

    onPageSizeChange(): void {
        this.currentPage = 1;
    }

    goToPage(page: number): void {
        if (page < 1 || page > this.totalPages) {
            return;
        }

        this.currentPage = page;
    }

    previousPage(): void {
        this.goToPage(this.currentPage - 1);
    }

    nextPage(): void {
        this.goToPage(this.currentPage + 1);
    }

    openAddProduct(): void {
        this.selectedProduct = null;
        this.showAddProduct = true;
    }

    closeAddProduct(): void {
        this.showAddProduct = false;
    }

    openEditProduct(product: Product): void {
        this.selectedProduct = product;
        this.showEditProduct = true;
        this.closeProductMenu();
    }

    closeEditProduct(): void {
        this.showEditProduct = false;
        this.selectedProduct = null;
    }

    handleProductCreated(): void {
        this.showAddProduct = false;
        this.loadProducts();
    }

    handleProductUpdated(): void {
        this.showEditProduct = false;
        this.selectedProduct = null;
        this.loadProducts();
    }

    openDeactivateConfirm(product: Product): void {
        if (product.status === 'inactive') {
            return;
        }

        this.productToDeactivate = product;
        this.deactivateErrorMessage = '';
        this.showDeactivateConfirm = true;
        this.closeProductMenu();
    }

    closeDeactivateConfirm(): void {
        if (this.isDeactivating) {
            return;
        }

        this.showDeactivateConfirm = false;
        this.productToDeactivate = null;
        this.deactivateErrorMessage = '';
    }

    deactivateProduct(): void {
        if (!this.productToDeactivate || this.isDeactivating) {
            return;
        }

        this.isDeactivating = true;
        this.deactivateErrorMessage = '';

        this.productService.deactivateProduct(
            this.productToDeactivate._id
        ).subscribe({
            next: () => {
                this.isDeactivating = false;
                this.showDeactivateConfirm = false;
                this.productToDeactivate = null;

                this.loadProducts();
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('Error deactivating product:', error);

                this.deactivateErrorMessage =
                    error.error?.message ||
                    'Unable to deactivate this product. Please try again.';

                this.isDeactivating = false;
                this.cdr.detectChanges();
            }
        });
    }
    reactivateProduct(product: Product): void {
        if (product.status === 'active') {
            return;
        }

        this.productService.reactivateProduct(product._id).subscribe({
            next: () => {
                this.loadProducts();
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('Error reactivating product:', error);

                this.errorMessage =
                error.error?.message ||
                'Unable to reactivate this product. Please try again.';

                this.cdr.detectChanges();
            }
        });
    }

    toggleProductMenu(productId: string): void {
        this.openProductMenuId =
            this.openProductMenuId === productId ? null : productId;
    }

    closeProductMenu(): void {
        this.openProductMenuId = null;
    }

    viewProduct(product: Product): void {
        this.selectedProduct = product;
        this.showViewProduct = true;
        this.closeProductMenu();
    }

    closeViewProduct(): void {
        this.showViewProduct = false;
        this.selectedProduct = null;
    }
}
