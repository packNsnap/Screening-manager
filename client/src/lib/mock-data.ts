export interface Screening {
  id: string;
  screening_id: string;
  country: string;
  service: string;
  applicant_name: string;
  date_submitted: string;
  initial_price: number;
  date_closed?: string;
  additional_fees: number;
  total_fee: number;
  status: 'Open' | 'Closed';
  verifier?: string;
}

export interface CountryPrice {
  country: string;
  price: number;
}

export interface Verifier {
  id: string;
  name: string;
  countries: string[];
}

export const MOCK_COUNTRIES: CountryPrice[] = [
  { country: 'United States', price: 45.00 },
  { country: 'United Kingdom', price: 55.00 },
  { country: 'Canada', price: 50.00 },
  { country: 'Australia', price: 60.00 },
  { country: 'Germany', price: 65.00 },
  { country: 'France', price: 65.00 },
  { country: 'Japan', price: 70.00 },
  { country: 'Singapore', price: 80.00 },
];

export const MOCK_SCREENINGS: Screening[] = [
  {
    id: '1',
    screening_id: 'SCR-2024-001',
    country: 'United States',
    service: 'Standard Background',
    applicant_name: 'John Doe',
    date_submitted: '2024-01-15',
    initial_price: 45.00,
    date_closed: '2024-01-18',
    additional_fees: 0,
    total_fee: 45.00,
    status: 'Closed',
    verifier: 'Sarah Johnson'
  },
  {
    id: '2',
    screening_id: 'SCR-2024-002',
    country: 'United Kingdom',
    service: 'Criminal Record',
    applicant_name: 'Jane Smith',
    date_submitted: '2024-01-16',
    initial_price: 55.00,
    date_closed: undefined,
    additional_fees: 0,
    total_fee: 55.00,
    status: 'Open',
    verifier: 'Mike Chen'
  },
  {
    id: '3',
    screening_id: 'SCR-2024-003',
    country: 'Germany',
    service: 'Education Verify',
    applicant_name: 'Hans Gruber',
    date_submitted: '2024-01-20',
    initial_price: 65.00,
    date_closed: '2024-01-25',
    additional_fees: 15.00,
    total_fee: 80.00,
    status: 'Closed',
    verifier: 'Emily Davis'
  },
  {
    id: '4',
    screening_id: 'SCR-2024-004',
    country: 'Singapore',
    service: 'Full Screen',
    applicant_name: 'Li Wei',
    date_submitted: '2024-02-01',
    initial_price: 80.00,
    date_closed: undefined,
    additional_fees: 0,
    total_fee: 80.00,
    status: 'Open'
  },
  {
    id: '5',
    screening_id: 'SCR-2024-005',
    country: 'Canada',
    service: 'Credit Check',
    applicant_name: 'Robert Paulson',
    date_submitted: '2024-02-05',
    initial_price: 50.00,
    date_closed: '2024-02-06',
    additional_fees: 0,
    total_fee: 50.00,
    status: 'Closed',
    verifier: 'Alex Rodriguez'
  }
];

export const MOCK_VERIFIERS: Verifier[] = [
  { id: '1', name: 'Sarah Johnson', countries: ['United States', 'Canada'] },
  { id: '2', name: 'Mike Chen', countries: ['United Kingdom', 'Australia'] },
  { id: '3', name: 'Emily Davis', countries: ['Germany', 'France'] },
  { id: '4', name: 'Alex Rodriguez', countries: ['Japan', 'Singapore'] }
];

// Simulating a simple store for the prototype
export const getScreenings = () => MOCK_SCREENINGS;
export const getCountries = () => MOCK_COUNTRIES;
