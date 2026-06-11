export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'admin' | 'user';
}

export interface MenuItem {
  id: string;
  nameKey: string;
  price: number;
  category: 'rice' | 'biryani' | 'combo';
  isVeg: boolean;
  isAvailable: boolean;
  isPopular: boolean;
  dailyLimit: number;
  soldCount: number;
  emoji: string;
  descriptionEn: string;
  descriptionTa: string;
  timeAvailable: 'all' | 'lunch';
  orderCutoffHour?: number; // e.g. 9 means must order by 9:30 AM same day or previous day
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  paymentMethod: 'online' | 'cod' | 'upi';
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'completed' | 'rejected';
  orderType: 'instant' | 'prebooking';
  scheduledDate?: string;
  scheduledSlot?: 'lunch';
  totalAmount: number;
  createdAt: string;
  address?: string;
  notes?: string;
  feedbackRating?: number;
  feedbackComment?: string;
}

export interface Feedback {
  orderId: string;
  customerName: string;
  rating: number;       // 1–5
  comment: string;
  createdAt: string;
}

export interface AdminSettings {
  maxOrdersPerDay: number;
  todayOrderCount: number;
  cutoffTime: string;
  isOpen: boolean;
  sundayOpen: boolean;
}

export const defaultMenuItems: MenuItem[] = [
  {
    id: 'chicken-biryani',
    nameKey: 'chickenBiryaniCombo',
    price: 180,
    category: 'combo',
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    dailyLimit: 30,
    soldCount: 0,
    emoji: '🍗',
    descriptionEn: 'Aromatic Basmati rice slow-cooked with tender chicken, raita & salna',
    descriptionTa: 'நறுமணமான பாஸ்மதி அரிசியில் மெல்லிய கோழியுடன் ரைதா & சால்னா',
    timeAvailable: 'lunch',
  },
  {
    id: 'coconut-milk-rice',
    nameKey: 'coconutMilkRice',
    price: 60,
    category: 'rice',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    dailyLimit: 50,
    soldCount: 0,
    emoji: '🥥',
    descriptionEn: 'Creamy coconut milk rice with mild spices and papad',
    descriptionTa: 'தேங்காய்ப்பாலில் சமைத்த சாதம் பப்படத்துடன்',
    timeAvailable: 'all',
  },
  {
    id: 'lemon-rice',
    nameKey: 'lemonRice',
    price: 50,
    category: 'rice',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    dailyLimit: 50,
    soldCount: 0,
    emoji: '🍋',
    descriptionEn: 'Tangy lemon rice with mustard seeds, curry leaves & roasted peanuts',
    descriptionTa: 'கடுகு, கறிவேப்பிலை & வேர்கடலையுடன் எலுமிச்சை சாதம்',
    timeAvailable: 'all',
  },
  {
    id: 'tamarind-rice',
    nameKey: 'tamarindRice',
    price: 50,
    category: 'rice',
    isVeg: true,
    isAvailable: true,
    isPopular: true,
    dailyLimit: 40,
    soldCount: 0,
    emoji: '🌿',
    descriptionEn: 'Classic Puliyodarai – tamarind rice with sesame & spices',
    descriptionTa: 'கிளாசிக் புளியோதரை – எள் & மசாலாவுடன்',
    timeAvailable: 'all',
  },
  {
    id: 'veg-biryani',
    nameKey: 'vegBiryaniCombo',
    price: 120,
    category: 'combo',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    dailyLimit: 25,
    soldCount: 0,
    emoji: '🥦',
    descriptionEn: 'Fragrant vegetable biryani with raita & salna',
    descriptionTa: 'நறுமண காய்கறி பிரியாணி ரைதா & சால்னாவுடன்',
    timeAvailable: 'lunch',
  },
  {
    id: 'curd-rice',
    nameKey: 'curdRice',
    price: 50,
    category: 'rice',
    isVeg: true,
    isAvailable: true,
    isPopular: false,
    dailyLimit: 60,
    soldCount: 0,
    emoji: '🥣',
    descriptionEn: 'Cooling curd rice with pomegranate, ginger & tempering',
    descriptionTa: 'மாதுளை, இஞ்சியுடன் குளிர்ந்த தயிர் சாதம்',
    timeAvailable: 'all',
  },
  {
    id: 'combo1-dum-full',
    nameKey: 'combo1DumFull',
    price: 220,
    category: 'combo',
    isVeg: false,
    isAvailable: true,
    isPopular: true,
    dailyLimit: 30,
    soldCount: 0,
    emoji: '🍛',
    descriptionEn: 'Chicken Dum Biryani + Raita + Brinjal Curry + Egg + Kesari',
    descriptionTa: 'சிக்கன் தம் பிரியாணி + ரைதா + கத்திரிக்காய் குழம்பு + முட்டை + கேசரி',
    timeAvailable: 'lunch',
    orderCutoffHour: 9,
  },
  {
    id: 'combo2-dum-basic',
    nameKey: 'combo2DumBasic',
    price: 170,
    category: 'combo',
    isVeg: false,
    isAvailable: true,
    isPopular: false,
    dailyLimit: 30,
    soldCount: 0,
    emoji: '🍲',
    descriptionEn: 'Chicken Dum Biryani + Raita + Egg',
    descriptionTa: 'சிக்கன் தம் பிரியாணி + ரைதா + முட்டை',
    timeAvailable: 'lunch',
    orderCutoffHour: 9,
  },
];

export const defaultAdminSettings: AdminSettings = {
  maxOrdersPerDay: 80,
  todayOrderCount: 0,
  cutoffTime: '11:00',
  isOpen: true,
  sundayOpen: false,
};
