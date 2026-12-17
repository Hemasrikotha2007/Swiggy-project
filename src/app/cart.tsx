
import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useCart } from '../context/cart-context';

const locations = ['Main Gate', 'College Canteen', 'Hostel Block'];
const times = ['12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM'];

export default function CartScreen() {
  const {
    cart,
    cartTotal,
    cartCount,
    increaseQuantity,
    decreaseQuantity,
    placeOrder,
  } = useCart();

  const [location, setLocation] = useState('College Canteen');
  const [time, setTime] = useState('1:00 PM');

  const confirmOrder = () => {
    if (cart.length === 0) return;

    Alert.alert(
      'Confirm demo order',
      `Total: ₹${cartTotal}\nPickup: ${location}\nTime: ${time}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Place order',
          onPress: () => {
            placeOrder(location, time);
            Alert.alert('Order placed!', 'Your demo order was created successfully.', [
              {
                text: 'View orders',
                onPress: () => router.replace('/orders'),
              },
            ]);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Cart 🛍️</Text>
        <Text style={styles.subtitle}>
          {cartCount} item(s) in your cart
        </Text>

        {cart.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>
              Explore the menu and add your favourite food.
            </Text>
            <Pressable
              style={styles.primaryButton}
              onPress={() => router.push('/explore')}
            >
              <Text style={styles.primaryText}>Explore Food</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {cart.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <Text style={styles.itemEmoji}>{item.emoji}</Text>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemRestaurant}>{item.restaurant}</Text>
                  <Text style={styles.itemPrice}>
                    ₹{item.price * item.quantity}
                  </Text>
                </View>
                <View style={styles.quantity}>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() => decreaseQuantity(item.id)}
                  >
                    <Text style={styles.quantityText}>−</Text>
                  </Pressable>
                  <Text style={styles.quantityNumber}>{item.quantity}</Text>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() => increaseQuantity(item.id)}
                  >
                    <Text style={styles.quantityText}>+</Text>
                  </Pressable>
                </View>
              </View>
            ))}

            <Text style={styles.sectionTitle}>Pickup location</Text>
            {locations.map((item) => (
              <Pressable
                key={item}
                style={styles.choice}
                onPress={() => setLocation(item)}
              >
                <Text style={styles.choiceText}>📍 {item}</Text>
                <Text style={styles.radio}>
                  {location === item ? '🔘' : '⚪'}
                </Text>
              </Pressable>
            ))}

            <Text style={styles.sectionTitle}>Pickup time slot</Text>
            <View style={styles.timeGrid}>
              {times.map((item) => (
                <Pressable
                  key={item}
                  style={[
                    styles.timeChip,
                    time === item && styles.selectedTime,
                  ]}
                  onPress={() => setTime(item)}
                >
                  <Text
                    style={[
                      styles.timeText,
                      time === item && styles.selectedTimeText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.bill}>
              <Text style={styles.billTitle}>Bill details</Text>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Items ({cartCount})</Text>
                <Text style={styles.billValue}>₹{cartTotal}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Delivery fee</Text>
                <Text style={styles.billValue}>₹0</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.billRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>₹{cartTotal}</Text>
              </View>
            </View>

            <Pressable style={styles.primaryButton} onPress={confirmOrder}>
              <Text style={styles.primaryText}>Place Demo Order · ₹{cartTotal}</Text>
            </Pressable>
            <Text style={styles.disclaimer}>
              Prototype only. No payment will be collected.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 19, paddingBottom: 35 },
  title: { fontSize: 26, fontWeight: '900', color: '#202124' },
  subtitle: { fontSize: 12, color: '#777777', marginTop: 5, marginBottom: 20 },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 65,
  },
  emptyEmoji: { fontSize: 65 },
  emptyTitle: { fontSize: 19, fontWeight: '900', marginTop: 15, color: '#202124' },
  emptyText: { fontSize: 12, color: '#777777', marginTop: 7, textAlign: 'center' },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  itemEmoji: { fontSize: 35, marginRight: 12 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: '900', color: '#202124' },
  itemRestaurant: { fontSize: 10, color: '#888888', marginTop: 4 },
  itemPrice: { fontSize: 13, fontWeight: '900', marginTop: 5, color: '#202124' },
  quantity: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  quantityButton: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: '#FC8019',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: { color: '#FC8019', fontWeight: '900', fontSize: 17 },
  quantityNumber: { fontWeight: '900', color: '#202124' },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#202124',
    marginTop: 22,
    marginBottom: 12,
  },
  choice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 11,
    marginBottom: 8,
  },
  choiceText: { fontSize: 12, color: '#333333', fontWeight: '600' },
  radio: { fontSize: 15 },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  timeChip: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 9,
    padding: 11,
  },
  selectedTime: { backgroundColor: '#FFF0E3', borderColor: '#FC8019' },
  timeText: { fontSize: 11, color: '#555555', fontWeight: '700' },
  selectedTimeText: { color: '#FC8019' },
  bill: {
    backgroundColor: '#F8F8F8',
    borderRadius: 13,
    padding: 15,
    marginTop: 23,
  },
  billTitle: { fontSize: 15, fontWeight: '900', color: '#202124', marginBottom: 13 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
  billLabel: { fontSize: 12, color: '#777777' },
  billValue: { fontSize: 12, color: '#333333', fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#DDDDDD', marginVertical: 8 },
  totalLabel: { fontSize: 14, fontWeight: '900', color: '#202124' },
  totalValue: { fontSize: 16, fontWeight: '900', color: '#FC8019' },
  primaryButton: {
    backgroundColor: '#FC8019',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  disclaimer: { color: '#888888', textAlign: 'center', fontSize: 10, marginTop: 10 },
});
