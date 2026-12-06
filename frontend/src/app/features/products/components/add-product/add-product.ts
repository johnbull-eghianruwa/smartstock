
import {
    Component,
    EventEmitter,
    Output,
    Input,
    OnChanges,
    SimpleChanges,
    ChangeDetectorRef,
    inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

@Component({
    selector: 'app-add-product',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule
    ],
    templateUrl: './add-product.html',
    styleUrl: './add-product.scss'
})
export class AddProduct implements OnChanges {
    @Input() mode: 'add' | 'edit' = 'add';
    @Input() product: Product | null = null;

    @Output() close = new EventEmitter<void>();
    @Output() productCreated = new EventEmitter<void>();

    private readonly fb = inject(FormBuilder);
    private readonly productService = inject(ProductService);
    private readonly cdr = inject(ChangeDetectorRef);

    productForm: FormGroup;

    isSubmitting = false;
    errorMessage = '';
    skuErrorMessage = '';
    barcodeErrorMessage = '';
    priceErrorMessage = '';

    constructor() {
        this.productForm = this.fb.group({
            name: [
                '',
                [
                    Validators.required,
                    Validators.maxLength(100),
                    Validators.pattern(/\S/)
                ]
            ],
            sku: [
                '',
                [
                    Validators.required,
                    Validators.maxLength(50),
                    Validators.pattern(/\S/)
                ]
            ],
            barcode: [''],
            category: [
                '',
                [
                    Validators.required,
                    Validators.pattern(/\S/)
                ]
            ],
            description: [
                '',
                Validators.maxLength(2000)
            ],
            brand: [
                '',
                Validators.maxLength(100)
            ],
            unit: ['piece', Validators.required],
            costPrice: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],
            sellingPrice: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],
            quantity: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],
            minimumStock: [
                5,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ]
        });

        this.productForm.get('costPrice')?.valueChanges.subscribe(() => {
            this.priceErrorMessage = '';
        });

        this.productForm.get('sellingPrice')?.valueChanges.subscribe(() => {
            this.priceErrorMessage = '';
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (this.mode === 'edit' && this.product) {
            this.productForm.patchValue({
                name: this.product.name,
                sku: this.product.sku,
                barcode: this.product.barcode ?? '',
                category: this.product.category,
                description: this.product.description ?? '',
                brand: this.product.brand ?? '',
                unit: this.product.unit,
                costPrice: this.product.costPrice,
                sellingPrice: this.product.sellingPrice,
                quantity: this.product.quantity,
                minimumStock: this.product.minimumStock
            });
        }

        if (changes['mode'] && this.mode === 'add') {
            this.productForm.reset({
                name: '',
                sku: '',
                barcode: '',
                category: '',
                description: '',
                brand: '',
                unit: 'piece',
                costPrice: 0,
                sellingPrice: 0,
                quantity: 0,
                minimumStock: 5
            });
        }

        this.clearErrorMessages();
    }

    onClose(): void {
        this.close.emit();
    }

    clearErrorMessages(): void {
        this.errorMessage = '';
        this.skuErrorMessage = '';
        this.barcodeErrorMessage = '';
        this.priceErrorMessage = '';
    }

    onSubmit(): void {
        if (this.isSubmitting) {
            return;
        }

        this.clearErrorMessages();

        if (this.productForm.invalid) {
            this.productForm.markAllAsTouched();
            return;
        }

        const formValue = this.productForm.getRawValue();

        const costPrice = Number(formValue.costPrice);
        const sellingPrice = Number(formValue.sellingPrice);

        if (sellingPrice < costPrice) {
            this.priceErrorMessage =
                'Selling price cannot be lower than the cost price.';

            this.productForm.get('sellingPrice')?.markAsTouched();
            return;
        }

        if (this.mode === 'edit' && !this.product?._id) {
            this.errorMessage = 'Unable to identify the product to update.';
            return;
        }

        const payload: Partial<Product> = {
            name: formValue.name.trim(),
            sku: formValue.sku.trim().toUpperCase(),
            category: formValue.category.trim(),
            unit: formValue.unit,
            costPrice,
            sellingPrice,
            quantity: Number(formValue.quantity),
            minimumStock: Number(formValue.minimumStock)
        };

        if (formValue.barcode?.trim()) {
            payload.barcode = formValue.barcode.trim();
        }

        if (formValue.description?.trim()) {
            payload.description = formValue.description.trim();
        }

        if (formValue.brand?.trim()) {
            payload.brand = formValue.brand.trim();
        }

        this.isSubmitting = true;

        const request = this.mode === 'edit'
            ? this.productService.updateProduct(this.product!._id, payload)
            : this.productService.createProduct(payload);

        request.subscribe({
            next: () => {
                this.isSubmitting = false;
                this.productCreated.emit();
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('Error saving product:', error);

                const message = error.error?.message || '';

                if (message.toLowerCase().includes('sku')) {
                    this.skuErrorMessage = message;
                } else if (message.toLowerCase().includes('barcode')) {
                    this.barcodeErrorMessage = message;
                } else {
                    this.errorMessage =
                        message ||
                        `Unable to ${this.mode === 'edit' ? 'update' : 'save'} the product. Please try again.`;
                }

                this.isSubmitting = false;
                this.cdr.detectChanges();
            }
        });
    }
}
