
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CartProvider, useCart } from '../context/cart-context';
import LoginScreen from './login';

const PHONE_KEY = 'campus_connect_phone';

function AppNavigation() {
  const { cartCount } = useCart();

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#FC8019',
          tabBarInactiveTintColor: '#999999',
          tabBarStyle: {
            height: 68,
            paddingTop: 7,
            paddingBottom: 8,
            backgroundColor: '#FFFFFF',
            borderTopColor: '#EEEEEE',
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>🏠</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Explore',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>🔎</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="cart"
          options={{
            title: cartCount > 0 ? `Cart (${cartCount})` : 'Cart',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>🛍️</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="orders"
          options={{
            title: 'Orders',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>📋</Text>
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>👤</Text>
            ),
          }}
        />
        <Tabs.Screen name="login" options={{ href: null }} />
      </Tabs>
    </>
  );
}

function AppContent() {
  const [phone, setPhone] = useState<string | null>(null);
  const [checkingLogin, setCheckingLogin] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const savedPhone = await AsyncStorage.getItem(PHONE_KEY);
        setPhone(savedPhone);
      } catch (error) {
        console.log('Login check failed:', error);
      } finally {
        setCheckingLogin(false);
      }
    };

    checkLogin();
  }, []);

  const handleLogin = async (mobileNumber: string) => {
    await AsyncStorage.setItem(PHONE_KEY, mobileNumber);
    setPhone(mobileNumber);
  };

  if (checkingLogin) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#FC8019" />
        <Text style={{ marginTop: 12, color: '#666666' }}>Loading Campus Connect...</Text>
      </View>
    );
  }

  if (!phone) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <AppNavigation />;
}

export default function RootLayout() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
