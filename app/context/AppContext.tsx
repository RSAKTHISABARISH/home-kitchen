'use client';
import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Lang } from '../lib/translations';
import { CartItem, MenuItem, Order, Feedback, defaultMenuItems, defaultAdminSettings, AdminSettings, User } from '../lib/data';

interface AppContextType {
  lang: Lang; setLang: (l: Lang) => void;
  cart: CartItem[]; addToCart: (item: MenuItem) => void; removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void; clearCart: () => void;
  cartTotal: number; cartCount: number;
  orders: Order[]; addOrder: (o: Order) => void; updateOrderStatus: (id: string, status: Order['status']) => void;
  menuItems: MenuItem[]; updateMenuItem: (id: string, updates: Partial<MenuItem>) => void; addMenuItem: (item: Partial<MenuItem>) => Promise<void>;
  adminSettings: AdminSettings; updateAdminSettings: (s: Partial<AdminSettings>) => void;
  activeTab: string; setActiveTab: (t: string) => void;
  showCart: boolean; setShowCart: (v: boolean) => void;
  showCheckout: boolean; setShowCheckout: (v: boolean) => void;
  currentUser: User | null; 
  login: (name: string, phone: string) => Promise<{success: boolean; error?: string}>; 
  register: (name: string, phone: string) => Promise<{success: boolean; error?: string}>; 
  logout: () => void;
  isAdmin: boolean; setIsAdmin: (v: boolean) => void;
  notification: string | null; showNotification: (msg: string) => void;
  feedbacks: Feedback[]; addFeedback: (f: Feedback) => void;
  pendingFeedbackOrderId: string | null; setPendingFeedbackOrderId: (id: string | null) => void;
  userCount: number; incrementUserCount: () => void;
  isLoading: boolean;
}

// DB row → app type converters
function rowToOrder(r: Record<string, unknown>): Order {
  return {
    id: r.id as string,
    items: r.items as CartItem[],
    customerName: r.customer_name as string,
    customerPhone: r.customer_phone as string,
    paymentMethod: r.payment_method as Order['paymentMethod'],
    status: r.status as Order['status'],
    orderType: r.order_type as Order['orderType'],
    scheduledDate: r.scheduled_date as string | undefined,
    scheduledSlot: r.scheduled_slot as Order['scheduledSlot'],
    totalAmount: r.total_amount as number,
    createdAt: r.created_at as string,
    address: r.address as string | undefined,
    notes: r.notes as string | undefined,
    feedbackRating: r.feedback_rating as number | undefined,
    feedbackComment: r.feedback_comment as string | undefined,
  };
}
function rowToMenuItem(r: Record<string, unknown>): MenuItem {
  return {
    id: r.id as string, nameKey: r.name_key as string, price: r.price as number,
    category: r.category as MenuItem['category'], isVeg: r.is_veg as boolean,
    isAvailable: r.is_available as boolean, isPopular: r.is_popular as boolean,
    dailyLimit: r.daily_limit as number, soldCount: r.sold_count as number,
    emoji: r.emoji as string, descriptionEn: r.description_en as string,
    descriptionTa: r.description_ta as string, timeAvailable: r.time_available as MenuItem['timeAvailable'],
  };
}
function rowToFeedback(r: Record<string, unknown>): Feedback {
  return {
    orderId: r.order_id as string, customerName: r.customer_name as string,
    rating: r.rating as number, comment: r.comment as string,
    createdAt: r.created_at as string,
  };
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(defaultMenuItems);
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(defaultAdminSettings);
  const [activeTab, setActiveTab] = useState('home');
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [pendingFeedbackOrderId, setPendingFeedbackOrderId] = useState<string | null>(null);
  const [userCount, setUserCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const initializedRef = useRef(false);

  // ── INIT ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    loadAll();

    const channel = supabase.channel('vr-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (p) => {
        const o = rowToOrder(p.new as Record<string, unknown>);
        setOrders(prev => prev.find(x => x.id === o.id) ? prev : [o, ...prev]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (p) => {
        const o = rowToOrder(p.new as Record<string, unknown>);
        setOrders(prev => prev.map(x => x.id === o.id ? o : x));
        if (o.status === 'completed') setPendingFeedbackOrderId(o.id);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'feedbacks' }, (p) => {
        const f = rowToFeedback(p.new as Record<string, unknown>);
        setFeedbacks(prev => prev.find(x => x.orderId === f.orderId && x.createdAt === f.createdAt) ? prev : [f, ...prev]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function loadAll() {
    setIsLoading(true);
    
    // Load local auth
    const stored = localStorage.getItem('vr_user');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        setCurrentUser(u);
        setIsAdmin(u.role === 'admin');
      } catch(e){}
    }

    try {
      const [{ data: items }, { data: ords }, { data: fbs }, { data: settings }] = await Promise.all([
        supabase.from('menu_items').select('*'),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('feedbacks').select('*').order('created_at', { ascending: false }),
        supabase.from('app_settings').select('*').eq('id', 1).single(),
      ]);
      if (items && items.length > 0) setMenuItems(items.map(rowToMenuItem));
      if (ords) setOrders(ords.map(rowToOrder));
      if (fbs) setFeedbacks(fbs.map(rowToFeedback));
      if (settings) {
        setAdminSettings({
          maxOrdersPerDay: settings.max_orders_per_day,
          todayOrderCount: settings.today_order_count,
          cutoffTime: settings.cutoff_time,
          isOpen: settings.is_open,
          sundayOpen: settings.sunday_open,
        });
        setUserCount(settings.user_count ?? 0);
      }
    } catch (e) { console.error('Load error:', e); }
    setIsLoading(false);
  }

  // ── AUTH ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (name: string, phone: string) => {
    try {
      // Hardcoded Admin Login — trim whitespace to be safe
      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();

      if (trimmedName.toLowerCase() === 'admin' && trimmedPhone === '9999999999') {
        const adminUser: User = { id: 'admin-000', name: 'Admin', phone: '9999999999', role: 'admin' };
        setCurrentUser(adminUser);
        setIsAdmin(true);
        localStorage.setItem('vr_user', JSON.stringify(adminUser));
        return { success: true };
      }

      // Check if user exists
      const { data, error } = await supabase.from('vr_users').select('*').eq('name', trimmedName).eq('phone', trimmedPhone).single();
      
      if (error || !data) {
        return { success: false, error: lang === 'ta' ? 'தவறான விவரங்கள்' : 'Invalid credentials' };
      }
      
      const user: User = { id: data.id, name: data.name, phone: data.phone, role: data.role };
      setCurrentUser(user);
      setIsAdmin(user.role === 'admin');
      localStorage.setItem('vr_user', JSON.stringify(user));
      return { success: true };
    } catch (e) {
      console.error(e);
      return { success: false, error: 'Server error' };
    }
  }, [lang]);

  const register = useCallback(async (name: string, phone: string) => {
    try {
      // Check if name is taken
      const { data } = await supabase.from('vr_users').select('id').eq('name', name).maybeSingle();
      if (data) {
        return { success: false, error: lang === 'ta' ? 'இந்த பெயர் ஏற்கனவே உள்ளது' : 'Username already taken' };
      }

      const newUser = { id: crypto.randomUUID(), name, phone, role: 'user' };
      const { error: insertErr } = await supabase.from('vr_users').insert(newUser);
      
      if (insertErr) {
        console.error('Registration failed:', insertErr);
        if (insertErr.message && insertErr.message.includes('schema cache')) {
          return { success: false, error: 'Database table missing or permissions denied. Please run the exact SQL script provided!' };
        }
        return { success: false, error: `Registration failed: ${insertErr.message || JSON.stringify(insertErr)}` };
      }
      
      setCurrentUser(newUser as User);
      setIsAdmin(false);
      localStorage.setItem('vr_user', JSON.stringify(newUser));
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Server error' };
    }
  }, [lang]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setIsAdmin(false);
    localStorage.removeItem('vr_user');
    setActiveTab('home');
  }, []);

  // ── HELPERS ───────────────────────────────────────────────────────────────
  const showNotification = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const addToCart = useCallback((item: MenuItem) => {
    setCart(prev => {
      const ex = prev.find(c => c.menuItem.id === item.id);
      if (ex) return prev.map(c => c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  }, []);
  const removeFromCart = useCallback((id: string) => setCart(prev => prev.filter(c => c.menuItem.id !== id)), []);
  const updateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) { removeFromCart(id); return; }
    setCart(prev => prev.map(c => c.menuItem.id === id ? { ...c, quantity: qty } : c));
  }, [removeFromCart]);
  const clearCart = useCallback(() => setCart([]), []);
  const cartTotal = cart.reduce((s, c) => s + c.menuItem.price * c.quantity, 0);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);

  // ── ORDERS ────────────────────────────────────────────────────────────────
  const addOrder = useCallback(async (o: Order) => {
    setOrders(prev => [o, ...prev]);
    setAdminSettings(prev => ({ ...prev, todayOrderCount: prev.todayOrderCount + 1 }));
    await supabase.from('orders').insert({
      id: o.id, items: o.items, customer_name: o.customerName, customer_phone: o.customerPhone,
      payment_method: o.paymentMethod, status: o.status, order_type: o.orderType,
      scheduled_date: o.scheduledDate ?? null, scheduled_slot: o.scheduledSlot ?? null,
      total_amount: o.totalAmount, created_at: o.createdAt,
      address: o.address ?? null, notes: o.notes ?? null,
    });
    await supabase.from('app_settings').update({ today_order_count: adminSettings.todayOrderCount + 1 }).eq('id', 1);
  }, [adminSettings.todayOrderCount]);

  const updateOrderStatus = useCallback(async (id: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    if (status === 'completed') setPendingFeedbackOrderId(id);
    await supabase.from('orders').update({ status }).eq('id', id);
  }, []);

  // ── MENU ──────────────────────────────────────────────────────────────────
  const updateMenuItem = useCallback(async (id: string, updates: Partial<MenuItem>) => {
    setMenuItems(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    const dbUpdates: Record<string, unknown> = {};
    if (updates.price !== undefined) dbUpdates.price = updates.price;
    if (updates.dailyLimit !== undefined) dbUpdates.daily_limit = updates.dailyLimit;
    if (updates.isAvailable !== undefined) dbUpdates.is_available = updates.isAvailable;
    if (updates.isPopular !== undefined) dbUpdates.is_popular = updates.isPopular;
    if (Object.keys(dbUpdates).length > 0) await supabase.from('menu_items').update(dbUpdates).eq('id', id);
  }, []);

  const addMenuItem = useCallback(async (item: Partial<MenuItem>) => {
    const newItem: MenuItem = {
      id: item.id || crypto.randomUUID(),
      nameKey: item.nameKey || 'New Item',
      price: item.price || 0,
      category: item.category || 'rice',
      isVeg: item.isVeg ?? true,
      isAvailable: item.isAvailable ?? true,
      isPopular: item.isPopular ?? false,
      dailyLimit: item.dailyLimit || 50,
      soldCount: 0,
      emoji: item.emoji || '🍽️',
      descriptionEn: item.descriptionEn || item.nameKey || '',
      descriptionTa: item.descriptionTa || item.nameKey || '',
      timeAvailable: item.timeAvailable || 'all',
    };
    
    setMenuItems(prev => [...prev, newItem]);
    
    const dbItem = {
      id: newItem.id,
      name_key: newItem.nameKey,
      price: newItem.price,
      category: newItem.category,
      is_veg: newItem.isVeg,
      is_available: newItem.isAvailable,
      is_popular: newItem.isPopular,
      daily_limit: newItem.dailyLimit,
      sold_count: newItem.soldCount,
      emoji: newItem.emoji,
      description_en: newItem.descriptionEn,
      description_ta: newItem.descriptionTa,
      time_available: newItem.timeAvailable,
    };
    await supabase.from('menu_items').insert(dbItem);
  }, []);

  // ── SETTINGS ──────────────────────────────────────────────────────────────
  const updateAdminSettings = useCallback(async (s: Partial<AdminSettings>) => {
    setAdminSettings(prev => ({ ...prev, ...s }));
    const dbUpdates: Record<string, unknown> = {};
    if (s.maxOrdersPerDay !== undefined) dbUpdates.max_orders_per_day = s.maxOrdersPerDay;
    if (s.todayOrderCount !== undefined) dbUpdates.today_order_count = s.todayOrderCount;
    if (s.cutoffTime !== undefined) dbUpdates.cutoff_time = s.cutoffTime;
    if (s.isOpen !== undefined) dbUpdates.is_open = s.isOpen;
    if (s.sundayOpen !== undefined) dbUpdates.sunday_open = s.sundayOpen;
    if (Object.keys(dbUpdates).length > 0) await supabase.from('app_settings').update(dbUpdates).eq('id', 1);
  }, []);

  // ── FEEDBACK ──────────────────────────────────────────────────────────────
  const addFeedback = useCallback(async (f: Feedback) => {
    setFeedbacks(prev => [f, ...prev]);
    setOrders(prev => prev.map(o => o.id === f.orderId ? { ...o, feedbackRating: f.rating, feedbackComment: f.comment } : o));
    setPendingFeedbackOrderId(null);
    await supabase.from('feedbacks').insert({
      order_id: f.orderId, customer_name: f.customerName,
      rating: f.rating, comment: f.comment, created_at: f.createdAt,
    });
    await supabase.from('orders').update({ feedback_rating: f.rating, feedback_comment: f.comment }).eq('id', f.orderId);
  }, []);

  // ── USER COUNT ────────────────────────────────────────────────────────────
  const incrementUserCount = useCallback(async () => {
    setUserCount(prev => prev + 1);
    const { data } = await supabase.from('app_settings').select('user_count').eq('id', 1).single();
    const newCount = (data?.user_count ?? 0) + 1;
    setUserCount(newCount);
    await supabase.from('app_settings').update({ user_count: newCount }).eq('id', 1);
  }, []);

  return (
    <AppContext.Provider value={{
      lang, setLang, cart, addToCart, removeFromCart, updateQty, clearCart, cartTotal, cartCount,
      orders, addOrder, updateOrderStatus, menuItems, updateMenuItem, addMenuItem,
      adminSettings, updateAdminSettings, activeTab, setActiveTab,
      showCart, setShowCart, showCheckout, setShowCheckout, 
      currentUser, login, register, logout, isAdmin, setIsAdmin,
      notification, showNotification, feedbacks, addFeedback,
      pendingFeedbackOrderId, setPendingFeedbackOrderId, userCount, incrementUserCount, isLoading,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
