export type UserRole = 'admin' | 'cashier';

export type Profile = {
  id: string;
  email: string;
  role: UserRole;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
};

export type Order = {
  id: string;
  cashier_id: string;
  total_amount: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
};

export type StockReceipt = {
  id: string;
  created_by: string;
  note: string | null;
  created_at: string;
};

export type StockReceiptItem = {
  id: string;
  receipt_id: string;
  product_id: string;
  quantity: number;
};
