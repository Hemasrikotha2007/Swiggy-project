
import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useCart } from '../context/cart-context';

export default function ProfileScreen() {
  const { orders, cartCount } = useCart();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Profile 👤</Text>
        <Text style={styles.subtitle}>Your Campus Connect account</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>S</Text>
          </View>
          <Text style={styles.studentName}>Student User</Text>
          <Text style={styles.studentEmail}>student@college.edu</Text>
          <Text style={styles.demoLabel}>DEMO STUDENT ACCOUNT</Text>
        </View>

        <Text style={styles.sectionTitle}>Account overview</Text>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{orders.length}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{cartCount}</Text>
            <Text style={styles.statLabel}>Cart items</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick links</Text>

        <Pressable style={styles.link} onPress={() => router.push('/orders')}>
          <Text style={styles.linkText}>📋  My Orders</Text>
          <Text style={styles.arrow}>›</Text>
        </Pressable>

        <Pressable style={styles.link} onPress={() => router.push('/cart')}>
          <Text style={styles.linkText}>🛍️  My Cart</Text>
          <Text style={styles.arrow}>›</Text>
        </Pressable>

        <Pressable style={styles.link} onPress={() => router.push('/explore')}>
          <Text style={styles.linkText}>🍽️  Explore Food</Text>
          <Text style={styles.arrow}>›</Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>Campus Connect</Text>
          <Text style={styles.footerText}>A student-focused food ordering prototype.</Text>
          <Text style={styles.footerText}>Demo version · No real transactions</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 19, paddingBottom: 35 },
  title: { fontSize: 26, fontWeight: '900', color: '#202124' },
  subtitle: { color: '#777777', fontSize: 12, marginTop: 5 },
  profileCard: {
    alignItems: 'center',
    backgroundColor: '#FFF5EC',
    borderRadius: 18,
    padding: 25,
    marginTop: 24,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#FC8019',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 32, fontWeight: '900' },
  studentName: { fontSize: 19, fontWeight: '900', color: '#202124', marginTop: 12 },
  studentEmail: { fontSize: 12, color: '#777777', marginTop: 5 },
  demoLabel: {
    color: '#FC8019',
    fontSize: 9,
    fontWeight: '900',
    marginTop: 13,
    letterSpacing: 1,
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#202124', marginTop: 25, marginBottom: 12 },
  stats: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    borderRadius: 13,
    padding: 18,
    alignItems: 'center',
  },
  statNumber: { color: '#FC8019', fontSize: 24, fontWeight: '900' },
  statLabel: { color: '#777777', fontSize: 11, marginTop: 5 },
  link: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    padding: 16,
    marginBottom: 9,
  },
  linkText: { color: '#333333', fontSize: 13, fontWeight: '700' },
  arrow: { fontSize: 22, color: '#FC8019' },
  footer: { alignItems: 'center', marginTop: 35 },
  footerTitle: { color: '#FC8019', fontWeight: '900', fontSize: 15 },
  footerText: { color: '#999999', fontSize: 10, marginTop: 6 },
});
