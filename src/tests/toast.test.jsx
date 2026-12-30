import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { ToastProvider, useToast } from '../context/ToastContext.jsx';

let toast;
function Reader({ onReady }) {
  onReady(useToast());
  return null;
}
const show = () => render(<ToastProvider><Reader onReady={(value) => { toast = value; }} /></ToastProvider>);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test('success closes after 4 seconds; an error stays until closed', () => {
  vi.useFakeTimers();
  show();
  act(() => {
    toast.success('Saved');
    toast.error('Problem');
  });
  act(() => vi.advanceTimersByTime(4100));
  expect(screen.queryByText('Saved')).toBeNull();
  fireEvent.click(screen.getByLabelText('Close message'));
  expect(screen.queryByText('Problem')).toBeNull();
});

test('no repeated messages, and at most three', () => {
  show();
  act(() => ['A', 'A', 'B', 'C', 'D'].forEach((message) => toast.error(message)));
  expect(screen.getAllByRole('alert').map((alert) => alert.textContent)).toEqual(['B', 'C', 'D']);
});

test('text is never run as HTML', () => {
  show();
  act(() => toast.error('<img src=x onerror=alert(1)>'));
  expect(document.querySelector('img')).toBeNull();
});
