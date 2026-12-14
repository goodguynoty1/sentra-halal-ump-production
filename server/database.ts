// Professional Pass-Through (Barrel) File for backward compatibility.
// All actual business logic has been moved to /server/lib and /server/models folders.

export { connectDB, dbService, isMongoActive, isMongoEnabled } from './lib/db';
export { seedDatabase } from './lib/seed';

// Re-exporting interfaces cleanly
export type { IUser } from './models/User';
export type { INews } from './models/News';
export type { ITraining, IBatch } from './models/Training';
export type { IRegistration } from './models/Registration';
export type { IContact } from './models/Contact';
export type { IStaff } from './models/Staff';
export type { IGalleryItem } from './models/Gallery';
