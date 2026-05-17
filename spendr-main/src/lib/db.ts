import { neon } from '@neondatabase/serverless';

export const sql = (strings: TemplateStringsArray, ...values: any[]) => {
  if (!process.env.DATABASE_URL) {
    // During build, just return an empty array or handle gracefully
    return Promise.resolve([]);
  }
  const client = neon(process.env.DATABASE_URL);
  return client(strings, ...values);
};
