import { db } from "./db";
import { 
  type User, 
  type InsertUser,
  type Screening,
  type InsertScreening,
  type Country,
  type InsertCountry,
  type Verifier,
  type InsertVerifier,
  users,
  screenings,
  countries,
  verifiers
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword(id: number, newPassword: string): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  updateVerificationStatus(id: number, status: string | null): Promise<Screening | undefined>;
  getAllScreenings(): Promise<Screening[]>;
  getScreening(id: number): Promise<Screening | undefined>;
  getScreeningByScreeningId(screeningId: string): Promise<Screening | undefined>;
  createScreening(screening: InsertScreening): Promise<Screening>;
  updateScreening(id: number, screening: Partial<InsertScreening>): Promise<Screening | undefined>;
  deleteScreening(id: number): Promise<boolean>;
  bulkCreateScreenings(screeningList: InsertScreening[]): Promise<Screening[]>;
  getAllCountries(): Promise<Country[]>;
  getCountry(id: number): Promise<Country | undefined>;
  getCountryByName(country: string): Promise<Country | undefined>;
  createCountry(country: InsertCountry): Promise<Country>;
  updateCountry(id: number, country: Partial<InsertCountry>): Promise<Country | undefined>;
  deleteCountry(id: number): Promise<boolean>;
  getAllVerifiers(): Promise<Verifier[]>;
  getVerifier(id: number): Promise<Verifier | undefined>;
  createVerifier(verifier: InsertVerifier): Promise<Verifier>;
  updateVerifier(id: number, verifier: Partial<InsertVerifier>): Promise<Verifier | undefined>;
  deleteVerifier(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserPassword(id: number, newPassword: string): Promise<User | undefined> {
    const [user] = await db.update(users)
      .set({ password: newPassword })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async updateVerificationStatus(id: number, status: string | null): Promise<Screening | undefined> {
    const [updated] = await db.update(screenings)
      .set({ verification_status: status })
      .where(eq(screenings.id, id))
      .returning();
    return updated;
  }

  async getAllScreenings(): Promise<Screening[]> {
    return await db.select().from(screenings).orderBy(desc(screenings.created_at));
  }

  async getScreening(id: number): Promise<Screening | undefined> {
    const [screening] = await db.select().from(screenings).where(eq(screenings.id, id));
    return screening;
  }

  async getScreeningByScreeningId(screeningId: string): Promise<Screening | undefined> {
    const [screening] = await db.select().from(screenings).where(eq(screenings.screening_id, screeningId));
    return screening;
  }

  async createScreening(screening: InsertScreening): Promise<Screening> {
    const initialPrice = screening.initial_price || "0";
    const additionalFees = screening.additional_fees || "0";
    const totalFee = (parseFloat(initialPrice) + parseFloat(additionalFees)).toFixed(2);
    const [newScreening] = await db.insert(screenings).values({
      ...screening,
      total_fee: totalFee
    }).returning();
    return newScreening;
  }

  async updateScreening(id: number, screening: Partial<InsertScreening>): Promise<Screening | undefined> {
    const existing = await this.getScreening(id);
    if (!existing) return undefined;
    
    const initialPrice = screening.initial_price ? parseFloat(screening.initial_price) : parseFloat(existing.initial_price);
    const additionalFees = screening.additional_fees !== undefined ? parseFloat(screening.additional_fees) : parseFloat(existing.additional_fees);
    const totalFee = (initialPrice + additionalFees).toFixed(2);
    
    const [updated] = await db.update(screenings)
      .set({ ...screening, total_fee: totalFee })
      .where(eq(screenings.id, id))
      .returning();
    return updated;
  }

  async deleteScreening(id: number): Promise<boolean> {
    const result = await db.delete(screenings).where(eq(screenings.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async bulkCreateScreenings(screeningList: InsertScreening[]): Promise<Screening[]> {
    const screeningsWithTotals = screeningList.map(s => {
      const initialPrice = s.initial_price || "0";
      const additionalFees = s.additional_fees || "0";
      return {
        ...s,
        total_fee: (parseFloat(initialPrice) + parseFloat(additionalFees)).toFixed(2)
      };
    });
    // Use onConflictDoNothing to skip duplicate screening_ids
    return await db.insert(screenings).values(screeningsWithTotals).onConflictDoNothing({ target: screenings.screening_id }).returning();
  }

  async getAllCountries(): Promise<Country[]> {
    return await db.select().from(countries);
  }

  async getCountry(id: number): Promise<Country | undefined> {
    const [country] = await db.select().from(countries).where(eq(countries.id, id));
    return country;
  }

  async getCountryByName(countryName: string): Promise<Country | undefined> {
    const [country] = await db.select().from(countries).where(eq(countries.country, countryName));
    return country;
  }

  async createCountry(country: InsertCountry): Promise<Country> {
    const [newCountry] = await db.insert(countries).values(country).returning();
    return newCountry;
  }

  async updateCountry(id: number, country: Partial<InsertCountry>): Promise<Country | undefined> {
    const [updated] = await db.update(countries)
      .set(country)
      .where(eq(countries.id, id))
      .returning();
    return updated;
  }

  async deleteCountry(id: number): Promise<boolean> {
    const result = await db.delete(countries).where(eq(countries.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getAllVerifiers(): Promise<Verifier[]> {
    return await db.select().from(verifiers);
  }

  async getVerifier(id: number): Promise<Verifier | undefined> {
    const [verifier] = await db.select().from(verifiers).where(eq(verifiers.id, id));
    return verifier;
  }

  async createVerifier(verifier: InsertVerifier): Promise<Verifier> {
    const [newVerifier] = await db.insert(verifiers).values(verifier).returning();
    return newVerifier;
  }

  async updateVerifier(id: number, verifier: Partial<InsertVerifier>): Promise<Verifier | undefined> {
    const [updated] = await db.update(verifiers)
      .set(verifier)
      .where(eq(verifiers.id, id))
      .returning();
    return updated;
  }

  async deleteVerifier(id: number): Promise<boolean> {
    const result = await db.delete(verifiers).where(eq(verifiers.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }
}

export const storage = new DatabaseStorage();
