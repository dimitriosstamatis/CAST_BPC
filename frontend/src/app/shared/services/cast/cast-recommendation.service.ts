import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
  CastRecommendation,
  CastRecommendationCreateInput,
  CastRecommendationUpdateInput,
} from '../../models/cast/cast-recommendation.model';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
  providedIn: 'root',
})
export class CastRecommendationService {
  private readonly apiUrl = API_CONFIG.BASE_URL;

  constructor(private http: HttpClient) {}

  private readonly recommendationFields = `
    id
    name
    description
    componentId
    projectId
    createdAt
    updatedAt
    systemicFactors {
      id
      name
      description
      categoryId
      createdAt
      updatedAt
    }
  `;

  getCastRecommendationsByProject(projectId: number): Observable<CastRecommendation[]> {
    const query = `
      query GetCastRecommendationsByProject($projectId: Int!) {
        castRecommendationsByProjectId(projectId: $projectId) {
          ${this.recommendationFields}
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query, variables: { projectId } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.castRecommendationsByProjectId;
        }),
        catchError(this.handleError),
      );
  }

  createCastRecommendation(input: CastRecommendationCreateInput): Observable<CastRecommendation> {
    const mutation = `
      mutation CreateCastRecommendation($input: CastRecommendationCreateInput!) {
        createCastRecommendation(input: $input) {
          ${this.recommendationFields}
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { input } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.createCastRecommendation;
        }),
        catchError(this.handleError),
      );
  }

  updateCastRecommendation(input: CastRecommendationUpdateInput): Observable<CastRecommendation> {
    const mutation = `
      mutation UpdateCastRecommendation($input: CastRecommendationUpdateInput!) {
        updateCastRecommendation(input: $input) {
          ${this.recommendationFields}
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { input } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.updateCastRecommendation;
        }),
        catchError(this.handleError),
      );
  }

  deleteCastRecommendation(id: number, projectId: number): Observable<CastRecommendation> {
    const mutation = `
      mutation DeleteCastRecommendation($id: Int!, $projectId: Int!) {
        deleteCastRecommendation(id: $id, projectId: $projectId) {
          id
          name
          projectId
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { id, projectId } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.deleteCastRecommendation;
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
}