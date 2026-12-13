const WelcomeHero = () => {
  return (
    <section
      id="welcome"
      aria-label="Portfolio desktop welcome"
      className="pointer-events-none select-none fixed top-14 left-1/2 -translate-x-1/2 z-10 text-center hidden md:block"
    >
      <p className="text-[11px] uppercase tracking-[0.25em] text-white/75 drop-shadow">
        Interactive macOS Portfolio
      </p>
    </section>
  );
};

export default WelcomeHero;
