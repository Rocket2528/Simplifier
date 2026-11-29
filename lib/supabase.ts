import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://junbxvkrmcjuojzzlwwl.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '<YOUR_ANON_KEY>';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce',
    detectSessionInUrl: true,
    storage: AsyncStorage,
  },
});

export const persistSession = async (session: any, remember: boolean) => {
  if (remember) {
    await SecureStore.setItemAsync('auth_session', JSON.stringify(session));
  } else {
    await SecureStore.deleteItemAsync('auth_session');
  }
};