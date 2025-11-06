import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListaCategories } from './lista-categories';

describe('ListaCategories', () => {
  let component: ListaCategories;
  let fixture: ComponentFixture<ListaCategories>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaCategories]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListaCategories);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
