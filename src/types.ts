export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // In USD
  category: string;
  images: string[]; // At least 2
  createdAt: any;
}

export interface AppConfig {
  bcvRate: number;
  whatsappNumber: string;
  primaryColor: string;
  accentColor: string;
  headerImageUrl: string;
  logoUrl: string;
}

export interface CartItem extends Product {
  quantity: number;
}
