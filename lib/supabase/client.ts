import { createBrowserClient as createBrowserClientBase } from '@supabase/ssr';
import { supabaseUrl, supabaseAnonKey } from './env';

export function createBrowserClient() {
  return createBrowserClientBase(supabaseUrl, supabaseAnonKey);
}
