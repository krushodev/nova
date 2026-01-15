import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';

dotenv.config({ path: `${import.meta.dir}/../../.env` });

const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (value === undefined) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
};

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: requireEnv('DB_HOST'),
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: requireEnv('DB_USER'),
  password: requireEnv('DB_PASS'),
  database: requireEnv('DB_NAME'),
  synchronize: true, // only for dev
  logging: false,
  entities: [`${import.meta.dir}/../domain/entities/**/*.{ts,js}`],
  subscribers: [],
  migrations: []
});

export const initDB = async () => {
  try {
    await AppDataSource.initialize();
    console.log('DB connected');
  } catch (error) {
    console.error('DB connection error:', error);
    process.exit(1);
  }
};
