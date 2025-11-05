import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  user$!: Observable<any | null>;

  constructor(private auth: AuthService, private router: Router) {
    this.user$ = this.auth.user;
    this.auth.init();
  }

  logout() {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login'])
    });
  }
}
