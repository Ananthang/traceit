import { describe, test, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConsentView } from '../../../../../src/app/popup/components/consent_view';

describe('ConsentView', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders heading and exact action labels', () => {
    const onBack = vi.fn();
    const onAgree = vi.fn();
    
    render(
      <ConsentView 
        requestedClasses={['video', 'console']}
        onBack={onBack}
        onAgree={onAgree}
      />
    );
    
    expect(screen.getByRole('heading', { name: 'Review data collection', level: 1 })).toBeInTheDocument();
    
    const agreeBtn = screen.getByRole('button', { name: 'Agree and choose source' });
    expect(agreeBtn).toBeInTheDocument();
    
    const backBtn = screen.getByRole('button', { name: 'Back' });
    expect(backBtn).toBeInTheDocument();
  });

  test('calls onBack and onAgree when clicked', async () => {
    const onBack = vi.fn();
    const onAgree = vi.fn();
    
    render(
      <ConsentView 
        requestedClasses={[]}
        onBack={onBack}
        onAgree={onAgree}
      />
    );
    
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    
    await user.click(screen.getByRole('button', { name: 'Agree and choose source' }));
    expect(onAgree).toHaveBeenCalledTimes(1);
  });

  test('disables actions while saving', () => {
    render(
      <ConsentView 
        requestedClasses={[]}
        onBack={vi.fn()}
        onAgree={vi.fn()}
        isSaving={true}
      />
    );
    
    expect(screen.getByRole('button', { name: 'Agree and choose source' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
  });

  test('renders policy unavailable error and retry action', async () => {
    const onRetry = vi.fn();
    render(
      <ConsentView 
        requestedClasses={[]}
        onBack={vi.fn()}
        onAgree={vi.fn()}
        error="policy_unavailable"
        onRetry={onRetry}
      />
    );
    
    expect(screen.getByText('Data collection policy unavailable')).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: 'Retry data collection policy' });
    expect(retryBtn).toBeInTheDocument();
    
    const user = userEvent.setup();
    await user.click(retryBtn);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('renders persistence failed error and retry action', async () => {
    const onRetry = vi.fn();
    render(
      <ConsentView 
        requestedClasses={[]}
        onBack={vi.fn()}
        onAgree={vi.fn()}
        error="persistence_failed"
        onRetry={onRetry}
      />
    );
    
    expect(screen.getByText('Consent could not be saved')).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: 'Retry consent' });
    expect(retryBtn).toBeInTheDocument();
    
    const user = userEvent.setup();
    await user.click(retryBtn);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
