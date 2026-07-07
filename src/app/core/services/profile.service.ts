import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import {
  HealthProfile,
  MonthlyWeightStatus,
  ProfileOptions,
  UpdateUserProfileRequest,
  UserResponse,
} from '../models/profile.model';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  #api = 'https://localhost:7178/api/users';
  #apiLookUps = 'https://localhost:7178/api/lookups';
  #http = inject(HttpClient);

  getHealthProfile(userId: number): Observable<HealthProfile> {
    return this.#http.get<HealthProfile>(`${this.#api}/${userId}`);
  }

  getProfileOptions(): Observable<ProfileOptions> {
    return this.#http.get<ProfileOptions>(`${this.#apiLookUps}/profile-options`);
  }

  loadPage(userId: number) {
    return forkJoin({
      profile: this.getHealthProfile(userId),
      options: this.getProfileOptions(),
    });
  }

  updateUser(userId: number, body: UpdateUserProfileRequest): Observable<UserResponse> {
    return this.#http.put<UserResponse>(`${this.#api}/${userId}`, body);
  }

  getMonthlyWeightStatus(userId: number): Observable<MonthlyWeightStatus> {
    return this.#http.get<MonthlyWeightStatus>(
      `${this.#api}/${userId}/daily-logs/monthly-weight/status`,
    );
  }

  submitMonthlyWeight(userId: number, weight: number): Observable<any> {
    return this.#http.post(`${this.#api}/${userId}/daily-logs/monthly-weight`, {
      weightKg: weight,
    });
  }
}
