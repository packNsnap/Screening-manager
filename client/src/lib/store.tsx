import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  useScreenings, 
  useCountries, 
  useVerifiers,
  useCreateScreening,
  useUpdateScreening,
  useDeleteScreening,
  useBulkCreateScreenings,
  useBulkUpdateScreenings,
  useCreateCountry,
  useUpdateCountry,
  useDeleteCountry,
  useCreateVerifier,
  useUpdateVerifier,
  useDeleteVerifier,
  useUpdateVerificationStatus,
  type Screening,
  type Country,
  type Verifier
} from './hooks';
import { useToast } from '@/hooks/use-toast';

interface AppContextType {
  screenings: Screening[];
  countries: Country[];
  verifiers: Verifier[];
  user: string | null;
  login: (username: string) => void;
  logout: () => void;
  addScreening: (screening: any) => Promise<void>;
  updateScreeningStatus: (id: string, status: 'Open' | 'Closed', additionalFees?: number, dateClosed?: string) => Promise<void>;
  addCountry: (country: any) => Promise<void>;
  updateCountryPrice: (countryName: string, newPrice: number) => Promise<void>;
  deleteCountry: (countryName: string) => Promise<void>;
  reopenScreening: (id: string) => Promise<void>;
  updateVerifier: (id: string, verifier: string) => Promise<void>;
  addVerifier: (verifier: any) => Promise<void>;
  updateVerifierInfo: (id: string, name: string, countries: string[]) => Promise<void>;
  deleteVerifier: (id: string) => Promise<void>;
  importScreenings: (data: any[]) => Promise<void>;
  importClosing: (data: any[]) => Promise<void>;
  updateScreeningFees: (id: string, initialPrice: number, additionalFees: number) => Promise<void>;
  bulkAssignVerifier: (screeningIds: string[], verifierId: string) => Promise<number>;
  updateScreeningVerificationStatus: (id: number, status: string | null) => Promise<void>;
  cancelScreening: (id: string) => Promise<void>;
  deleteScreening: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  
  const { data: screenings = [] } = useScreenings();
  const { data: countries = [] } = useCountries();
  const { data: verifiers = [] } = useVerifiers();

  const createScreeningMutation = useCreateScreening();
  const updateScreeningMutation = useUpdateScreening();
  const deleteScreeningMutation = useDeleteScreening();
  const bulkCreateScreeningsMutation = useBulkCreateScreenings();
  const bulkUpdateScreeningsMutation = useBulkUpdateScreenings();
  
  const createCountryMutation = useCreateCountry();
  const updateCountryMutation = useUpdateCountry();
  const deleteCountryMutation = useDeleteCountry();
  
  const createVerifierMutation = useCreateVerifier();
  const updateVerifierMutation = useUpdateVerifier();
  const deleteVerifierMutation = useDeleteVerifier();
  const updateVerificationStatusMutation = useUpdateVerificationStatus();

  useEffect(() => {
    const storedUser = localStorage.getItem('plexus_user');
    if (storedUser) setUser(storedUser);
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('plexus_user', user);
    } else {
      localStorage.removeItem('plexus_user');
    }
  }, [user]);

  const login = (username: string) => setUser(username);
  const logout = () => setUser(null);

  const addScreening = async (data: any) => {
    // Generate numeric screening ID
    const screening_id = Math.floor(1000000 + Math.random() * 9000000).toString();
    const countryData = countries.find(c => c.country === data.country);
    
    await createScreeningMutation.mutateAsync({
      screening_id,
      country: data.country,
      service: data.service,
      applicant_name: data.applicant_name,
      date_submitted: data.date_submitted,
      initial_price: String(countryData?.price || data.initial_price),
      additional_fees: "0",
      status: "Open"
    });
  };

  const updateScreeningStatus = async (id: string, status: 'Open' | 'Closed', additionalFees: number = 0, dateClosed?: string) => {
    const screening = screenings.find(s => s.id === id);
    if (!screening) return;

    await updateScreeningMutation.mutateAsync({
      id: parseInt(id),
      data: {
        status,
        additional_fees: String(additionalFees),
        date_closed: status === 'Closed' ? (dateClosed || new Date().toISOString().split('T')[0]) : null
      }
    });
  };

  const addCountry = async (country: any) => {
    await createCountryMutation.mutateAsync({
      country: country.country,
      price: String(country.price)
    });
  };

  const updateCountryPrice = async (countryName: string, newPrice: number) => {
    const country = countries.find(c => c.country === countryName);
    if (!country) return;

    await updateCountryMutation.mutateAsync({
      id: parseInt(country.id),
      data: { price: String(newPrice) }
    });
  };

  const deleteCountry = async (countryName: string) => {
    const country = countries.find(c => c.country === countryName);
    if (!country) return;

    await deleteCountryMutation.mutateAsync(parseInt(country.id));
  };

  const reopenScreening = async (id: string) => {
    await updateScreeningMutation.mutateAsync({
      id: parseInt(id),
      data: {
        status: "Open",
        date_closed: null
      }
    });
  };

  const updateVerifier = async (id: string, verifierName: string) => {
    await updateScreeningMutation.mutateAsync({
      id: parseInt(id),
      data: { verifier: verifierName || null }
    });
  };

  const addVerifier = async (verifier: any) => {
    await createVerifierMutation.mutateAsync({
      name: verifier.name,
      countries: verifier.countries
    });
  };

  const updateVerifierInfo = async (id: string, name: string, countriesList: string[]) => {
    await updateVerifierMutation.mutateAsync({
      id: parseInt(id),
      data: { name, countries: countriesList }
    });
  };

  const deleteVerifier = async (id: string) => {
    await deleteVerifierMutation.mutateAsync(parseInt(id));
  };

  const importScreenings = async (data: any[]) => {
    const validRows = data.filter(row => 
      row['Screening ID'] && row['Country'] && row['Service'] && row['Applicant Name']
    );
    
    const newScreenings = validRows.map(row => {
      const countryData = countries.find(c => c.country === String(row['Country']).trim());
      return {
        screening_id: String(row['Screening ID']).trim(),
        country: String(row['Country']).trim(),
        service: String(row['Service']).trim(),
        applicant_name: String(row['Applicant Name']).trim(),
        date_submitted: row['Date Submitted'] || new Date().toISOString().split('T')[0],
        initial_price: String(countryData?.price || 0),
        additional_fees: "0",
        status: "Open"
      };
    });

    await bulkCreateScreeningsMutation.mutateAsync(newScreenings);
  };

  const importClosing = async (data: any[]) => {
    const validRows = data.filter(row => row['Screening ID'] && row['Date Closed']);
    const updates = validRows.map(row => ({
      screening_id: String(row['Screening ID']).trim(),
      date_closed: row['Date Closed'],
      additional_fees: row['Additional Fees'] || "0"
    }));

    await bulkUpdateScreeningsMutation.mutateAsync(updates);
  };

  const updateScreeningFees = async (id: string, initialPrice: number, additionalFees: number) => {
    await updateScreeningMutation.mutateAsync({
      id: parseInt(id),
      data: {
        initial_price: String(initialPrice),
        additional_fees: String(additionalFees)
      }
    });
  };

  const bulkAssignVerifier = async (screeningIds: string[], verifierName: string): Promise<number> => {
    let assignedCount = 0;
    for (const id of screeningIds) {
      const screening = screenings.find(s => s.id === id);
      if (screening) {
        await updateScreeningMutation.mutateAsync({
          id: parseInt(id),
          data: { verifier: verifierName }
        });
        assignedCount++;
      }
    }
    return assignedCount;
  };

  const updateScreeningVerificationStatus = async (id: number, status: string | null): Promise<void> => {
    await updateVerificationStatusMutation.mutateAsync({ id, status });
  };

  const cancelScreening = async (id: string): Promise<void> => {
    await updateScreeningMutation.mutateAsync({
      id: parseInt(id),
      data: {
        status: "Cancelled",
        initial_price: "0",
        additional_fees: "0",
        total_fee: "0"
      }
    });
  };

  const deleteScreeningRecord = async (id: string): Promise<void> => {
    await deleteScreeningMutation.mutateAsync(parseInt(id));
  };

  return (
    <AppContext.Provider value={{
      screenings, countries, verifiers, user,
      login, logout, addScreening, updateScreeningStatus,
      addCountry, updateCountryPrice, deleteCountry, reopenScreening, updateVerifier, addVerifier, updateVerifierInfo, deleteVerifier, importScreenings, importClosing, updateScreeningFees, bulkAssignVerifier, updateScreeningVerificationStatus, cancelScreening, deleteScreening: deleteScreeningRecord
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
