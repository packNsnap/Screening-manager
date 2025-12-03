import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Screening as DBScreening, Country as DBCountry, Verifier as DBVerifier } from '@shared/schema';
import * as api from './api';

// Frontend-compatible types (converting decimal to number, serial to string)
export interface Screening {
  id: string;
  screening_id: string;
  country: string;
  service: string;
  applicant_name: string;
  date_submitted: string;
  date_closed?: string | null;
  initial_price: number;
  additional_fees: number;
  total_fee: number;
  status: string;
  verifier?: string | null;
  verification_status?: string | null;
  created_at?: Date;
}

export interface Country {
  id: string;
  country: string;
  price: number;
}

export interface Verifier {
  id: string;
  name: string;
  countries: string[];
}

// Converters
function convertScreening(db: DBScreening): Screening {
  return {
    id: String(db.id),
    screening_id: db.screening_id,
    country: db.country,
    service: db.service,
    applicant_name: db.applicant_name,
    date_submitted: db.date_submitted,
    date_closed: db.date_closed || undefined,
    initial_price: parseFloat(db.initial_price),
    additional_fees: parseFloat(db.additional_fees),
    total_fee: parseFloat(db.total_fee),
    status: db.status,
    verifier: db.verifier || undefined,
    verification_status: db.verification_status || undefined,
    created_at: db.created_at
  };
}

function convertCountry(db: DBCountry): Country {
  return {
    id: String(db.id),
    country: db.country,
    price: parseFloat(db.price)
  };
}

function convertVerifier(db: DBVerifier): Verifier {
  return {
    id: String(db.id),
    name: db.name,
    countries: db.countries
  };
}

// Screening hooks
export function useScreenings() {
  return useQuery({
    queryKey: ['screenings'],
    queryFn: async () => {
      const data = await api.fetchScreenings();
      return data.map(convertScreening);
    },
    staleTime: 0,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true
  });
}

export function useCreateScreening() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createScreening,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings'] });
    }
  });
}

export function useUpdateScreening() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateScreening(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings'] });
    }
  });
}

export function useDeleteScreening() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteScreening,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings'] });
    }
  });
}

export function useUpdateVerificationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string | null }) => 
      api.updateVerificationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings'] });
      queryClient.refetchQueries({ queryKey: ['screenings'] });
    }
  });
}

export function useBulkCreateScreenings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.bulkCreateScreenings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings'] });
      queryClient.refetchQueries({ queryKey: ['screenings'] });
    },
    onError: (error) => {
      console.error('Bulk create screenings failed:', error);
      throw error;
    }
  });
}

export function useBulkUpdateScreenings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.bulkUpdateScreenings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['screenings'] });
    }
  });
}

// Country hooks
export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const data = await api.fetchCountries();
      return data.map(convertCountry);
    }
  });
}

export function useCreateCountry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createCountry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
    }
  });
}

export function useUpdateCountry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateCountry(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
    }
  });
}

export function useDeleteCountry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteCountry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
    }
  });
}

// Verifier hooks
export function useVerifiers() {
  return useQuery({
    queryKey: ['verifiers'],
    queryFn: async () => {
      const data = await api.fetchVerifiers();
      return data.map(convertVerifier);
    }
  });
}

export function useCreateVerifier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createVerifier,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verifiers'] });
    }
  });
}

export function useUpdateVerifier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.updateVerifier(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verifiers'] });
      queryClient.refetchQueries({ queryKey: ['verifiers'] });
    },
    onError: (error) => {
      console.error('Update verifier failed:', error);
      throw error;
    }
  });
}

export function useDeleteVerifier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteVerifier,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verifiers'] });
      queryClient.refetchQueries({ queryKey: ['verifiers'] });
    },
    onError: (error) => {
      console.error('Delete verifier failed:', error);
      throw error;
    }
  });
}
