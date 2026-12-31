import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ApiHttpError, apiHttpInterceptor } from './api-http.interceptor';

describe('apiHttpInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiHttpInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controller.verify();
  });

  it('adds Accept and Content-Type JSON headers on requests with body', async () => {
    const promise = firstValueFrom(http.post('/api/items', { name: 'Demo' }));
    const req = controller.expectOne('/api/items');

    expect(req.request.headers.get('Accept')).toBe('application/json');
    expect(req.request.headers.get('Content-Type')).toBe('application/json');

    req.flush({ success: true, data: { id: 1 }, error: null });
    await expect(promise).resolves.toEqual({ success: true, data: { id: 1 }, error: null });
  });

  it('normalizes backend error responses into ApiHttpError', async () => {
    const promise = firstValueFrom(http.get('/api/items/999'));
    const req = controller.expectOne('/api/items/999');

    req.flush(
      { success: false, data: null, error: 'Item with id 999 not found' },
      { status: 404, statusText: 'Not Found' },
    );

    await expect(promise).rejects.toMatchObject({
      name: 'ApiHttpError',
      message: 'Item with id 999 not found',
      status: 404,
    } satisfies Partial<ApiHttpError>);
  });
});
