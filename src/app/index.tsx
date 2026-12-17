
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { foodItems, useCart } from '../context/cart-context';

const SEARCH_RADIUS = 25000;

const OVERPASS_SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

// Food images mapped using food item IDs.
// This avoids depending on an imageUrl property in FoodItem.
const FOOD_IMAGES: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&auto=format&fit=crop&q=80',
  '2': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&auto=format&fit=crop&q=80',
  '3': 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700&auto=format&fit=crop&q=80',
  '4': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&auto=format&fit=crop&q=80',
  '5': 'https://images.unsplash.com/photo-1502741224143-90386d7f8c82?w=700&auto=format&fit=crop&q=80',
  '6': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700&auto=format&fit=crop&q=80',
};

type NearbyPlace = {
  id: number;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  distance: number;
};

const categories = [
  'All',
  'Biryani',
  'Burger',
  'Pizza',
  'South Indian',
  'Snacks',
  'Drinks',
];

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const radians = (value: number) => (value * Math.PI) / 180;

  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(lat1)) *
      Math.cos(radians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchPlaces(url: string, query: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error('Places server unavailable');
    }

    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export default function HomeScreen() {
  const router = useRouter();

  const {
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    getQuantity,
    cartCount,
    cartTotal,
    userLocation,
    setUserLocation,
  } = useCart();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [manualAddress, setManualAddress] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  const filteredFood = useMemo(() => {
    return foodItems.filter((item) => {
      const matchesSearch =
        `${item.name} ${item.restaurant} ${item.category}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' ||
        item.category === selectedCategory;

      const matchesVeg = !vegOnly || item.id !== '3';

      return matchesSearch && matchesCategory && matchesVeg;
    });
  }, [search, selectedCategory, vegOnly]);

  const findNearbyPlaces = async (
    latitude: number,
    longitude: number
  ) => {
    setSearchingPlaces(true);
    setHasSearched(false);
    setSearchError('');
    setNearbyPlaces([]);

    const query = `
      [out:json][timeout:90];
      (
        nwr(around:${SEARCH_RADIUS},${latitude},${longitude})["amenity"~"^(restaurant|food_court)$"];
      );
      out center tags;
    `;

    let successful = false;

    for (const server of OVERPASS_SERVERS) {
      try {
        const data = await fetchPlaces(server, query);
        const results: NearbyPlace[] = [];
        const seen = new Set<string>();

        for (const element of data.elements || []) {
          const lat = element.lat ?? element.center?.lat;
          const lon = element.lon ?? element.center?.lon;
          const tags = element.tags || {};
          const name = tags.name || tags['name:en'] || tags.brand;

          if (
            typeof lat !== 'number' ||
            typeof lon !== 'number' ||
            !name
          ) {
            continue;
          }

          const type =
            tags.amenity === 'food_court'
              ? 'Food Court'
              : tags.amenity === 'restaurant'
                ? 'Restaurant'
                : '';

          if (!type) continue;

          const distance = calculateDistance(
            latitude,
            longitude,
            lat,
            lon
          );

          if (distance > SEARCH_RADIUS) continue;

          const key = String(name)
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '');

          if (!key || seen.has(key)) continue;
          seen.add(key);

          results.push({
            id: element.id,
            name: String(name).trim(),
            type,
            latitude: lat,
            longitude: lon,
            distance,
          });
        }

        results.sort((a, b) => a.distance - b.distance);

        setNearbyPlaces(results);
        setHasSearched(true);
        successful = true;
        break;
      } catch (error) {
        console.log('Places server failed:', server, error);
      }
    }

    if (!successful) {
      setSearchError(
        'Unable to load restaurants right now. Please try again.'
      );
      setHasSearched(true);
    }

    setSearchingPlaces(false);
  };

  const useCurrentLocation = async () => {
    try {
      setLoadingLocation(true);

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert(
          'Permission required',
          'Please allow location access.'
        );
        return;
      }

      const enabled = await Location.hasServicesEnabledAsync();

      if (!enabled) {
        Alert.alert(
          'GPS is turned off',
          'Please turn on your phone location.'
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      let address = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

      try {
        const addresses = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (addresses.length > 0) {
          const place = addresses[0];

          address =
            [
              place.name,
              place.street,
              place.district,
              place.city,
              place.region,
            ]
              .filter(Boolean)
              .join(', ') || address;
        }
      } catch (error) {
        console.log('Reverse geocoding failed:', error);
      }

      setUserLocation({ latitude, longitude, address });
      setManualAddress(address);

      await findNearbyPlaces(latitude, longitude);
    } catch (error) {
      Alert.alert(
        'Location error',
        'Unable to detect your location.'
      );
    } finally {
      setLoadingLocation(false);
    }
  };

  const searchManualLocation = async () => {
    const address = manualAddress.trim();

    if (!address) {
      Alert.alert(
        'Enter location',
        'Please enter a city or area.'
      );
      return;
    }

    try {
      setLoadingLocation(true);

      let results = await Location.geocodeAsync(address);

      if (results.length === 0) {
        results = await Location.geocodeAsync(
          `${address}, India`
        );
      }

      if (results.length === 0) {
        Alert.alert(
          'Not found',
          'Please enter a more specific location.'
        );
        return;
      }

      const latitude = results[0].latitude;
      const longitude = results[0].longitude;

      setUserLocation({ latitude, longitude, address });

      await findNearbyPlaces(latitude, longitude);
    } catch (error) {
      Alert.alert(
        'Search failed',
        'Unable to find this location.'
      );
    } finally {
      setLoadingLocation(false);
    }
  };

  const formatDistance = (distance: number) =>
    distance < 1000
      ? `${Math.round(distance)} m`
      : `${(distance / 1000).toFixed(1)} km`;

  // Add the food item to the cart.
  const handleAdd = (item: (typeof foodItems)[number]) => {
    addToCart(item);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>Campus Connect</Text>
            <Text style={styles.tagline}>
              Good food. Great campus life.
            </Text>
            <Text style={styles.locationText}>
              📍 {userLocation?.address || 'Choose your location'}
            </Text>
          </View>

          <Pressable
            style={styles.cartButton}
            onPress={() => router.push('/cart')}
          >
            <Text style={styles.cartEmoji}>🛒</Text>
            <Text style={styles.cartNumber}>{cartCount}</Text>
          </Pressable>
        </View>

        {/* Food search */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔎</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search for food or restaurants"
            placeholderTextColor="#888"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Veg filter */}
        <Pressable
          style={[
            styles.vegFilter,
            vegOnly && styles.vegFilterActive,
          ]}
          onPress={() => setVegOnly(!vegOnly)}
        >
          <View style={styles.vegDot} />
          <Text style={styles.vegText}>
            {vegOnly ? 'Veg only: ON' : 'Veg only'}
          </Text>
          <Text style={styles.vegToggle}>
            {vegOnly ? '✓' : '○'}
          </Text>
        </Pressable>

        {/* Categories */}
        <Text style={styles.sectionTitle}>
          What's on your mind?
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {categories.map((category) => (
            <Pressable
              key={category}
              style={[
                styles.categoryChip,
                selectedCategory === category &&
                  styles.categorySelected,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category &&
                    styles.categoryTextSelected,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Popular food */}
        <Text style={styles.sectionTitle}>
          Popular food near you
        </Text>

        {filteredFood.length === 0 ? (
          <Text style={styles.emptyText}>
            No matching food found. Try another search.
          </Text>
        ) : (
          <View style={styles.foodGrid}>
            {filteredFood.map((item) => {
              const quantity = getQuantity(item.id);

              return (
                <View key={item.id} style={styles.foodCard}>
                  <Image
                    source={{ uri: FOOD_IMAGES[item.id] }}
                    style={styles.foodImage}
                    resizeMode="cover"
                  />

                  <View style={styles.foodInfo}>
                    <Text
                      style={styles.foodName}
                      numberOfLines={2}
                    >
                      {item.name}
                    </Text>

                    <Text
                      style={styles.foodRestaurant}
                      numberOfLines={1}
                    >
                      {item.restaurant}
                    </Text>

                    <View style={styles.foodBottom}>
                      <Text style={styles.foodPrice}>
                        ₹{item.price}
                      </Text>

                      {/* Quantity controls */}
                      {quantity === 0 ? (
                        <Pressable
                          style={styles.addButton}
                          onPress={() => handleAdd(item)}
                        >
                          <Text style={styles.addText}>
                            ADD +
                          </Text>
                        </Pressable>
                      ) : (
                        <View style={styles.quantityControl}>
                          <Pressable
                            style={styles.quantityButton}
                            onPress={() =>
                              decreaseQuantity(item.id)
                            }
                          >
                            <Text style={styles.quantitySymbol}>
                              −
                            </Text>
                          </Pressable>

                          <Text style={styles.quantityText}>
                            {quantity}
                          </Text>

                          <Pressable
                            style={styles.quantityButton}
                            onPress={() =>
                              increaseQuantity(item.id)
                            }
                          >
                            <Text style={styles.quantitySymbol}>
                              +
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Location search */}
        <View style={styles.locationCard}>
          <Text style={styles.sectionTitle}>
            Find restaurants near you
          </Text>

          <Text style={styles.radiusText}>
            Discover restaurants and food courts within 25 km of
            your selected location.
          </Text>

          <Pressable
            style={styles.gpsButton}
            onPress={useCurrentLocation}
            disabled={loadingLocation || searchingPlaces}
          >
            {loadingLocation ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                📍 Use My Current Location
              </Text>
            )}
          </Pressable>

          <TextInput
            style={styles.locationInput}
            placeholder="Enter city, area or address"
            placeholderTextColor="#888"
            value={manualAddress}
            onChangeText={setManualAddress}
          />

          <Pressable
            style={styles.searchLocationButton}
            onPress={searchManualLocation}
            disabled={loadingLocation || searchingPlaces}
          >
            <Text style={styles.buttonText}>
              Search Location
            </Text>
          </Pressable>
        </View>

        {/* Nearby restaurants */}
        <View style={styles.placesSection}>
          <View style={styles.placesHeading}>
            <Text style={styles.sectionTitle}>
              Nearby restaurants
            </Text>
            <Text style={styles.resultCount}>
              {nearbyPlaces.length} found
            </Text>
          </View>

          {searchingPlaces && (
            <ActivityIndicator
              size="large"
              color="#FC8019"
            />
          )}

          {!!searchError && (
            <Text style={styles.emptyText}>
              {searchError}
            </Text>
          )}

          {hasSearched &&
            !searchingPlaces &&
            !searchError &&
            nearbyPlaces.length === 0 && (
              <Text style={styles.emptyText}>
                No restaurants or food courts found within 25 km
                in the available map data.
              </Text>
            )}

          {nearbyPlaces.map((place) => (
            <View
              key={`${place.id}-${place.latitude}`}
              style={styles.placeCard}
            >
              <Text style={styles.placeEmoji}>
                {place.type === 'Food Court' ? '🍱' : '🍽️'}
              </Text>

              <View style={{ flex: 1 }}>
                <Text style={styles.placeName}>
                  {place.name}
                </Text>
                <Text style={styles.placeType}>
                  {place.type}
                </Text>
                <Text style={styles.placeDistance}>
                  📍 {formatDistance(place.distance)} away
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* View cart */}
        {cartCount > 0 && (
          <Pressable
            style={styles.viewCart}
            onPress={() => router.push('/cart')}
          >
            <Text style={styles.viewCartText}>
              View Cart ({cartCount}) · ₹{cartTotal}
            </Text>

            <Text style={styles.viewCartText}>
              VIEW →
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 52,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brand: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FC8019',
  },

  tagline: {
    color: '#777',
    fontSize: 12,
    marginTop: 3,
  },

  locationText: {
    color: '#444',
    fontSize: 12,
    marginTop: 10,
  },

  cartButton: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },

  cartEmoji: {
    fontSize: 22,
  },

  cartNumber: {
    color: '#FC8019',
    fontWeight: 'bold',
    marginLeft: 5,
  },

  searchBox: {
    marginHorizontal: 16,
    backgroundColor: '#FFF',
    borderRadius: 13,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },

  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: '#222',
    fontSize: 14,
  },

  vegFilter: {
    alignSelf: 'flex-start',
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },

  vegFilterActive: {
    borderColor: '#16843A',
    backgroundColor: '#EAF7ED',
  },

  vegDot: {
    width: 10,
    height: 10,
    borderWidth: 1.5,
    borderColor: '#16843A',
    marginRight: 7,
  },

  vegText: {
    color: '#333',
    fontSize: 12,
    fontWeight: '600',
  },

  vegToggle: {
    color: '#16843A',
    marginLeft: 9,
    fontWeight: 'bold',
  },

  sectionTitle: {
    color: '#222',
    fontSize: 19,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 23,
    marginBottom: 12,
  },

  categoryScroll: {
    paddingLeft: 16,
    maxHeight: 44,
  },

  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: '#FFF',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },

  categorySelected: {
    backgroundColor: '#FC8019',
    borderColor: '#FC8019',
  },

  categoryText: {
    color: '#555',
    fontSize: 12,
    fontWeight: '600',
  },

  categoryTextSelected: {
    color: '#FFF',
  },

  foodGrid: {
    paddingHorizontal: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  foodCard: {
    width: '48.5%',
    backgroundColor: '#FFF',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    elevation: 2,
  },

  foodImage: {
    width: '100%',
    height: 125,
    backgroundColor: '#EEEEEE',
  },

  foodInfo: {
    padding: 10,
  },

  foodName: {
    color: '#222',
    fontWeight: 'bold',
    fontSize: 13,
    minHeight: 34,
  },

  foodRestaurant: {
    color: '#888',
    fontSize: 11,
    marginTop: 4,
  },

  foodBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },

  foodPrice: {
    color: '#222',
    fontWeight: 'bold',
    fontSize: 14,
  },

  addButton: {
    borderWidth: 1,
    borderColor: '#FC8019',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    minWidth: 76,
    alignItems: 'center',
  },

  addText: {
    color: '#FC8019',
    fontWeight: 'bold',
    fontSize: 11,
  },

  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF1E5',
    borderWidth: 1,
    borderColor: '#FC8019',
    borderRadius: 7,
    minWidth: 92,
    height: 34,
  },

  quantityButton: {
    width: 29,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  quantitySymbol: {
    color: '#FC8019',
    fontSize: 20,
    fontWeight: 'bold',
  },

  quantityText: {
    color: '#FC8019',
    fontSize: 14,
    fontWeight: 'bold',
  },

  locationCard: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
  },

  radiusText: {
    color: '#777',
    fontSize: 13,
    lineHeight: 19,
    marginHorizontal: 16,
  },

  gpsButton: {
    backgroundColor: '#FC8019',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 14,
  },

  buttonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  locationInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 13,
    marginTop: 12,
    color: '#222',
  },

  searchLocationButton: {
    backgroundColor: '#222',
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
    marginTop: 9,
  },

  placesSection: {
    marginHorizontal: 16,
    marginBottom: 20,
  },

  placesHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  resultCount: {
    color: '#FC8019',
    fontWeight: 'bold',
    marginRight: 16,
  },

  placeCard: {
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 13,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },

  placeEmoji: {
    fontSize: 27,
    marginRight: 13,
  },

  placeName: {
    color: '#222',
    fontWeight: 'bold',
    fontSize: 14,
  },

  placeType: {
    color: '#777',
    fontSize: 12,
    marginTop: 3,
  },

  placeDistance: {
    color: '#FC8019',
    fontSize: 12,
    marginTop: 5,
  },

  emptyText: {
    backgroundColor: '#FFF',
    color: '#777',
    padding: 16,
    borderRadius: 12,
    lineHeight: 20,
    marginTop: 8,
  },

  viewCart: {
    backgroundColor: '#FC8019',
    marginHorizontal: 16,
    marginBottom: 25,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  viewCartText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});
