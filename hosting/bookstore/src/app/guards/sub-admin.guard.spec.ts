import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { subAdminGuard } from './sub-admin.guard';

describe('subAdminGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => subAdminGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
