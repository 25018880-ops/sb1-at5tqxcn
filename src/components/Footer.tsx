import { Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6" strokeWidth={2} />
            <span className="text-lg font-bold">LaserCraft</span>
          </div>

          <p className="text-gray-400 text-sm text-center max-w-md">
            Transformando ideas en realidad con precisión y calidad excepcional
          </p>

          <div className="text-gray-500 text-sm">
            © {new Date().getFullYear()} LaserCraft. Todos los derechos reservados.
          </div>
        </div>
      </div>
    </footer>
  );
}
