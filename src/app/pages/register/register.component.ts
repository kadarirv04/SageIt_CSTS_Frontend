import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup, FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  loading = false;
  error: string | null = null;
  success: string | null = null;

  form!: FormGroup<{ username: FormControl<string | null>; email: FormControl<string | null>; password: FormControl<string | null> }>;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      username: this.fb.control<string | null>('', { validators: [Validators.required] }),
      email: this.fb.control<string | null>('', { validators: [Validators.required, Validators.email] }),
      password: this.fb.control<string | null>('', { validators: [Validators.required, Validators.minLength(6)] })
    });
  }

  submit() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.error = null;
    this.success = null;
    const { username, email, password } = this.form.getRawValue();
    this.auth.register(username!, email!, password!).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Registration successful. You can now log in.';
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Registration failed';
      }
    });
  }
}
