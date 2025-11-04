import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in environment');
  process.exit(1);
}

const supabase = createClient(url, key);

(async () => {
  try {
    // simple health query: list one table name from public schema
    const { data: tables, error: tablesError } = await supabase
      .rpc('pg_catalog', {});

    // Not all accounts allow direct RPC to pg_catalog, fallback to selecting from users
    const { data, error } = await supabase
      .from('users')
      .select('id,email')
      .limit(1);

    if (error) {
      console.error('Query error:', error);
      process.exit(2);
    }

    console.log('Supabase query succeeded. Sample row:', data);
    process.exit(0);
  } catch (err) {
    console.error('Unexpected error connecting to Supabase:', err.message || err);
    process.exit(3);
  }
})();
