import * as SecureStore from 'expo-secure-store';
import { BASE_URL } from '../utils/apiConfig';

const TOKEN_KEY = 'gps_user_jwt';

export const saveTokenLocally = async (token) => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

export const getTokenLocally = async () => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

export const deleteTokenLocally = async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};

// Login
export const loginWithEmail = async (email, password) => {
  try {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};

// Register
export const registerWithEmail = async (email, password, name) => {
  try {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Network error' };
  }
};