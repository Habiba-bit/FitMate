import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WeightLog } from '../models/history-weight.model';

@Injectable({
  providedIn: 'root'
})
export class DailyLogService {

   #http = inject(HttpClient);
   #apiUrl = 'https://localhost:7178/api';

  getWeightHistory(userId: number): Observable<WeightLog[]> {
    return this.#http.get<WeightLog[]>(
      `${this.#apiUrl}/users/${userId}/daily-logs/weight-history`
    );
  }

}