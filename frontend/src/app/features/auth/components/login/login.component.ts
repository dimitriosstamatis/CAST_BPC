import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import * as AuthActions from '../../store/auth.actions';
import * as AuthSelectors from '../../store/auth.selectors';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
    loginForm: FormGroup;
    isLoading$: Observable<boolean>;
    error$: Observable<string | null>;

    constructor(
        private fb: FormBuilder,
        private store: Store,
        private router: Router
    ) {
        this.loginForm = this.fb.group({
            username: [''],
            password: ['']
        });

        this.isLoading$ = this.store.select(AuthSelectors.selectIsLoading);
        this.error$ = this.store.select(AuthSelectors.selectAuthError);
    }

    ngOnInit(): void {
        // Auto-fill the login form with the valid credentials for easier testing
        this.loginForm.patchValue({
            username: '',
            password: ''
        });
    }

    onSubmit(): void {
        const { username, password } = this.loginForm.value;
        this.store.dispatch(AuthActions.login({ username, password }));
    }
} 