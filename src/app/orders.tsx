
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../context/cart-context';

export default function OrdersScreen() {
  const { orders } = useCart();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Orders 📋</Text>
        <Text style={styles.subtitle}>Track your campus food orders.</Text>

        {orders.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emoji}>🍱</Text>
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptyText}>
              Your confirmed demo orders will appear here.
            </Text>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.orderId}>{order.id}</Text>
                <Text style={styles.status}>{order.status}</Text>
              </View>

              {order.items.map((item) => (
                <Text key={item.id} style={styles.item}>
                  {item.emoji} {item.name} × {item.quantity}
                </Text>
              ))}

              <View style={styles.divider} />
              <Text style={styles.detail}>📍 {order.pickupLocation}</Text>
              <Text style={styles.detail}>🕒 {order.pickupTime}</Text>
              <Text style={styles.total}>Total: ₹{order.total}</Text>
              <Text style={styles.date}>{order.date}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 19, paddingBottom: 30 },
  title: { fontSize: 26, fontWeight: '900', color: '#202124' },
  subtitle: { fontSize: 12, color: '#777777', marginTop: 5 },
  empty: { alignItems: 'center', paddingTop: 100 },
  emoji: { fontSize: 65 },
  emptyTitle: { fontSize: 19, fontWeight: '900', marginTop: 15, color: '#202124' },
  emptyText: { fontSize: 12, color: '#777777', marginTop: 7, textAlign: 'center' },
  card: {
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 15,
    padding: 15,
    marginTop: 20,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { color: '#202124', fontWeight: '900', fontSize: 13 },
  status: { color: '#168447', fontSize: 11, fontWeight: '900' },
  item: { color: '#444444', fontSize: 12, marginTop: 12 },
  divider: { height: 1, backgroundColor: '#EEEEEE', marginVertical: 12 },
  detail: { color: '#555555', fontSize: 11, marginTop: 6 },
  total: { color: '#FC8019', fontWeight: '900', fontSize: 15, marginTop: 13 },
  date: { color: '#999999', fontSize: 10, marginTop: 8 },
});
