import React from 'react';
import { render, screen } from '@testing-library/react-native';
import NewsPage from '../(tabs)/news'; 

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    t: (key: any) => key,
  }),
}));


describe('NewsPage component', () => {
  it('renders the prev and next buttons correctly', async () => {
    render(<NewsPage />);

    expect(screen.getByText('prev')).toBeTruthy();
    expect(screen.getByText('next')).toBeTruthy();
  });
});
