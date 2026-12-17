
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { foodItems, useCart } from '../context/cart-context';

const categories = [
  'All',
  'Burger',
  'Pizza',
  'Biryani',
  'South Indian',
  'Drinks',
  'Snacks',
];

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ category?: string }>();

  const [category, setCategory] = useState(params.category || 'All');
  const [search, setSearch] = useState('');

  const {
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    getQuantity,
  } = useCart();

  const filtered = foodItems.filter((item) => {
    const matchesCategory =
      category === 'All' || item.category === category;

    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.restaurant.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Explore Food 🍽️</Text>

        <Text style={styles.subtitle}>
          Find something delicious today.
        </Text>

        <TextInput
          style={styles.search}
          placeholder="Search food or restaurant..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#999999"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {categories.map((item) => (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              style={[
                styles.chip,
                category === item && styles.selectedChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  category === item && styles.selectedChipText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.resultTitle}>
          {filtered.length} food item(s) available
        </Text>

        {filtered.map((item) => {
          const quantity = getQuantity(item.id);

          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.emojiBox}>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>

                <Text style={styles.restaurant}>
                  {item.restaurant}
                </Text>

                <Text style={styles.price}>
                  ₹{item.price}
                </Text>
              </View>

              <View style={styles.quantityControls}>
                {quantity === 0 ? (
                  <Pressable
                    style={styles.addButton}
                    onPress={() => addToCart(item)}
                  >
                    <Text style={styles.addText}>ADD +</Text>
                  </Pressable>
                ) : (
                  <View style={styles.quantityRow}>
                    <Pressable
                      style={styles.quantityButton}
                      onPress={() => decreaseQuantity(item.id)}
                    >
                      <Text style={styles.quantityText}>−</Text>
                    </Pressable>

                    <Text style={styles.quantityNumber}>
                      {quantity}
                    </Text>

                    <Pressable
                      style={styles.quantityButton}
                      onPress={() => increaseQuantity(item.id)}
                    >
                      <Text style={styles.quantityText}>+</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          );
        })}

        {filtered.length === 0 && (
          <Text style={styles.empty}>
            No matching food found.
          </Text>
        )}

        <Pressable
          style={styles.cartLink}
          onPress={() => router.push('/cart')}
        >
          <Text style={styles.cartLinkText}>
            Go to Cart →
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  content: {
    padding: 19,
    paddingBottom: 30,
  },

  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#202124',
  },

  subtitle: {
    color: '#777777',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 20,
  },

  search: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    fontSize: 13,
    marginBottom: 17,
    color: '#202124',
  },

  categoryScroll: {
    flexGrow: 0,
  },

  chip: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginRight: 8,
  },

  selectedChip: {
    backgroundColor: '#FC8019',
    borderColor: '#FC8019',
  },

  chipText: {
    color: '#555555',
    fontSize: 11,
    fontWeight: '700',
  },

  selectedChipText: {
    color: '#FFFFFF',
  },

  resultTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#202124',
    marginTop: 23,
    marginBottom: 13,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 15,
    marginBottom: 12,
    gap: 11,
  },

  emojiBox: {
    width: 65,
    height: 65,
    borderRadius: 13,
    backgroundColor: '#FFF2E7',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emoji: {
    fontSize: 35,
  },

  info: {
    flex: 1,
  },

  name: {
    fontSize: 13,
    fontWeight: '900',
    color: '#202124',
  },

  restaurant: {
    color: '#888888',
    fontSize: 10,
    marginTop: 4,
  },

  price: {
    color: '#202124',
    fontWeight: '900',
    marginTop: 5,
  },

  quantityControls: {
    minWidth: 95,
    alignItems: 'center',
  },

  addButton: {
    borderWidth: 1,
    borderColor: '#FC8019',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  addText: {
    color: '#FC8019',
    fontWeight: '900',
    fontSize: 11,
  },

  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#FC8019',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },

  quantityButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  quantityText: {
    color: '#FC8019',
    fontSize: 18,
    fontWeight: '900',
  },

  quantityNumber: {
    color: '#202124',
    fontSize: 13,
    fontWeight: '900',
  },

  empty: {
    textAlign: 'center',
    color: '#777777',
    marginTop: 35,
  },

  cartLink: {
    backgroundColor: '#252525',
    padding: 15,
    borderRadius: 12,
    marginTop: 18,
    alignItems: 'center',
  },

  cartLinkText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
});
