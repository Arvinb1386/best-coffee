export type ProductCategory = 'all' | 'espresso' | 'cold-brew' | 'tea' | 'pastries';

export type CafeSilhouette = 'latte' | 'cold-brew' | 'croissant' | 'matcha' | 'cortado' | 'chocolate-pastry';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  shortCategory: string;
  origin: string;
  category: Exclude<ProductCategory, 'all'>;
  price: number;
  featuredTagline: string;
  poeticWords: [string, string, string];
  tastingNotes: string;
  beanOrIngredient: string;
  roastOrProfile: string;
  servingSize: string;
  badgeCode: string;
  isFeatured: boolean;
  featuredImage?: string;
  detailImage?: string;
  thumbnailImage?: string;
  silhouette: CafeSilhouette;
  accentColor: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartSummary {
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  totalItems: number;
  distinctItems: number;
}

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  address: string;
  city: string;
  paymentMethod: 'card' | 'apple-pay' | 'cod';
}

export interface CheckoutErrors {
  fullName?: string;
  email?: string;
  address?: string;
  city?: string;
}

export interface OrderReceipt {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  address: string;
  paymentMethod: CheckoutFormValues['paymentMethod'];
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
}
