import { render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios');

beforeEach(() => {
  localStorage.clear();
  axios.get.mockResolvedValue({ data: [] });
});

test('renders login title', () => {
  render(<App />);
  const linkElement = screen.getByText(/almoxarifado fabrica/i);
  expect(linkElement).toBeInTheDocument();
});

test('shows inventory content after login', async () => {
  localStorage.setItem('token', 'fake-token');

  render(<App />);

  expect(screen.getByText(/novo produto/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/buscar/i)).toBeInTheDocument();
  await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(2));
});
