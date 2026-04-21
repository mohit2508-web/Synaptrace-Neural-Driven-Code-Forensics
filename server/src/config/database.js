import { createClient } from '@supabase/supabase-js';
import logger from '../utils/logger.js';

let supabase = null;
let mockIdCounter = 1;

const mockStorage = {
  users: new Map(),
  analyses: new Map()
};

export const initSupabase = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    logger.warn('Supabase credentials not found. Using mock storage.');
    return null;
  }

  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    logger.info('Supabase client initialized');
    return supabase;
  } catch (error) {
    logger.error(`Supabase Error: ${error.message}`);
    return null;
  }
};

export const getSupabase = () => supabase;
export const hasSupabase = () => Boolean(supabase?.from);
export const getMockStorage = () => mockStorage;
export const createMockId = (prefix) => `${prefix}_${Date.now()}_${mockIdCounter++}`;

const connectDB = async () => {
  const client = initSupabase();
  
  if (client) {
    try {
      const { error } = await client.from('users').select('id').limit(1);
      if (!error) {
        logger.info('Supabase connected successfully');
      } else {
        logger.warn(`Supabase test query failed: ${error.message}`);
      }
    } catch (err) {
      logger.warn(`Supabase connection test failed: ${err.message}`);
    }
  } else {
    logger.info('Using in-memory mock storage');
  }
  
  return client || {};
};

export default connectDB;
