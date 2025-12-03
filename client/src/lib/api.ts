import type { Screening, Country, Verifier, InsertScreening, InsertCountry, InsertVerifier } from "@shared/schema";

// Screenings API
export async function fetchScreenings(): Promise<Screening[]> {
  const response = await fetch('/api/screenings');
  if (!response.ok) throw new Error('Failed to fetch screenings');
  return response.json();
}

export async function createScreening(screening: InsertScreening): Promise<Screening> {
  const response = await fetch('/api/screenings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(screening)
  });
  if (!response.ok) throw new Error('Failed to create screening');
  return response.json();
}

export async function updateScreening(id: number, data: Partial<InsertScreening>): Promise<Screening> {
  const response = await fetch(`/api/screenings/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Failed to update screening');
  return response.json();
}

export async function deleteScreening(id: number): Promise<void> {
  const response = await fetch(`/api/screenings/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to delete screening');
}

export async function updateVerificationStatus(id: number, status: string | null): Promise<Screening> {
  const response = await fetch(`/api/screenings/${id}/verification`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verification_status: status })
  });
  if (!response.ok) throw new Error('Failed to update verification status');
  return response.json();
}

export async function bulkCreateScreenings(screenings: InsertScreening[]): Promise<Screening[]> {
  const response = await fetch('/api/screenings/bulk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(screenings)
  });
  if (!response.ok) throw new Error('Failed to bulk create screenings');
  return response.json();
}

export async function bulkUpdateScreenings(updates: any[]): Promise<Screening[]> {
  const response = await fetch('/api/screenings/bulk-update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  if (!response.ok) throw new Error('Failed to bulk update screenings');
  return response.json();
}

// Countries API
export async function fetchCountries(): Promise<Country[]> {
  const response = await fetch('/api/countries');
  if (!response.ok) throw new Error('Failed to fetch countries');
  return response.json();
}

export async function createCountry(country: InsertCountry): Promise<Country> {
  const response = await fetch('/api/countries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(country)
  });
  if (!response.ok) throw new Error('Failed to create country');
  return response.json();
}

export async function updateCountry(id: number, data: Partial<InsertCountry>): Promise<Country> {
  const response = await fetch(`/api/countries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Failed to update country');
  return response.json();
}

export async function deleteCountry(id: number): Promise<void> {
  const response = await fetch(`/api/countries/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to delete country');
}

// Verifiers API
export async function fetchVerifiers(): Promise<Verifier[]> {
  const response = await fetch('/api/verifiers');
  if (!response.ok) throw new Error('Failed to fetch verifiers');
  return response.json();
}

export async function createVerifier(verifier: InsertVerifier): Promise<Verifier> {
  const response = await fetch('/api/verifiers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(verifier)
  });
  if (!response.ok) throw new Error('Failed to create verifier');
  return response.json();
}

export async function updateVerifier(id: number, data: Partial<InsertVerifier>): Promise<Verifier> {
  const response = await fetch(`/api/verifiers/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Failed to update verifier');
  return response.json();
}

export async function deleteVerifier(id: number): Promise<void> {
  const response = await fetch(`/api/verifiers/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to delete verifier');
}
