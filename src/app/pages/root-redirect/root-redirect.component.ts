import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-root-redirect',
  standalone: true,
  imports: [],
  templateUrl: './root-redirect.component.html',
  styleUrl: './root-redirect.component.scss'
})
export class RootRedirectComponent {
  constructor(private auth: AuthService, private router: Router) {
    (async () => {
      await this.auth.init();
      if (this.auth.isAuthenticated()) this.router.navigate(['/dashboard']);
      else this.router.navigate(['/login']);
    })();
  }
}
