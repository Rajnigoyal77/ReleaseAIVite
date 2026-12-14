import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import StatementReviewCard from '../components/StatementReviewCard.jsx';
import ReleaseForm from '../components/ReleaseForm.jsx';
import FinalBrief from '../components/FinalBrief.jsx';
import VersionCompare from '../components/VersionCompare.jsx';
import ImpactBadge from '../components/ImpactBadge.jsx';
import { emptyForm, validateForm } from '../utils/format.js';

const stmt = (over = {}) => ({
  id: 's1', audience: 'internal', category: 'limitation', text: 'CSV export is limited to 10,000 rows.',
  evidence: [{ section: 'knownLimitations', label: 'Known Limitations', excerpt: 'x' }], status: 'pending', stale: false, edited: false, flags: [], ...over,
});

describe('StatementReviewCard', () => {
  it('shows evidence, pending status and the three review actions', () => {
    render(<StatementReviewCard statement={stmt()} onUpdate={vi.fn()} />);
    expect(screen.getByText('Known Limitations')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    for (const name of [/approve/i, /reject/i, /save edit/i]) expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });
  it('approves and rejects through onUpdate', async () => {
    const onUpdate = vi.fn().mockResolvedValue();
    render(<StatementReviewCard statement={stmt()} onUpdate={onUpdate} />);
    fireEvent.click(screen.getByRole('button', { name: /approve/i }));
    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith('s1', { status: 'approved' }));
    fireEvent.click(screen.getByRole('button', { name: /reject/i }));
    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith('s1', { status: 'rejected' }));
  });
  it('enables Save Edit only after the text changes', () => {
    const onUpdate = vi.fn().mockResolvedValue();
    render(<StatementReviewCard statement={stmt()} onUpdate={onUpdate} />);
    const save = screen.getByRole('button', { name: /save edit/i });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Exports stop at 10,000 rows.' } });
    expect(save).toBeEnabled();
    expect(screen.getByRole('button', { name: /approve/i })).toBeDisabled();
  });
  it('stale statements show STALE and need re-review confirmation before approving', () => {
    render(<StatementReviewCard statement={stmt({ stale: true, staleReason: 'Known Limitations changed after this statement was generated.' })} onUpdate={vi.fn()} />);
    expect(screen.getByText('STALE')).toBeInTheDocument();
    const approve = screen.getByRole('button', { name: /approve/i });
    expect(approve).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(approve).toBeEnabled();
  });
  it('renders statement text as plain text, never HTML', () => {
    const { container } = render(<StatementReviewCard statement={stmt({ text: '<img src=x onerror=alert(1)>' })} onUpdate={vi.fn()} />);
    expect(container.querySelector('img')).toBeNull();
  });
});

describe('ReleaseForm', () => {
  it('lists missing sections and exposes Load Sample Release', () => {
    render(<ReleaseForm form={emptyForm()} onChange={vi.fn()} onSubmit={vi.fn()} onLoadSample={vi.fn()} isNew dirty />);
    expect(screen.getByText(/Missing sections:/).parentElement).toHaveTextContent('Completed Features');
    expect(screen.getByRole('button', { name: /load sample release/i })).toBeInTheDocument();
  });
  it('validates the release name', () => {
    expect(validateForm(emptyForm()).errors.name).toBeTruthy();
    expect(validateForm({ ...emptyForm(), name: 'X' }).valid).toBe(true);
  });
});

describe('FinalBrief', () => {
  const brief = {
    releaseName: 'December Analytics Update', version: 2, generatedAt: new Date().toISOString(), analyzedVersion: 2, analysisOutdated: false,
    reviewStatus: { total: 3, approved: 1, pending: 1, rejected: 1, stale: 0, label: 'Partial review: 1 of 3 statements approved', complete: false },
    approvalNotice: 'ReleasePilot AI does not approve, deploy or roll back releases.',
    internalSummary: [{ label: 'Known risks and limitations', statements: [stmt()] }], stakeholderSummary: [],
    approvedStatements: [stmt()], risksAndLimitations: [stmt()], excluded: { pending: 1, rejected: 1, stale: 0 },
  };
  it('shows name, version, review status, approved statement and the no-approval notice', () => {
    render(<FinalBrief brief={brief} />);
    expect(screen.getByRole('heading', { name: 'December Analytics Update' })).toBeInTheDocument();
    expect(screen.getByText(/Partial review/)).toBeInTheDocument();
    expect(screen.getAllByText('CSV export is limited to 10,000 rows.').length).toBeGreaterThan(0);
    expect(screen.getByText(/does not approve/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print/i })).toBeInTheDocument();
  });
});

describe('VersionCompare and ImpactBadge', () => {
  it('highlights only changed fields', () => {
    const comparison = { from: { version: 1, createdAt: null }, to: { version: 3, createdAt: null, current: true }, changedCount: 1, changes: [
      { field: 'knownLimitations', label: 'Known Limitations', before: '10,000 rows', after: '25,000 rows', changed: true },
      { field: 'bugFixes', label: 'Bug Fixes', before: 'a', after: 'a', changed: false }] };
    render(<VersionCompare comparison={comparison} />);
    expect(screen.getByText('1 field changed')).toBeInTheDocument();
    expect(screen.getByText('25,000 rows')).toBeInTheDocument();
    expect(screen.getByText('Unchanged')).toBeInTheDocument();
  });
  it('labels impact levels', () => {
    render(<ImpactBadge level="high" />);
    expect(screen.getByText('High impact')).toBeInTheDocument();
  });
});
