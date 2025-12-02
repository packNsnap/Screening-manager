import React, { createContext, useContext, useState, useEffect } from 'react';
import { CountryPrice, Screening, MOCK_COUNTRIES, MOCK_SCREENINGS, Verifier, MOCK_VERIFIERS } from './mock-data';

interface AppState {
  screenings: Screening[];
  countries: CountryPrice[];
  verifiers: Verifier[];
  user: string | null;
}

interface AppContextType extends AppState {
  login: (username: string) => void;
  logout: () => void;
  addScreening: (screening: Omit<Screening, 'id' | 'total_fee' | 'additional_fees' | 'status'>) => void;
  updateScreeningStatus: (id: string, status: 'Open' | 'Closed', additionalFees?: number) => void;
  addCountry: (country: CountryPrice) => void;
  updateCountryPrice: (countryName: string, newPrice: number) => void;
  deleteCountry: (countryName: string) => void;
  reopenScreening: (id: string) => void;
  updateVerifier: (id: string, verifier: string) => void;
  addVerifier: (verifier: Verifier) => void;
  updateVerifierInfo: (id: string, name: string, countries: string[]) => void;
  deleteVerifier: (id: string) => void;
  importScreenings: (data: any[]) => void; // Simplified type for bulk import
  importClosing: (data: any[]) => void;
  updateScreeningFees: (id: string, initialPrice: number, additionalFees: number) => void;
  bulkAssignVerifier: (screeningIds: string[], verifierId: string) => number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [screenings, setScreenings] = useState<Screening[]>(MOCK_SCREENINGS);
  const [countries, setCountries] = useState<CountryPrice[]>(MOCK_COUNTRIES);
  const [verifiers, setVerifiers] = useState<Verifier[]>(MOCK_VERIFIERS);
  const [user, setUser] = useState<string | null>(null);

  // Persist to localStorage for "session" feeling during prototype
  useEffect(() => {
    const storedScreenings = localStorage.getItem('plexus_screenings');
    const storedCountries = localStorage.getItem('plexus_countries');
    const storedVerifiers = localStorage.getItem('plexus_verifiers');
    const storedUser = localStorage.getItem('plexus_user');
    if (storedScreenings) setScreenings(JSON.parse(storedScreenings));
    if (storedCountries) setCountries(JSON.parse(storedCountries));
    if (storedVerifiers) setVerifiers(JSON.parse(storedVerifiers));
    if (storedUser) setUser(storedUser);
  }, []);

  useEffect(() => {
    localStorage.setItem('plexus_screenings', JSON.stringify(screenings));
  }, [screenings]);

  useEffect(() => {
    localStorage.setItem('plexus_countries', JSON.stringify(countries));
  }, [countries]);

  useEffect(() => {
    localStorage.setItem('plexus_verifiers', JSON.stringify(verifiers));
  }, [verifiers]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('plexus_user', user);
    } else {
      localStorage.removeItem('plexus_user');
    }
  }, [user]);

  const login = (username: string) => setUser(username);
  const logout = () => setUser(null);

  const addScreening = (data: Omit<Screening, 'id' | 'total_fee' | 'additional_fees' | 'status'>) => {
    const newScreening: Screening = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      additional_fees: 0,
      total_fee: data.initial_price,
      status: 'Open'
    };
    setScreenings(prev => [newScreening, ...prev]);
  };

  const updateScreeningStatus = (id: string, status: 'Open' | 'Closed', additionalFees: number = 0, dateClosed?: string) => {
    setScreenings(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          status,
          additional_fees: additionalFees,
          total_fee: s.initial_price + additionalFees,
          date_closed: status === 'Closed' ? (dateClosed || new Date().toISOString().split('T')[0]) : undefined
        };
      }
      return s;
    }));
  };

  const addCountry = (country: CountryPrice) => {
    setCountries(prev => {
      if (prev.find(c => c.country === country.country)) return prev;
      return [...prev, country];
    });
  };

  const updateCountryPrice = (countryName: string, newPrice: number) => {
    setCountries(prev => prev.map(c => c.country === countryName ? { ...c, price: newPrice } : c));
  };

  const deleteCountry = (countryName: string) => {
    setCountries(prev => prev.filter(c => c.country !== countryName));
  };

  const reopenScreening = (id: string) => {
    setScreenings(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          status: 'Open',
          date_closed: undefined
        };
      }
      return s;
    }));
  };

  const updateVerifier = (id: string, verifier: string) => {
    setScreenings(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          verifier: verifier || undefined
        };
      }
      return s;
    }));
  };

  const addVerifier = (verifier: Verifier) => {
    setVerifiers(prev => [...prev, verifier]);
  };

  const updateVerifierInfo = (id: string, name: string, countries: string[]) => {
    setVerifiers(prev => prev.map(v => v.id === id ? { ...v, name, countries } : v));
  };

  const deleteVerifier = (id: string) => {
    setVerifiers(prev => prev.filter(v => v.id !== id));
    setScreenings(prev => prev.map(s => s.verifier === id ? { ...s, verifier: undefined } : s));
  };

  const importScreenings = (data: any[]) => {
    // Basic mapping logic simulating the bulk upload
    const newScreenings = data.map(row => ({
      id: Math.random().toString(36).substr(2, 9),
      screening_id: row['Screening ID'] || `SCR-${Math.floor(Math.random()*10000)}`,
      country: row['Country'],
      service: row['Service'],
      applicant_name: row['Applicant Name'],
      date_submitted: row['Date Submitted'] || new Date().toISOString().split('T')[0],
      initial_price: countries.find(c => c.country === row['Country'])?.price || 0,
      additional_fees: 0,
      total_fee: countries.find(c => c.country === row['Country'])?.price || 0,
      status: 'Open' as const
    }));
    setScreenings(prev => [...newScreenings, ...prev]);
  };

  const importClosing = (data: any[]) => {
    setScreenings(prev => {
      const next = [...prev];
      data.forEach(row => {
        const index = next.findIndex(s => s.screening_id === String(row['Screening ID']));
        if (index !== -1) {
          const newAdditionalFees = parseFloat(row['Additional Fees'] || '0');
          const existingAdditionalFees = next[index].additional_fees || 0;
          const totalAdditionalFees = existingAdditionalFees + newAdditionalFees;
          next[index] = {
            ...next[index],
            status: 'Closed',
            date_closed: row['Date Closed'],
            additional_fees: totalAdditionalFees,
            total_fee: next[index].initial_price + totalAdditionalFees
          };
        }
      });
      return next;
    });
  };

  const updateScreeningFees = (id: string, initialPrice: number, additionalFees: number) => {
    setScreenings(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          initial_price: initialPrice,
          additional_fees: additionalFees,
          total_fee: initialPrice + additionalFees
        };
      }
      return s;
    }));
  };

  const bulkAssignVerifier = (screeningIds: string[], verifierId: string): number => {
    // Count matches before updating - support both screening_id and internal id
    let assignedCount = 0;
    const updated = screenings.map(s => {
      if (screeningIds.includes(s.screening_id) || screeningIds.includes(s.id)) {
        assignedCount++;
        return {
          ...s,
          verifier: verifierId
        };
      }
      return s;
    });
    setScreenings(updated);
    return assignedCount;
  };

  return (
    <AppContext.Provider value={{
      screenings, countries, verifiers, user,
      login, logout, addScreening, updateScreeningStatus,
      addCountry, updateCountryPrice, deleteCountry, reopenScreening, updateVerifier, addVerifier, updateVerifierInfo, deleteVerifier, importScreenings, importClosing, updateScreeningFees, bulkAssignVerifier
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
