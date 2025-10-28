import { useState, useEffect } from 'react';
import { supabase, type CartItem, type Product } from './lib/supabase';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Products from './components/Products';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Login from './components/admin/Login';
import Dashboard from './components/admin/Dashboard';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import UserOrders from './components/UserOrders';

type CartItemWithProduct = CartItem & {
  product?: Product;
};

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCart, setShowCart] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItemWithProduct[]>([]);
  const [showOrders, setShowOrders] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    checkSession();
    updateCartCount();

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      (async () => {
        await checkSession();
        await updateCartCount();
      })();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAdmin(!!session);
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = () => {
    setIsAdmin(true);
    setShowLogin(false);
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setShowLogin(false);
  };

  const updateCartCount = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id || 'anonymous';

      const { data, error } = await supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', userId);

      if (error) throw error;
      const count = (data || []).reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
    } catch (error) {
      console.error('Error updating cart count:', error);
    }
  };

  const handleAddToCart = async (productId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id || 'anonymous';

      const { data: existing } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', userId)
        .eq('product_id', productId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + 1, updated_at: new Date().toISOString() })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('cart_items')
          .insert([{ user_id: userId, product_id: productId, quantity: 1 }]);
      }

      await updateCartCount();
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Error al agregar al carrito');
    }
  };

  const handleCheckout = (items: CartItemWithProduct[]) => {
    setCheckoutItems(items);
    setShowCart(false);
  };

  const handleCheckoutSuccess = () => {
    setCheckoutItems([]);
    updateCartCount();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-gray-900 border-r-transparent"></div>
      </div>
    );
  }

  if (showLogin) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (isAdmin) {
    return <Dashboard onLogout={handleLogout} />;
  }

  if (showOrders) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar
          isAdmin={isAdmin}
          onAdminClick={() => setShowLogin(true)}
          onCartClick={() => setShowCart(true)}
          onOrdersClick={() => setShowOrders(false)}
          cartCount={cartCount}
          showingOrders
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
          <button
            onClick={() => setShowOrders(false)}
            className="mb-6 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            ← Volver a la tienda
          </button>
          <UserOrders />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        isAdmin={isAdmin}
        onAdminClick={() => setShowLogin(true)}
        onCartClick={() => setShowCart(true)}
        onOrdersClick={() => setShowOrders(true)}
        cartCount={cartCount}
      />
      <Hero />
      <Services />
      <Products onAddToCart={handleAddToCart} />
      <Contact />
      <Footer />

      {showCart && (
        <Cart
          onClose={() => setShowCart(false)}
          onCheckout={handleCheckout}
        />
      )}

      {checkoutItems.length > 0 && (
        <Checkout
          items={checkoutItems}
          onClose={() => setCheckoutItems([])}
          onSuccess={handleCheckoutSuccess}
        />
      )}
    </div>
  );
}

export default App;
