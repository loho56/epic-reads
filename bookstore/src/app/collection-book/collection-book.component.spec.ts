import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionBookComponent } from './collection-book.component';

describe('CollectionBookComponent', () => {
  let component: CollectionBookComponent;
  let fixture: ComponentFixture<CollectionBookComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CollectionBookComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CollectionBookComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
