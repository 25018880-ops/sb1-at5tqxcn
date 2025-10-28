import { Zap, ShoppingCart, Package } from 'lucide-react';

interface NavbarProps {
  isAdmin?: boolean;
  onAdminClick?: () => void;
  onCartClick?: () => void;
  onOrdersClick?: () => void;
  cartCount?: number;
  showingOrders?: boolean;
}

export default function Navbar({ isAdmin, onAdminClick, onCartClick, onOrdersClick, cartCount = 0, showingOrders = false }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <Zap className="w-8 h-8 text-gray-900" strokeWidth={2} />
            <span className="text-xl font-bold text-gray-900">LaserCraft</span>
          </div>

          <div className="flex items-center gap-8">
            <a href="#servicios" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
              Servicios
            </a>
            <a href="#productos" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
              Productos
            </a>
            <a href="#contacto" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
              Contacto
            </a>

            {!isAdmin && onOrdersClick && (
              <button
                onClick={onOrdersClick}
                className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                <Package className="w-4 h-4" />
                {showingOrders ? 'Tienda' : 'Mis Pedidos'}
              </button>
            )}

            {!isAdmin && onCartClick && (
              <button
                onClick={onCartClick}
                className="relative text-gray-700 hover:text-gray-900 transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gray-900 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {!isAdmin && (
              <button
                onClick={onAdminClick}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                Admin
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
