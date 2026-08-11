import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
  CastSystemicCategory,
  CastSystemicCategoryCreateInput,
  CastSystemicCategoryUpdateInput,
  CastSystemicFactor,
  CastSystemicFactorCreateInput,
  CastSystemicFactorUpdateInput,
} from '../../models/cast/cast-systemic-factor.model';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
  providedIn: 'root',
})
export class CastSystemicFactorService {
  private readonly apiUrl = API_CONFIG.BASE_URL;

  constructor(private http: HttpClient) {}

  private readonly categoryFields = `
    id
    name
    description
    projectId
    createdAt
    updatedAt
    factors {
      id
      name
      description
      categoryId
      createdAt
      updatedAt
    }
  `;

  getCastSystemicCategoriesByProject(projectId: number): Observable<CastSystemicCategory[]> {
    const query = `
      query GetCastSystemicCategoriesByProject($projectId: Int!) {
        castSystemicCategoriesByProjectId(projectId: $projectId) {
          ${this.categoryFields}
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query, variables: { projectId } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.castSystemicCategoriesByProjectId;
        }),
        catchError(this.handleError),
      );
  }

  createCastSystemicCategory(input: CastSystemicCategoryCreateInput): Observable<CastSystemicCategory> {
    const mutation = `
      mutation CreateCastSystemicCategory($input: CastSystemicCategoryCreateInput!) {
        createCastSystemicCategory(input: $input) {
          ${this.categoryFields}
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { input } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.createCastSystemicCategory;
        }),
        catchError(this.handleError),
      );
  }

  updateCastSystemicCategory(input: CastSystemicCategoryUpdateInput): Observable<CastSystemicCategory> {
    const mutation = `
      mutation UpdateCastSystemicCategory($input: CastSystemicCategoryUpdateInput!) {
        updateCastSystemicCategory(input: $input) {
          ${this.categoryFields}
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { input } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.updateCastSystemicCategory;
        }),
        catchError(this.handleError),
      );
  }

  deleteCastSystemicCategory(id: number, projectId: number): Observable<CastSystemicCategory> {
    const mutation = `
      mutation DeleteCastSystemicCategory($id: Int!, $projectId: Int!) {
        deleteCastSystemicCategory(id: $id, projectId: $projectId) {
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
          return res.data.deleteCastSystemicCategory;
        }),
        catchError(this.handleError),
      );
  }

  createCastSystemicFactor(input: CastSystemicFactorCreateInput): Observable<CastSystemicFactor> {
    const mutation = `
      mutation CreateCastSystemicFactor($input: CastSystemicFactorCreateInput!) {
        createCastSystemicFactor(input: $input) {
          id
          name
          description
          categoryId
          createdAt
          updatedAt
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { input } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.createCastSystemicFactor;
        }),
        catchError(this.handleError),
      );
  }

  updateCastSystemicFactor(input: CastSystemicFactorUpdateInput): Observable<CastSystemicFactor> {
    const mutation = `
      mutation UpdateCastSystemicFactor($input: CastSystemicFactorUpdateInput!) {
        updateCastSystemicFactor(input: $input) {
          id
          name
          description
          categoryId
          createdAt
          updatedAt
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { input } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.updateCastSystemicFactor;
        }),
        catchError(this.handleError),
      );
  }

  deleteCastSystemicFactor(id: number, projectId: number): Observable<CastSystemicFactor> {
    const mutation = `
      mutation DeleteCastSystemicFactor($id: Int!, $projectId: Int!) {
        deleteCastSystemicFactor(id: $id, projectId: $projectId) {
          id
          name
          categoryId
        }
      }
    `;
    return this.http
      .post<any>(this.apiUrl, { query: mutation, variables: { id, projectId } })
      .pipe(
        map((res) => {
          if (res.errors) throw new Error(res.errors[0].message);
          return res.data.deleteCastSystemicFactor;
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