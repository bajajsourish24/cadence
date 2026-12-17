import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { useStore } from '@/store';
import { defaultCategories } from '@/store/defaults';
import { todayKey } from '@/lib/dates';

function setup() {
  const today = todayKey();
  act(() => {
    useStore.getState().resetAll();
    useStore.getState().updateSettings({ trackingStartDate: today });
    useStore.getState().completeOnboarding(defaultCategories(today));
  });
  window.location.hash = '#/';
  return today;
}

describe('App', () => {
  beforeEach(() => {
    window.location.hash = '#/';
  });

  it('shows onboarding on first launch and finishes with defaults', async () => {
    act(() => useStore.getState().resetAll());
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /start your journey/i })[0]);
    expect(await screen.findByText('Discipline, measured.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /get started/i }));
    await user.click(await screen.findByRole('button', { name: /continue/i }));
    await user.click(await screen.findByRole('button', { name: /start tracking/i }));
    expect(useStore.getState().onboarded).toBe(true);
    expect(useStore.getState().categories.map((c) => c.name)).toEqual([
      'DSA',
      'AI',
      'Side Hustle',
      'M Business',
      'Content Creation',
    ]);
    expect(await screen.findByText('Fine-tune today')).toBeInTheDocument();
  });

  it('tapping a charge pad adds 15 minutes, and the keyboard works too', async () => {
    const today = setup();
    const user = userEvent.setup();
    render(<App />);
    const pad = screen.getByTestId('charge-DSA');
    await user.click(pad);
    const id = useStore.getState().categories[0].id;
    expect(useStore.getState().logs[today].entries[id]).toBe(15);
    pad.focus();
    await user.keyboard('{Enter}');
    expect(useStore.getState().logs[today].entries[id]).toBe(30);
  });

  it('logging time updates the KPIs and the calendar cell', async () => {
    const today = setup();
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId('kpi-total')).toHaveTextContent('0m');
    const row = screen.getByTestId('log-row-DSA');
    await user.click(within(row).getByRole('button', { name: /add 1h to dsa/i }));
    await user.click(within(row).getByRole('button', { name: /add 1h to dsa/i }));
    await user.click(within(row).getByRole('button', { name: /add 30m to dsa/i }));

    expect(useStore.getState().logs[today].entries[useStore.getState().categories[0].id]).toBe(150);
    expect(screen.getByTestId('kpi-total')).toHaveTextContent('2h 30m');
    expect(screen.getByTestId('kpi-score')).not.toHaveTextContent('—');

    await user.click(screen.getAllByRole('link', { name: /calendar/i })[0]);
    const cell = await screen.findByTestId(`day-${today}`);
    expect(cell).toHaveAccessibleName(/2h 30m logged/);
    expect(cell).toHaveAttribute('aria-current', 'date');
  });

  it('opens the day sheet from the calendar and edits a day', async () => {
    const today = setup();
    const user = userEvent.setup();
    window.location.hash = '#/calendar';
    render(<App />);
    const cell = await screen.findByTestId(`day-${today}`);
    await user.click(cell);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /add 15m to ai/i }));
    const ai = useStore.getState().categories[1].id;
    expect(useStore.getState().logs[today].entries[ai]).toBe(15);
    expect(within(dialog).getByRole('button', { name: /next day/i })).toBeDisabled();
  });
});
