export interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  role: 'customer' | 'admin';
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  original_price: number | null;
  description: string;
  flower_types: string[];
  meaning: string;
  occasions: string[];
  color_tone: string;
  recipient_tags: string[];
  image_url: string;
  is_addon: boolean;
  is_flash_sale: boolean;
  flash_sale_price: number | null;
  flash_sale_stock: number;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
}

export interface Voucher {
  id: number;
  code: string;
  user_id: number | null;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  max_discount: number | null;
  min_order_value: number;
  source: 'system' | 'social_share' | 'early_bird';
  is_used: boolean;
  expires_at: string;
}

export interface OccasionReminder {
  id: number;
  user_id: number;
  title: string;
  recipient_type: string;
  occasion_date: string;
  preferred_tone: string;
  note: string | null;
}

export interface SocialShare {
  id: number;
  user_id: number;
  order_code: string | null;
  platform: 'facebook' | 'instagram' | 'tiktok';
  post_url: string | null;
  screenshot_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  issued_voucher_code: string | null;
  admin_note: string | null;
  created_at: string;
}

export interface SupportMessage {
  id: number;
  user_id: number;
  order_code: string | null;
  sender_role: 'customer' | 'admin';
  content: string;
  is_read: boolean;
  created_at: string;
}
