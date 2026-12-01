import chamblyLogo from '../../imports/chambly-logo.jpg';

interface WelcomeProps {
  onLogin: () => void;
  onRegister: (userType: 'client' | 'professional') => void;
}

const faqs = [
  {
    question: '¿Chambly es gratis?',
    answer: 'Sí. Crear tu cuenta y usar la plataforma es completamente gratis tanto para clientes como para profesionales.'
  },
  {
    question: '¿Solo funciona en San Miguel?',
    answer: 'Por ahora sí. Estamos enfocados en el departamento de San Miguel para garantizar un servicio local, cercano y de calidad. Más adelante evaluaremos expandirnos.'
  },
  {
    question: '¿Cómo se verifica a los profesionales?',
    answer: 'Todo profesional pasa por una revisión de perfil antes de aparecer como activo. Además, los clientes pueden dejar reseñas después de cada servicio, lo que ayuda a mantener la confianza.'
  },
  {
    question: '¿Puedo registrarme como cliente y como profesional?',
    answer: 'Sí. Puedes tener ambos roles. La aplicación te permite cambiar fácilmente entre la vista de cliente y la de profesional.'
  },
  {
    question: '¿Cómo contacto a un profesional?',
    answer: 'Una vez que encuentres el perfil que te interesa, puedes enviarle una solicitud o mensaje directamente desde la app. El profesional te responderá por el mismo medio.'
  },
  {
    question: '¿Cómo puedo dejar una reseña?',
    answer: 'Después de que el servicio se haya realizado, podrás calificar y dejar una reseña al profesional desde la sección de tus solicitudes. Las reseñas ayudan a otros usuarios a elegir con más confianza.'
  }
];

const benefits = [
  {
    title: 'Para ti que necesitas un servicio:',
    items: [
      'Encuentras profesionales locales de San Miguel',
      'Ves perfiles y trabajos anteriores',
      'Contactas de forma directa y sencilla',
      'Ahorras tiempo buscando recomendaciones'
    ]
  },
  {
    title: 'Para ti que ofreces un oficio:',
    items: [
      'Ganas visibilidad sin depender solo del boca a boca',
      'Recibes solicitudes de clientes reales de tu zona',
      'Construyes reputación con reseñas',
      'Administras tus contactos desde un solo lugar'
    ]
  }
];

export function Welcome({ onLogin, onRegister }: WelcomeProps) {
  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1D1D1B]">
      <header className="sticky top-0 z-10 border-b border-[#E8E2D9] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="text-xl font-bold text-[#1D1D1B]">Chambly</span>
          <nav className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={onLogin}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#1D1D1B] transition hover:bg-[#F3F0EA] sm:px-4"
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => onRegister('client')}
              className="rounded-lg bg-[#E3A326] px-3 py-2 text-sm font-bold text-[#172A3A] transition hover:bg-[#D49518] sm:px-4"
            >
              Registrarse
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <section className="mt-8 rounded-2xl border border-[#E3A326]/40 border-b-4 border-b-[#E3A326] bg-gradient-to-br from-[#172A3A] via-[#20394B] to-[#27445A] px-4 py-10 text-center text-white shadow-lg sm:py-12">
          <img
            src={chamblyLogo}
            alt="Logo de Chambly"
            className="mx-auto mb-5 w-full max-w-[300px] rounded-lg bg-white p-2 shadow-md sm:max-w-[350px]"
          />
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            ¡Hola! Bienvenido a Chambly
          </h1>
          <p className="mt-2 text-lg text-[#F4D58A] sm:text-xl">
            La forma más fácil de encontrar (o ofrecer) servicios de oficios en San Miguel
          </p>
        </section>

        <p className="rounded-r-lg border-l-4 border-[#E3A326] bg-[#FFF9E8] p-4 text-base leading-relaxed text-gray-700 sm:text-lg">
          Somos la plataforma que conecta a personas de San Miguel con profesionales de confianza. Ya sea que necesites un carpintero, alguien de limpieza, un plomero o cualquier otro oficio… aquí lo encuentras de forma simple y segura.
        </p>

        <section className="mt-9">
          <h2 className="text-2xl font-bold text-[#172A3A]">¿Qué es Chambly?</h2>
          <p className="mt-3 leading-relaxed text-gray-700">
            Chambly es una aplicación pensada para resolver un problema real: <strong>muchas personas con oficios valiosos no tienen visibilidad</strong>, y muchas otras no saben a quién llamar cuando necesitan un servicio.
          </p>
          <p className="mt-2 leading-relaxed text-gray-700">
            Nosotros acercamos a ambos. Tú eliges si quieres <strong>contratar un servicio o ofrecer el tuyo.</strong>
          </p>
        </section>

        <section className="mt-9">
          <h2 className="text-2xl font-bold text-[#172A3A]">¿Para quién es Chambly?</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-[#DCE3EB] bg-white p-5 shadow-sm">
              <h3 className="text-lg font-bold text-[#172A3A]">👤 Para Clientes</h3>
              <p className="mt-2 leading-relaxed text-gray-600">
                ¿Necesitas un servicio? Busca por categoría o zona, revisa perfiles verificados y contacta al profesional que mejor se adapte a lo que necesitas. Rápido, claro y local.
              </p>
            </article>
            <article className="rounded-xl border border-[#DCE3EB] bg-white p-5 shadow-sm">
              <h3 className="text-lg font-bold text-[#172A3A]">🔧 Para Profesionales</h3>
              <p className="mt-2 leading-relaxed text-gray-600">
                ¿Tienes un oficio? Crea tu perfil, muestra tus trabajos, recibe solicitudes de personas de San Miguel y haz crecer tu reputación. Más visibilidad = más oportunidades.
              </p>
            </article>
          </div>
        </section>

        <section className="mt-9">
          <h2 className="text-2xl font-bold text-[#172A3A]">Cómo funciona (en 3 pasos)</h2>
          <p className="mt-1 italic text-gray-500">Así de simple es empezar:</p>
          <ol className="mt-4 space-y-4">
            <li>
              <h3 className="font-bold text-[#172A3A]">1. Regístrate</h3>
              <p className="text-gray-600">
                Crea tu cuenta en menos de 2 minutos. Elige si eres Cliente o Profesional. Si eres profesional, tu perfil quedará en revisión para mayor seguridad de todos.
              </p>
            </li>
            <li>
              <h3 className="font-bold text-[#172A3A]">2. Busca o publica</h3>
              <p className="text-gray-600">
                Si eres cliente: explora categorías (carpintería, limpieza, plomería, etc.) o busca por zona en San Miguel. Si eres profesional: completa tu perfil, agrega fotos de tus trabajos y espera solicitudes.
              </p>
            </li>
            <li>
              <h3 className="font-bold text-[#172A3A]">3. Conecta y coordina</h3>
              <p className="text-gray-600">
                Revisa perfiles, lee reseñas, contacta y organiza el servicio. Todo desde la app, de forma directa y transparente.
              </p>
            </li>
          </ol>
        </section>

        <section className="mt-9">
          <h2 className="text-2xl font-bold text-[#172A3A]">¿Por qué usar Chambly?</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {benefits.map((group) => (
              <article key={group.title} className="rounded-xl bg-white p-5 shadow-sm">
                <h3 className="font-bold text-[#172A3A]">{group.title}</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600 marker:text-[#E3A326]">
                  {group.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-9">
          <h2 className="text-2xl font-bold text-[#172A3A]">Preguntas frecuentes</h2>
          <div className="mt-4 divide-y divide-[#E8E2D9] rounded-xl bg-white px-5 shadow-sm">
            {faqs.map((faq) => (
              <article key={faq.question} className="py-4">
                <h3 className="font-semibold text-[#172A3A]">{faq.question}</h3>
                <p className="mt-1 leading-relaxed text-gray-600">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl bg-[#172A3A] px-5 py-8 text-center text-white sm:px-8">
          <h2 className="text-2xl font-bold">¿Listo para empezar?</h2>
          <p className="mt-2 text-white/80">Elige cómo quieres usar Chambly hoy:</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onRegister('client')}
              className="rounded-lg bg-[#E3A326] px-5 py-3 font-bold text-[#172A3A] transition hover:bg-[#D49518]"
            >
              Registrarme como Cliente
            </button>
            <button
              type="button"
              onClick={() => onRegister('professional')}
              className="rounded-lg border border-[#E3A326] px-5 py-3 font-bold text-white transition hover:bg-white/10"
            >
              Registrarme como Profesional
            </button>
          </div>
          <p className="mt-6 text-sm text-white/70">Chambly — Hecho para San Miguel</p>
        </section>
      </main>

      <footer className="border-t border-[#E8E2D9] bg-white px-4 py-4 text-center text-sm text-gray-500">
        Chambly — Conectamos oficios con personas en San Miguel
      </footer>
    </div>
  );
}
