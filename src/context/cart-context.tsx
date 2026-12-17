
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from 'react';

export type FoodItem = {
  id: string;
  name: string;
  restaurant: string;
  category: string;
  price: number;
  emoji: string;
  imageUrl: string;
};

export type CartItem = FoodItem & {
  quantity: number;
};

export type PlacedOrder = {
  id: string;
  items: CartItem[];
  total: number;
  pickupLocation: string;
  pickupTime: string;
  status: string;
  date: string;
};

export type UserLocation = {
  latitude: number;
  longitude: number;
  address: string;
};

type CartContextType = {
  cart: CartItem[];
  orders: PlacedOrder[];
  addToCart: (item: FoodItem) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  getQuantity: (id: string) => number;
  placeOrder: (location: string, time: string) => void;
  cartCount: number;
  cartTotal: number;
  userLocation: UserLocation | null;
  setUserLocation: (location: UserLocation | null) => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const foodItems: FoodItem[] = [
  {
    id: '1',
    name: 'Classic Veg Burger',
    restaurant: 'Campus Cafe',
    category: 'Burger',
    price: 89,
    emoji: '🍔',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700',
  },
  {
    id: '2',
    name: 'Veg Loaded Pizza',
    restaurant: 'Pizza Corner',
    category: 'Pizza',
    price: 149,
    emoji: '🍕',
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700',
  },
  {
    id: '3',
    name: 'Chicken Dum Biryani',
    restaurant: 'Andhra Spice',
    category: 'Biryani',
    price: 179,
    emoji: '🍛',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700',
  },
  {
    id: '4',
    name: 'Masala Dosa',
    restaurant: 'South Food Hub',
    category: 'South Indian',
    price: 69,
    emoji: '🥞',
    imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700',
  },
  {
    id: '5',
    name: 'Fresh Fruit Smoothie',
    restaurant: 'Juice Junction',
    category: 'Drinks',
    price: 79,
    emoji: '🥤',
    imageUrl: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=700',
  },
  {
    id: '6',
    name: 'French Fries',
    restaurant: 'Campus Cafe',
    category: 'Snacks',
    price: 59,
    emoji: '🍟',
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700',
  },
];

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<PlacedOrder[]>([]);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);

  const addToCart = (item: FoodItem) => {
    setCart((previous) => {
      const existing = previous.find((food) => food.id === item.id);

      if (existing) {
        return previous.map((food) =>
          food.id === item.id
            ? { ...food, quantity: food.quantity + 1 }
            : food
        );
      }

      return [...previous, { ...item, quantity: 1 }];
    });
  };

  const increaseQuantity = (id: string) => {
    setCart((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (id: string) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const getQuantity = (id: string) =>
    cart.find((item) => item.id === id)?.quantity ?? 0;

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const placeOrder = (location: string, time: string) => {
    if (cart.length === 0) return;

    const newOrder: PlacedOrder = {
      id: `ORD${Date.now().toString().slice(-7)}`,
      items: cart.map((item) => ({ ...item })),
      total: cartTotal,
      pickupLocation: location,
      pickupTime: time,
      status: 'Order Placed',
      date: new Date().toLocaleString(),
    };

    setOrders((previous) => [newOrder, ...previous]);
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        orders,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        getQuantity,
        placeOrder,
        cartCount,
        cartTotal,
        userLocation,
        setUserLocation,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
