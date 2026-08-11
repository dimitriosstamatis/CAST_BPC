import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { CastProjectOverview, CastStep, SetCastStepDoneInput } from '../../models/cast/cast-overview.model';
import { API_CONFIG } from '../../../core/config/api.config';
@Injectable({
    providedIn: 'root',
})
export class CastOverviewService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) { }

    getCastOverview(): Observable<CastProjectOverview[]> {
        const query = `
      query CastOverview {
        castOverview {
          projectId
          steps {
            step
            done
            hasData
          }
        }
      }
    `;
        return this.http
            .post<any>(this.apiUrl, { query })
            .pipe(
                map((res) => {
                    if (res.errors) throw new Error(res.errors[0].message);
                    return res.data.castOverview;
                }),
                catchError(this.handleError),
            );
    }

    private handleError = (error: any): Observable<never> => {
        let message = 'An error occurred while processing your request.';
        if (error.error?.errors?.[0]?.message) {
            message = error.error.errors[0].message;
        } else if (error.message) {
            message = error.message;
        } else if (error.status === 0) {
            message = 'Unable to connect to server.';
        }
        return throwError(() => new Error(message));
    };

    getCastProjectOverview(projectId: number): Observable<CastProjectOverview> {
        const query = `
      query CastProjectOverview($projectId: Int!) {
        castProjectOverview(projectId: $projectId) {
          projectId
          steps { step done hasData }
        }
      }
    `;
        return this.http
            .post<any>(this.apiUrl, { query, variables: { projectId } })
            .pipe(
                map((res) => {
                    if (res.errors) throw new Error(res.errors[0].message);
                    return res.data.castProjectOverview;
                }),
                catchError(this.handleError),
            );
    }

    setCastStepDone(input: SetCastStepDoneInput): Observable<{ step: CastStep; done: boolean }> {
        const mutation = `
      mutation SetCastStepDone($input: SetCastStepDoneInput!) {
        setCastStepDone(input: $input) {
          id
          step
          done
          projectId
        }
      }
    `;
        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables: { input } })
            .pipe(
                map((res) => {
                    if (res.errors) throw new Error(res.errors[0].message);
                    return res.data.setCastStepDone;
                }),
                catchError(this.handleError),
            );
    }
}