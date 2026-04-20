import React from 'react';
import { render } from '@testing-library/react-native';
import Forums from '../(tabs)/forums'; 


describe('forums component', () => {
  it('renders the text correctly', () => {
    const { getByText } = render(<Forums />);
    expect(getByText('Forums SoonTM')).toBeTruthy();
  });
});