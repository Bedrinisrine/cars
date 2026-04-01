import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cars as carsApi } from '../lib/api';
import CarCard from '../components/CarCard';
import Skeleton from '../components/ui/Skeleton';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

function ListingsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex justify-between pt-4">
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-10 w-28 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Listings() {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState({ cars: [], total: 0, page: 1, limit: 12 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    brand: searchParams.get('brand') || '',
    page: 1,
  });

  useEffect(() => {
    setLoading(true);
    const params = { page: filters.page, limit: 12 };
    if (filters.search) params.search = filters.search;
    if (filters.location) params.location = filters.location;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.brand) params.brand = filters.brand;
    carsApi
      .list(params)
      .then((r) => setData(r.data))
      .catch(() => setData({ cars: [], total: 0, page: 1, limit: 12 }))
      .finally(() => setLoading(false));
  }, [filters]);

  const totalPages = Math.ceil(data.total / data.limit) || 1;

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary-600 mb-2">
            Explore
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Find your car
          </h1>
          <p className="text-slate-600 mt-2 max-w-xl">
            Browse our fleet and filter by location, price, and brand.
          </p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl border border-slate-200/80 shadow-lg shadow-slate-200/40 p-6 mb-10"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Input
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            />
            <Input
              placeholder="Location"
              value={filters.location}
              onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value, page: 1 }))}
            />
            <Input
              type="number"
              placeholder="Min $/day"
              value={filters.minPrice}
              onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value || '', page: 1 }))}
            />
            <Input
              type="number"
              placeholder="Max $/day"
              value={filters.maxPrice}
              onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value || '', page: 1 }))}
            />
            <Input
              placeholder="Brand"
              value={filters.brand}
              onChange={(e) => setFilters((f) => ({ ...f, brand: e.target.value, page: 1 }))}
            />
          </div>
        </motion.div>

        {loading ? (
          <ListingsSkeleton />
        ) : data.cars.length === 0 ? (
          <motion.div
            className="bg-white rounded-2xl border border-slate-200 shadow-lg p-16 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-slate-600 text-lg font-medium">No cars found.</p>
            <p className="text-slate-500 text-sm mt-2">Try adjusting your filters or search.</p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() =>
                setFilters({
                  search: '',
                  location: '',
                  minPrice: '',
                  maxPrice: '',
                  brand: '',
                  page: 1,
                })
              }
            >
              Clear filters
            </Button>
          </motion.div>
        ) : (
          <>
            <p className="text-slate-600 font-medium mb-6">
              {data.total} car{data.total !== 1 ? 's' : ''} found
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {data.cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mt-12">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={filters.page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                  as="button"
                >
                  Previous
                </Button>
                <span className="text-slate-600 font-medium px-4">
                  {filters.page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={filters.page >= totalPages}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                  as="button"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
