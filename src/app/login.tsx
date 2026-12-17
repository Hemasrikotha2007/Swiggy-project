
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';

type LoginScreenProps = {
  onLogin: (phone: string) => Promise<void>;
};

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const continueLogin = async () => {
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanPhone.length !== 10) {
      Alert.alert('Invalid number', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setLoading(true);
      await onLogin(cleanPhone);
    } catch (error) {
      Alert.alert('Login failed', 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>🍽️</Text>
        </View>

        <Text style={styles.logo}>Campus Connect</Text>
        <Text style={styles.tagline}>Good food. Great campus life.</Text>

        <View style={styles.form}>
          <Text style={styles.heading}>Welcome!</Text>
          <Text style={styles.description}>
            Enter your mobile number to continue
          </Text>

          <View style={styles.phoneInput}>
            <Text style={styles.countryCode}>🇮🇳 +91</Text>
            <View style={styles.inputDivider} />
            <TextInput
              style={styles.input}
              placeholder="10-digit mobile number"
              placeholderTextColor="#999999"
              keyboardType="number-pad"
              maxLength={10}
              value={phone}
              onChangeText={(value) => setPhone(value.replace(/\D/g, ''))}
            />
          </View>

          <Pressable
            style={[styles.button, loading && styles.disabledButton]}
            onPress={continueLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Please wait...' : 'Continue'}
            </Text>
          </Pressable>

          <Text style={styles.note}>
            Prototype login · No OTP required
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F2',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    width: '100%',
    alignItems: 'center',
  },
  logoCircle: {
    width: 85,
    height: 85,
    borderRadius: 25,
    backgroundColor: '#FFE7D2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  logoEmoji: {
    fontSize: 43,
  },
  logo: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#FC8019',
  },
  tagline: {
    fontSize: 14,
    color: '#777777',
    marginTop: 6,
  },
  form: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    marginTop: 40,
    elevation: 3,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#222222',
  },
  description: {
    color: '#777777',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 23,
  },
  phoneInput: {
    height: 55,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  countryCode: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
  },
  inputDivider: {
    width: 1,
    height: 25,
    backgroundColor: '#DDDDDD',
    marginHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#222222',
  },
  button: {
    backgroundColor: '#FC8019',
    height: 53,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  note: {
    textAlign: 'center',
    fontSize: 11,
    color: '#999999',
    marginTop: 16,
  },
});
