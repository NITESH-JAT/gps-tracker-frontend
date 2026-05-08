import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { loginWithEmail, registerWithEmail, saveTokenLocally } from '../services/authService';

export default function AuthScreen() {
  const login = useAppStore((state) => state.login);

  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    let res;

    if (isLoginMode) {
      res = await loginWithEmail(email, password);
    } else {
      res = await registerWithEmail(email, password, name);
    }

    setIsLoading(false);

    if (res.success) {
      await saveTokenLocally(res.token);
      login(res.user, res.token);
    } else {
      Alert.alert('Authentication Failed', res.message || 'Something went wrong');
    }
  };

  return (
    <View className="flex-1 justify-center px-6 bg-gray-50">
      <View className="mb-10 items-center">
        <Text className="text-4xl font-extrabold text-blue-600 mb-2">RAaHI GPS</Text>
        <Text className="text-gray-500 text-center">
          {isLoginMode ? 'Welcome back. Sign in to continue.' : 'Create an account to start tracking.'}
        </Text>
      </View>

      <View className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        {!isLoginMode && (
          <TextInput
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 mb-4 text-gray-800"
          />
        )}

        <TextInput
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 mb-4 text-gray-800"
        />

        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 mb-6 text-gray-800"
        />

        <TouchableOpacity
          onPress={handleAuth}
          disabled={isLoading}
          className={`w-full py-4 rounded-xl items-center shadow-sm ${isLoading ? 'bg-blue-400' : 'bg-blue-600'}`}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-lg">
              {isLoginMode ? 'Login' : 'Create Account'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setIsLoginMode(!isLoginMode)}
          className="mt-6 items-center"
        >
          <Text className="text-blue-600 font-medium">
            {isLoginMode ? "Don't have an account? Sign up" : "Already have an account? Login"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}