import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    Product,
    ProductsResponse,
    ProductResponse
} from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private readonly http = inject(HttpClient);

    private readonly apiUrl = 'http://localhost:3000/api/products';

    getProducts(): Observable<ProductsResponse> {
        return this.http.get<ProductsResponse>(this.apiUrl);
    }

    getProductById(id: string): Observable<ProductResponse> {
        return this.http.get<ProductResponse>(`${this.apiUrl}/${id}`);
    }

    createProduct(product: Partial<Product>): Observable<ProductResponse> {
        return this.http.post<ProductResponse>(this.apiUrl, product);
    }

    updateProduct(
        id: string,
        product: Partial<Product>
    ): Observable<ProductResponse> {
        return this.http.patch<ProductResponse>(
            `${this.apiUrl}/${id}`,
            product
        );
    }

    deactivateProduct(id: string): Observable<ProductResponse> {
        return this.http.patch<ProductResponse>(
            `${this.apiUrl}/${id}/deactivate`,
            {}
        );
    }

    reactivateProduct(id: string): Observable<ProductResponse> {
    return this.http.patch<ProductResponse>(
        `${this.apiUrl}/${id}/reactivate`,
            {}
        );
    }
}
