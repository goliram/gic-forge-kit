import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkToastService } from './toast';

describe('GfkToastService', () => {
  it('shows, auto-dismisses and keeps errors until closed', async () => {
    vi.useFakeTimers();
    const toast = TestBed.inject(GfkToastService);
    toast.success('Saved');
    const errorId = toast.error('Failed');
    TestBed.tick();
    expect(document.querySelector('gfk-toast-region')!.textContent).toContain('Saved');
    expect(document.querySelector('[role=alert]')!.textContent).toContain('Failed');
    vi.advanceTimersByTime(5000);
    expect(toast.toasts().map((t) => t.message)).toEqual(['Failed']);
    toast.dismiss(errorId);
    expect(toast.toasts()).toEqual([]);
    toast.info('a');
    toast.warning('b');
    toast.clear();
    expect(toast.toasts()).toEqual([]);
    vi.useRealTimers();
  });

  it('has no axe violations', async () => {
    const toast = TestBed.inject(GfkToastService);
    toast.success('Saved');
    toast.error('Failed');
    TestBed.tick();
    await expectNoAxeViolations(document.querySelector('gfk-toast-region')!);
    toast.clear();
  });
});
