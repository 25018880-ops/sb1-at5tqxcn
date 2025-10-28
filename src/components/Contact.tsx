import { Mail, Phone, MapPin } from 'lucide-react';

export default function Contact() {
  return (
    <section id="contacto" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Contacto</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            ¿Tienes un proyecto en mente? Estamos aquí para ayudarte
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-8 rounded-2xl border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-6 h-6 text-gray-900" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Email</h3>
            <a href="mailto:contacto@lasercraft.com" className="text-gray-600 hover:text-gray-900 transition-colors">
              contacto@lasercraft.com
            </a>
          </div>

          <div className="text-center p-8 rounded-2xl border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Phone className="w-6 h-6 text-gray-900" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Teléfono</h3>
            <a href="tel:+1234567890" className="text-gray-600 hover:text-gray-900 transition-colors">
              +52 (123) 456-7890
            </a>
          </div>

          <div className="text-center p-8 rounded-2xl border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-6 h-6 text-gray-900" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Ubicación</h3>
            <p className="text-gray-600">
              Ciudad de México
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
