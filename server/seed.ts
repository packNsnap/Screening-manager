import { db } from "./db";
import { screenings, countries, verifiers } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Seed countries
  const countryData = [
    { country: 'United States', price: "45.00" },
    { country: 'United Kingdom', price: "55.00" },
    { country: 'Canada', price: "50.00" },
    { country: 'Australia', price: "60.00" },
    { country: 'Germany', price: "65.00" },
    { country: 'France', price: "65.00" },
    { country: 'Japan', price: "70.00" },
    { country: 'Singapore', price: "80.00" },
  ];

  await db.insert(countries).values(countryData).onConflictDoNothing();
  console.log("✓ Countries seeded");

  // Seed verifiers
  const verifierData = [
    { name: 'Sarah Johnson', countries: ['United States', 'Canada'] },
    { name: 'Mike Chen', countries: ['United Kingdom', 'Australia'] },
    { name: 'Emily Davis', countries: ['Germany', 'France'] },
    { name: 'Alex Rodriguez', countries: ['Japan', 'Singapore'] }
  ];

  await db.insert(verifiers).values(verifierData).onConflictDoNothing();
  console.log("✓ Verifiers seeded");

  // Seed sample screenings
  const screeningData = [
    {
      screening_id: '3922857',
      country: 'United States',
      service: 'Standard Background',
      applicant_name: 'John Doe',
      date_submitted: '2024-01-15',
      date_closed: '2024-01-18',
      initial_price: "45.00",
      additional_fees: "0",
      total_fee: "45.00",
      status: 'Closed',
      verifier: 'Sarah Johnson'
    },
    {
      screening_id: '2234567',
      country: 'United Kingdom',
      service: 'Criminal Record',
      applicant_name: 'Jane Smith',
      date_submitted: '2024-01-16',
      initial_price: "55.00",
      additional_fees: "0",
      total_fee: "55.00",
      status: 'Open',
      verifier: 'Mike Chen'
    },
    {
      screening_id: '1567890',
      country: 'Germany',
      service: 'Education Verify',
      applicant_name: 'Hans Gruber',
      date_submitted: '2024-01-20',
      date_closed: '2024-01-25',
      initial_price: "65.00",
      additional_fees: "15.00",
      total_fee: "80.00",
      status: 'Closed',
      verifier: 'Emily Davis'
    },
    {
      screening_id: '4556789',
      country: 'Singapore',
      service: 'Full Screen',
      applicant_name: 'Li Wei',
      date_submitted: '2024-02-01',
      initial_price: "80.00",
      additional_fees: "0",
      total_fee: "80.00",
      status: 'Open'
    },
    {
      screening_id: '5667890',
      country: 'Canada',
      service: 'Credit Check',
      applicant_name: 'Robert Paulson',
      date_submitted: '2024-02-05',
      date_closed: '2024-02-06',
      initial_price: "50.00",
      additional_fees: "0",
      total_fee: "50.00",
      status: 'Closed',
      verifier: 'Alex Rodriguez'
    }
  ];

  await db.insert(screenings).values(screeningData).onConflictDoNothing();
  console.log("✓ Screenings seeded");

  console.log("Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
