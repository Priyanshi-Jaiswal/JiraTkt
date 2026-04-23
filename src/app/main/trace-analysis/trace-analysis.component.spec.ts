import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TraceAnalysisComponent } from './trace-analysis.component';

describe('TraceAnalysisComponent', () => {
  let component: TraceAnalysisComponent;
  let fixture: ComponentFixture<TraceAnalysisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TraceAnalysisComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TraceAnalysisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
