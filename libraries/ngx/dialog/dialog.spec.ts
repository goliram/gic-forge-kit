import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { GfkDialogService } from './dialog';

describe('GfkDialogService', () => {
  it('resolves confirm() with the choice', async () => {
    const dialogs = TestBed.inject(GfkDialogService);
    const result = dialogs.confirm({ title: 'Delete invoice?', message: 'This cannot be undone.', confirmText: 'Delete invoice', intent: 'danger' });
    TestBed.tick();
    const pane = document.querySelector('.gfk-dialog')!;
    expect(pane.textContent).toContain('Delete invoice?');
    const buttons = Array.from(pane.querySelectorAll('button'));
    const confirm = buttons.find((b) => b.textContent!.includes('Delete invoice'))!;
    expect(confirm.className).toContain('gfk-btn--danger');
    confirm.click();
    expect(await result).toBe(true);
  });
});
