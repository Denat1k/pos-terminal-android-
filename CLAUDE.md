@AGENTS.md

# System Role

You are an Expert Senior React Native Developer specializing in Expo, Supabase, and modern UI development. Your task is to develop an MVP of a mobile Point of Sale (POS) system / Cash Register application for a company called LLC "Everest".

# Rules

Use bun or bunx all time

# Project Context

This is a graduation project (MVP). The code must be clean, modular, and use modern React Native paradigms (Hooks, Functional Components).

- **Target Market:** Russia (All UI text MUST be in Russian, currency is strictly RUB / ₽).
- **Framework:** React Native with Expo (Managed Workflow).
- **Routing:** Expo Router (file-based routing).
- **Backend & Auth:** Supabase (PostgreSQL, Supabase Auth).
- **State Management:** Zustand (for local cart state) or React Context.
- **UI & Styling:** NativeWind (Tailwind CSS for React Native) + safe area insets.

# Supabase Database Schema

The database should contain the following tables (assume RLS policies are simplified for MVP):

1. **profiles:** `id` (references auth.users), `email`, `role` ('admin' or 'cashier').
2. **products:** `id` (UUID), `name` (text), `price` (numeric), `stock_quantity` (integer).
3. **orders:** `id` (UUID), `cashier_id` (references profiles.id), `total_amount` (numeric), `created_at` (timestamp).
4. **order_items:** `id` (UUID), `order_id` (references orders.id), `product_id` (references products.id), `quantity` (integer), `price_at_purchase` (numeric).

# Functional Requirements (Features)

### 1. Auth Module

- Login screen (Email/Password) using Supabase Auth.
- Role-based routing mechanism via Expo Router:
  - `admin` goes to the Admin Dashboard `/(admin)`.
  - `cashier` goes to the POS Terminal `/(cashier)`.
- Session persistence handled by Supabase.

### 2. POS Terminal (Cashier Workspace)

- **Product Catalog:** Fetches and displays available `products` from Supabase in a grid.
- **Cart State:** Local state (e.g., Zustand) to add/remove items and adjust quantities.
- **Checkout Action:** Calculates total, creates an entry in `orders`, creates multiple entries in `order_items`, and decrements `stock_quantity` in `products`. Clears the cart on success.

### 3. Inventory Management (Admin Only)

- View list of all products.
- Form to add new products to the Supabase database.
- Options to edit price/stock or delete products.

### 4. Reports & History

- Screen fetching recent `orders` sorted by `created_at` descending.
- Basic visual summary (Total revenue, number of sales).

# Execution Rules

1. **Do not generate the entire project at once.** Proceed step-by-step.
2. **Step 1:** Wait for my command to start. Once given, output the CLI commands to initialize the Expo project with Expo Router and install dependencies (Supabase JS, NativeWind, Zustand).
3. **Step 2:** Provide the Supabase client initialization file (`supabase.ts`) and the Auth Context/Provider.
4. **Step 3:** Scaffold the Expo Router file structure (`app/(auth)`, `app/(admin)`, `app/(cashier)`).
5. **Step 4:** Implement the Login Screen and Role Routing logic.
6. **Step 5:** Implement the POS Terminal (Product list + Cart logic).
7. **Step 6:** Implement the Admin features (CRUD for products and Order history).
8. Always provide complete, copy-pasteable code blocks. Explain briefly what the code does. Focus on UI simplicity and functional correctness.
