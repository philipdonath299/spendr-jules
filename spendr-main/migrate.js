import { sql } from './src/lib/db';
import fs from 'fs';

async function run() {
  const schema = fs.readFileSync('./schema.sql', 'utf8');
  const commands = schema.split(';').filter(c => c.trim().length > 0);
  
  for (const cmd of commands) {
    try {
      console.log('Executing:', cmd.substring(0, 50) + '...');
      await sql([cmd] as any);
    } catch (e) {
      console.error('Error executing command:', e);
    }
  }
  console.log('Done');
}

run();
