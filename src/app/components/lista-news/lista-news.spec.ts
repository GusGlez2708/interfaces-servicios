import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListaNews } from './lista-news';

describe('ListaNews', () => {
  let component: ListaNews;
  let fixture: ComponentFixture<ListaNews>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaNews]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListaNews);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
