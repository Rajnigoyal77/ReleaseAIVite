import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { vi, test, expect } from 'vitest';
import VersionHistoryPage from '../pages/VersionHistoryPage.jsx';
import { ReleaseProvider } from '../context/ReleaseContext.jsx';
import { api } from '../services/api.js';

test('compares any two versions, not only against the current one', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({
    name: 'Demo', version: 3, updatedAt: new Date().toISOString(),
    versions: [1, 2].map((version) => ({ version, createdAt: new Date().toISOString(), changedFields: [] })),
  });
  const compare = vi.spyOn(api, 'compare').mockImplementation(async (id, from, to) => ({
    from: { version: from, createdAt: new Date().toISOString() }, to: { version: to }, changes: [], changedCount: 0,
  }));
  render(
    <ReleaseProvider>
      <MemoryRouter initialEntries={['/history/abc']}>
        <Routes><Route path="/history/:id" element={<VersionHistoryPage />} /></Routes>
      </MemoryRouter>
    </ReleaseProvider>
  );
  await userEvent.selectOptions(await screen.findByLabelText(/^compare version/i), '1');
  await userEvent.selectOptions(screen.getByLabelText(/^with version/i), '2');
  await waitFor(() => expect(compare).toHaveBeenLastCalledWith('abc', 1, 2));
});
