import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';
import { ProfileOptions } from '../../shared/interfaces/health-info.interface';
import { RegisterPayload } from '../../shared/interfaces/register.interface';
import { LoginRequest } from '../../shared/interfaces/login.interface';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  api = 'https://localhost:7178/api/auth';
  apiLookUps = 'https://localhost:7178/api/lookups';
  #http = inject(HttpClient);

  login(data: any): Observable<any> {
    return this.#http.post(`${this.api}/login`, data);
  }
  forgotPassword(body: { email: string }) {
    return this.#http.post<{ message: string ,verificationCode:string}>(`${this.api}/forgot-password`, body);
  }

  resetPassword(body: { email: string; code: string; newPassword: string }) {
    return this.#http.post<{ message: string }>(`${this.api}/reset-password`, body);
  }
  getProfileOptions(): Observable<ProfileOptions> {
    return this.#http.get<ProfileOptions>(`${this.apiLookUps}/profile-options`);
  }

  register(payload: RegisterPayload): Observable<{ token: string }> {
    return this.#http.post<{ token: string }>(`${this.api}/register`, payload);
  }

}
