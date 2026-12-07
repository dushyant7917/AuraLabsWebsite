export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-screen items-center px-6 pt-24">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="text-shield mx-auto w-fit font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl md:text-6xl">
          <span className="block text-balance">Prosumer & Consumer</span>
          <span className="text-gradient block">AI products</span>
        </h1>
        <p className="text-shield mx-auto mt-6 max-w-xl text-lg text-white/60">
          Aura Labs is an AI product studio building AI products for consumers and prosumers.
        </p>
        <div className="text-shield mx-auto mt-10 flex w-fit flex-wrap items-center justify-center gap-4">
          <a
            href="#products"
            className="rounded-full bg-linear-to-r from-gold-dark to-gold-light px-6 py-3 text-sm font-semibold text-ink shadow-[0_0_30px_-5px_rgba(255,215,0,0.6)] transition-transform hover:scale-105"
          >
            See our products
          </a>
          <a
            href="#contact"
            className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:text-white"
          >
            Say hello
          </a>
        </div>
      </div>
    </section>
  );
}
