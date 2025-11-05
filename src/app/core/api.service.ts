import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly base = '/api/sageit';

  constructor(private http: HttpClient) {}

  get<T>(url: string, options: any = {}): Observable<T> {
    return this.http.get(this.base + url, { withCredentials: true, ...options }) as Observable<T>;
  }

  post<T>(url: string, body?: any, options: any = {}): Observable<T> {
    return this.http.post(this.base + url, body, { withCredentials: true, ...options }) as Observable<T>;
  }

  put<T>(url: string, body?: any, options: any = {}): Observable<T> {
    return this.http.put(this.base + url, body, { withCredentials: true, ...options }) as Observable<T>;
  }

  delete<T>(url: string, options: any = {}): Observable<T> {
    return this.http.delete(this.base + url, { withCredentials: true, ...options }) as Observable<T>;
  }
}
