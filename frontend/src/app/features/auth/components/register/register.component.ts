import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import * as AuthActions from '../../store/auth.actions';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
    registerForm: FormGroup;
    isLoading = false;

    constructor(
        private fb: FormBuilder,
        private store: Store
    ) {
        this.registerForm = this.fb.group({
            username: ['', [Validators.required, Validators.minLength(3)]],
            password: ['', [Validators.required, Validators.minLength(6)]],
            confirmPassword: ['', [Validators.required]]
        }, { validators: this.passwordMatchValidator });
    }

    passwordMatchValidator(form: FormGroup) {
        const password = form.get('password')?.value;
        const confirmPassword = form.get('confirmPassword')?.value;
        return password === confirmPassword ? null : { passwordMismatch: true };
    }

    onSubmit(): void {
        if (this.registerForm.valid) {
            const { username, password } = this.registerForm.value;
            // Map username to email for the action to maintain consistency
            this.store.dispatch(AuthActions.register({ email: username, password }));
        }
    }

    getErrorMessage(field: string): string | null {
        const control = this.registerForm.get(field);

        if (control?.errors?.['required']) {
            return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
        }

        if (field === 'username' && control?.errors?.['minlength']) {
            return 'Username must be at least 3 characters long';
        }

        if (field === 'password' && control?.errors?.['minlength']) {
            return 'Password must be at least 6 characters long';
        }

        if (field === 'confirmPassword' && this.registerForm.errors?.['passwordMismatch']) {
            return 'Passwords do not match';
        }

        return null;
    }
} 