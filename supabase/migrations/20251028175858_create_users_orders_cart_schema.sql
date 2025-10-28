/*
  # Esquema de usuarios, carrito y pedidos

  1. Nuevas Tablas
    - `user_profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text) - Email del usuario
      - `full_name` (text) - Nombre completo
      - `phone` (text) - Teléfono de contacto
      - `address` (text) - Dirección de envío
      - `is_admin` (boolean) - Si es administrador
      - `created_at` (timestamptz) - Fecha de registro
      - `updated_at` (timestamptz) - Fecha de actualización
    
    - `orders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key) - Usuario que realizó el pedido
      - `customer_name` (text) - Nombre del cliente
      - `customer_email` (text) - Email del cliente
      - `customer_phone` (text) - Teléfono del cliente
      - `customer_address` (text) - Dirección de envío
      - `status` (text) - Estado: pending, processing, completed, cancelled
      - `total_amount` (numeric) - Monto total del pedido
      - `notes` (text) - Notas adicionales
      - `created_at` (timestamptz) - Fecha de creación
      - `updated_at` (timestamptz) - Fecha de actualización

    - `order_items`
      - `id` (uuid, primary key)
      - `order_id` (uuid, foreign key) - Referencia al pedido
      - `product_id` (uuid, foreign key) - Referencia al producto
      - `product_name` (text) - Nombre del producto (snapshot)
      - `product_price` (numeric) - Precio del producto (snapshot)
      - `quantity` (integer) - Cantidad
      - `subtotal` (numeric) - Subtotal del item
      - `created_at` (timestamptz) - Fecha de creación

    - `cart_items`
      - `id` (uuid, primary key)
      - `user_id` (text) - Usuario o sesión temporal
      - `product_id` (uuid, foreign key) - Referencia al producto
      - `quantity` (integer) - Cantidad
      - `created_at` (timestamptz) - Fecha de creación
      - `updated_at` (timestamptz) - Fecha de actualización

  2. Seguridad
    - Habilitar RLS en todas las tablas
    - Usuarios pueden ver y editar solo su perfil
    - Usuarios pueden ver solo sus propios pedidos y carrito
    - Administradores pueden ver y gestionar todo
*/

-- Crear tabla de perfiles de usuario
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Crear tabla de pedidos
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  customer_address text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled')),
  total_amount numeric(10, 2) DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Crear tabla de items del pedido
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_price numeric(10, 2) NOT NULL,
  quantity integer DEFAULT 1,
  subtotal numeric(10, 2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Crear tabla de carrito
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  quantity integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Habilitar RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Políticas para user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.is_admin = true
    )
  );

CREATE POLICY "Admins can update all profiles"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.is_admin = true
    )
  );

-- Políticas para orders - Usuarios ven sus pedidos, admins ven todo
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Users can create orders"
  ON orders FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Políticas para order_items
CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND (
        orders.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM user_profiles
          WHERE user_profiles.id = auth.uid()
          AND user_profiles.is_admin = true
        )
      )
    )
  );

CREATE POLICY "Anyone can insert order items"
  ON order_items FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

-- Políticas para cart_items
CREATE POLICY "Users can view own cart"
  ON cart_items FOR SELECT
  TO authenticated, anon
  USING (user_id = COALESCE(auth.uid()::text, 'anonymous'));

CREATE POLICY "Users can insert into own cart"
  ON cart_items FOR INSERT
  TO authenticated, anon
  WITH CHECK (user_id = COALESCE(auth.uid()::text, 'anonymous'));

CREATE POLICY "Users can update own cart"
  ON cart_items FOR UPDATE
  TO authenticated, anon
  USING (user_id = COALESCE(auth.uid()::text, 'anonymous'))
  WITH CHECK (user_id = COALESCE(auth.uid()::text, 'anonymous'));

CREATE POLICY "Users can delete from own cart"
  ON cart_items FOR DELETE
  TO authenticated, anon
  USING (user_id = COALESCE(auth.uid()::text, 'anonymous'));

-- Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);

-- Función para crear perfil automáticamente cuando se registra un usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para ejecutar la función
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();