import { Scissors, Pen, Award, Box } from 'lucide-react';

const services = [
  {
    icon: Scissors,
    title: 'Corte Láser',
    description: 'Cortes precisos en MDF, acrílico y madera con acabados impecables.'
  },
  {
    icon: Pen,
    title: 'Grabado Personalizado',
    description: 'Personaliza plumas, llaveros y artículos con diseños únicos.'
  },
  {
    icon: Award,
    title: 'Placas Conmemorativas',
    description: 'Placas elegantes para reconocimientos, eventos y ocasiones especiales.'
  },
  {
    icon: Box,
    title: 'Productos Custom',
    description: 'Soluciones a medida para tus necesidades específicas.'
  }
];

export default function Services() {
  return (
    <section id="servicios" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Nuestros Servicios</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Ofrecemos una amplia gama de servicios de corte y grabado láser para materializar tus ideas
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="group p-8 rounded-2xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300"
            >
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-gray-900 transition-colors">
                <service.icon className="w-6 h-6 text-gray-900 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">{service.title}</h3>
              <p className="text-gray-600 leading-relaxed">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
