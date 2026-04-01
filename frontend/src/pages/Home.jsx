import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { home as homeApi } from '../lib/api';
import Button from '../components/ui/Button';
import HeroSearchCard from '../components/home/HeroSearchCard';
import SectionTitle from '../components/home/SectionTitle';
import StatsBar from '../components/home/StatsBar';
import FeatureCard from '../components/home/FeatureCard';
import AgencyCard from '../components/home/AgencyCard';
import HomeCarCard from '../components/home/HomeCarCard';
import SkeletonCard from '../components/home/SkeletonCard';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=80';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    homeApi
      .getData()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats ?? {};
  const featuredCars = data?.featuredCars ?? [];
  const topAgencies = data?.topAgencies ?? [];

  return (
    <div className="bg-page">
      <section className="relative min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] flex flex-col">
        <div className="absolute inset-0" aria-hidden>
          <img
            src={HERO_IMAGE}
            alt=""
            className="w-full h-full object-cover scale-105 sm:scale-100 [filter:saturate(0.92)_brightness(1.02)]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/88 via-white/55 to-white/92" />
          <div className="absolute inset-0 bg-gradient-to-t from-page/95 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 flex-1 flex flex-col max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-6 lg:pb-10">
          <div className="text-center max-w-3xl mx-auto flex-1 flex flex-col justify-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-charcoal leading-[1.1]">
              Find your perfect ride
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-slate-600 font-medium">Rent a car in minutes.</p>
            {!loading && <StatsBar stats={stats} variant="light" />}
          </div>

          <div className="mt-10 lg:mt-12 w-full max-w-5xl mx-auto">
            <HeroSearchCard />
          </div>
        </div>
      </section>

      <motion.section
        className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-80px' }}
        variants={stagger}
      >
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg shadow-slate-200/50 p-6 sm:p-10 lg:p-12">
            <motion.div
              className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10 lg:mb-12"
              variants={fadeUp}
            >
              <SectionTitle title="Featured cars" subtitle="Popular rentals near you" align="left" />
              <Link
                to="/listings"
                className="shrink-0 inline-flex items-center gap-2 text-primary-600 font-semibold hover:text-primary-700 transition-colors"
              >
                View all cars
                <span aria-hidden>→</span>
              </Link>
            </motion.div>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8">
                {[1, 2, 3, 4].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : error ? (
              <motion.div
                className="rounded-2xl p-10 text-center bg-amber-50 border border-amber-200"
                variants={fadeUp}
              >
                <p className="text-amber-800 font-semibold">{error}</p>
                <p className="text-sm text-amber-700 mt-2">Please try again later.</p>
              </motion.div>
            ) : featuredCars.length === 0 ? (
              <motion.div
                className="rounded-2xl p-14 text-center bg-slate-50 border border-slate-200"
                variants={fadeUp}
              >
                <p className="text-slate-600 text-lg">No cars available yet.</p>
                <Link to="/listings" className="inline-block mt-6">
                  <Button size="lg">Browse listings</Button>
                </Link>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8">
                {featuredCars.map((car) => (
                  <HomeCarCard key={car.id} car={car} />
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.section>

      <motion.section
        id="how-it-works"
        className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-page"
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-80px' }}
        variants={stagger}
      >
        <div className="max-w-7xl mx-auto">
          <motion.div className="mb-10 lg:mb-12" variants={fadeUp}>
            <SectionTitle
              eyebrow="Why Rcars"
              title="Easy booking, support, and value"
              subtitle="We make car rental straightforward—so you can focus on the road ahead."
            />
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <motion.div variants={fadeUp}>
              <FeatureCard
                iconKey="calendar"
                title="Easy booking"
                description="Quick & secure reservations."
              />
            </motion.div>
            <motion.div variants={fadeUp}>
              <FeatureCard
                iconKey="support"
                title="24/7 support"
                description="We're here to help anytime."
              />
            </motion.div>
            <motion.div variants={fadeUp}>
              <FeatureCard
                iconKey="tag"
                title="Best prices"
                description="Competitive rates guaranteed."
              />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {topAgencies.length > 0 && (
        <motion.section
          className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-y border-slate-200/80"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: '-80px' }}
          variants={stagger}
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10 lg:mb-12"
              variants={fadeUp}
            >
              <SectionTitle
                eyebrow="Trusted partners"
                title="Top agencies"
                subtitle="Rent from our most trusted partners across the platform."
                align="left"
              />
              <Link
                to="/listings"
                className="shrink-0 inline-flex items-center gap-2 text-primary-600 font-semibold hover:text-primary-700 transition-colors"
              >
                Explore all
                <span aria-hidden>→</span>
              </Link>
            </motion.div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {topAgencies.map((agency) => (
                <AgencyCard key={agency.id} agency={agency} />
              ))}
            </div>
          </div>
        </motion.section>
      )}

      <section className="relative py-20 sm:py-28 px-4 overflow-hidden bg-charcoal text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_100%,rgba(227,30,36,0.18),transparent_65%)]" />
        <div className="max-w-4xl mx-auto text-center relative">
          <p className="text-primary-400 text-sm font-semibold tracking-[0.25em] uppercase mb-4">For rental agencies</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-5 leading-tight">
            Are you a rental agency?
          </h2>
          <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Join Rcars and publish your fleet. Reach customers looking to rent every day.
          </p>
          <Link
            to="/partner-application"
            className="inline-flex items-center justify-center min-w-[240px] px-8 py-3.5 text-base font-bold rounded-xl bg-primary-500 text-white hover:bg-primary-600 shadow-lg shadow-primary-900/40 transition-colors"
          >
            Apply as agency
          </Link>
        </div>
      </section>
    </div>
  );
}
