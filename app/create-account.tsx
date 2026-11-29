import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Image, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function CreateAccountScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    if (!fullName.trim()) {
      Alert.alert('Error', 'Full name is required');
      return false;
    }
    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Enter a valid email address');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const onCreate = () => {
    if (validate()) {
      // Placeholder: account creation would go here.
      Alert.alert('Success', 'Account created (mock)');
      router.replace('/clear-explanation');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.brandContainer}>
        <Text style={styles.brand}>SIMPLIFIER</Text>
      </View>
      <Text style={styles.heading}>Create your account</Text>
      <Text style={styles.subheading}>Enter your details below to get started</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="John Doe"
          value={fullName}
          onChangeText={setFullName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="john@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={24} color="#0066FF" />
          </TouchableOpacity>
        </View>
        <Text style={styles.terms}>By creating an account you agree to our Terms of Service and Privacy Policy.</Text>
      </View>

      <Button title="Create Account" onPress={onCreate} loading={false} />

      <TouchableOpacity onPress={() => router.push('/login')} style={styles.signInLink}>
        <Text style={styles.signInText}>Already have an account? Sign in</Text>
      </TouchableOpacity>

      <View style={styles.socialContainer}>
        <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert('Info', 'Google sign‑in not implemented')}>
          <Ionicons name="logo-google" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert('Info', 'Apple sign‑in not implemented')}>
          <Ionicons name="logo-apple" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  brand: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0066FF',
  },
  heading: {
    fontSize: 28,
    fontWeight: '600',
    color: '#0A1F44',
    textAlign: 'center',
    marginBottom: 8,
  },
  subheading: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#0A1F44',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  terms: {
    marginTop: 8,
    fontSize: 12,
    color: '#777',
  },
  signInLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  signInText: {
    color: '#0066FF',
    fontSize: 14,
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
    gap: 20,
  },
  socialButton: {
    backgroundColor: '#0066FF',
    borderRadius: 6,
    padding: 10,
  },
});
