import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkDialogBody, GfkDialogClose, GfkDialogFooter, GfkDialogHeader, GfkDialogService } from './dialog';

@Component({
  imports: [GfkDialogHeader, GfkDialogBody, GfkDialogFooter, GfkDialogClose],
  template: `
    <gfk-dialog-header titleId="edit-title">Edit order</gfk-dialog-header>
    <gfk-dialog-body>Body</gfk-dialog-body>
    <gfk-dialog-footer><button type="button" gfkDialogClose="saved">Save</button></gfk-dialog-footer>
  `,
})
class EditDialog {}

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

  it('has no axe violations', async () => {
    const dialogs = TestBed.inject(GfkDialogService);
    const result = dialogs.confirm({ title: 'Delete invoice?', message: 'This cannot be undone.', confirmText: 'Delete invoice', intent: 'danger' });
    TestBed.tick();
    await expectNoAxeViolations(document.querySelector('.cdk-overlay-container')!);
    (document.querySelector('.gfk-dialog button') as HTMLButtonElement).click();
    await result;
  });

  it('closes from the header button and returns a result from gfkDialogClose', async () => {
    const dialogs = TestBed.inject(GfkDialogService);
    const first = dialogs.open<string>(EditDialog, { ariaLabel: 'Edit order' });
    TestBed.tick();
    const pane = document.querySelector('.gfk-dialog')!;
    expect(pane.querySelector('h2#edit-title')!.textContent).toBe('Edit order');
    expect(pane.querySelector('gfk-dialog-body')!.className).toBe('gfk-dialog__body');
    const closed: (string | undefined)[] = [];
    first.closed.subscribe((r) => closed.push(r));
    (pane.querySelector('[aria-label=Close]') as HTMLButtonElement).click();
    expect(closed).toEqual([undefined]);

    const second = dialogs.open<string>(EditDialog);
    TestBed.tick();
    second.closed.subscribe((r) => closed.push(r));
    (document.querySelector('.gfk-dialog [gfkDialogClose]') as HTMLButtonElement).click();
    expect(closed).toEqual([undefined, 'saved']);
  });
});
