import { HttpInterceptorFn } from '@angular/common/http';

const API_BASE_URL = '/api';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.startsWith('http')) {
    return next(req);
  }

  const apiReq = req.clone({
    url: `${API_BASE_URL}${req.url}`,
  });

  return next(apiReq);
};
