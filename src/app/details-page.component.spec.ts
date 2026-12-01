import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ProcessingResultResponse } from './api.models';
import { DetailsPageComponent } from './details-page.component';

describe('DetailsPageComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [DetailsPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ conversationId: '1', processingId: '2' })) },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    vi.useRealTimers();
  });

  function createPage(result: ProcessingResultResponse) {
    const fixture = TestBed.createComponent(DetailsPageComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/Conversation/conversation/1').flush({
      id: 1, title: 'Test conversation', status: 'Created', createdAt: '2026-12-01T10:00:00Z',
    });
    vi.advanceTimersByTime(0);
    http.expectOne('/api/processings/2').flush(result);
    fixture.detectChanges();
    return fixture;
  }

  it('renders the new rule trace, sources, and audit details', () => {
    const result: ProcessingResultResponse = {
      id: 2, status: 'Completed', createdAt: '2026-12-01T10:00:00Z',
      startedAt: null, finishedAt: null, isFinished: true, resultsAvailable: true,
      availabilityMessage: null, error: null,
      results: {
        preProcessing: null,
        ruleDecision: {
          decision: 'Approve', reason: 'Reason', bank: 'other bank',
          evaluationTrace: [{
            ruleId: 'rule-1', ruleName: 'First rule', prioScore: 0,
            isMatched: false, isSelected: true, allConditionsMatched: false,
            anyConditionsMatched: true,
            allConditions: [{ field: 'age', operator: 'gte', expected: '18', fieldPresent: false, isMatched: false }],
            anyConditions: [{ field: 'country', operator: 'eq', expected: 'HU', fieldPresent: true, isMatched: true }],
          }],
        },
        responsePlan: null,
        response: {
          text: 'Generated text', generationMode: 'RAG', templateVersion: null,
          promptVersion: null, modelName: 'model', processingTimeMs: 0,
          sources: [{ sourceId: 'source-1', documentName: 'Document', chunkIndex: 0, text: 'Source text', startChar: 0, endChar: 12, similarity: 0 }],
        },
        evaluationResults: [{ metric: 'quality', score: 0, unit: 'points', comment: 'Comment' }],
      },
      details: {
        processing: null, message: null, conversation: null, configuration: null,
        preProcessing: null, rules: null, responsePlan: null,
        response: {
          id: 3, processingId: 2, generationMode: 'RAG', responseText: 'Generated text',
          templateVersion: null, promptVersion: null, modelName: 'model',
          modelParametersJson: '{"temperature":0}', inputContextJson: '{"prompt":"Hello"}',
          ragSourcesJson: '[]', processingTimeMs: 0,
        },
        evaluationResults: null, messages: null,
      },
    };
    const fixture = createPage(result);
    const content = fixture.nativeElement as HTMLElement;

    expect(content.textContent).toContain('other bank');
    expect(content.textContent).toContain('First rule');
    expect(content.textContent).toContain('rule-1');
    expect(content.textContent).toContain('All conditions matched');
    expect(content.textContent).toContain('Any conditions matched');
    expect(content.textContent).toContain('All conditions');
    expect(content.textContent).toContain('Any conditions');
    expect(content.textContent).toContain('age');
    expect(content.textContent).toContain('country');
    const conditionRows = [...content.querySelectorAll('tr')];
    expect([...conditionRows.find((row) => row.textContent?.includes('age'))!.cells].map((cell) => cell.textContent?.trim()))
      .toEqual(['age', 'gte', '18', 'No', 'No']);
    expect([...conditionRows.find((row) => row.textContent?.includes('country'))!.cells].map((cell) => cell.textContent?.trim()))
      .toEqual(['country', 'eq', 'HU', 'Yes', 'Yes']);
    expect(content.textContent).toContain('source-1');
    expect(content.textContent).toContain('Source text');
    expect(content.textContent).toContain('Document');
    expect(content.textContent).toContain('quality');
    expect(content.textContent).toContain('Audit details');
    expect(content.textContent).toContain('"prompt": "Hello"');
    expect(content.textContent).toContain('modelParametersJson');
    expect(content.querySelector('textarea')?.value).toBe('Generated text');
  });

  it('continues polling when results and details are unavailable', () => {
    const pending: ProcessingResultResponse = {
      id: 2, status: 'Running', createdAt: '2026-12-01T10:00:00Z',
      startedAt: null, finishedAt: null, isFinished: false, resultsAvailable: false,
      availabilityMessage: 'Please wait', error: null, results: null, details: null,
    };
    const fixture = createPage(pending);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Please wait');
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Audit details');

    vi.advanceTimersByTime(1500);
    TestBed.inject(HttpTestingController).expectOne('/api/processings/2').flush({
      ...pending, status: 'Failed', isFinished: true, error: { type: 'Failure', message: 'Failed to process' },
    });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Failed to process');
  });
});
