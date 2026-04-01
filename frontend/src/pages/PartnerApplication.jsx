import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { partnerApplications } from '../lib/api';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function PartnerApplication() {
  const [form, setForm] = useState({
    agencyName: '',
    contactName: '',
    email: '',
    phone: '',
    city: '',
    website: '',
    fleetSize: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const nextErrors = {};
    const requiredFields = ['agencyName', 'contactName', 'email', 'phone', 'city'];
    requiredFields.forEach((field) => {
      if (!String(form[field] || '').trim()) {
        nextErrors[field] = 'This field is required.';
      }
    });
    if (form.email && !emailRegex.test(String(form.email).trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
      );
      await partnerApplications.create(payload);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.response?.data?.error || 'Failed to submit your application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-12 sm:py-20">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary-600 mb-3">
            For agencies
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-4">
            Partner with Rcars
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto">
            Are you a rental agency? Share your details and our team will contact you to onboard your fleet.
          </p>
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-6 sm:p-10"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          {submitted ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 text-3xl mx-auto mb-6">
                ✓
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Thank you!</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                We&apos;ve received your agency application. Our team will review your details and get back to you shortly.
              </p>
              <Link to="/" className="inline-block mt-8">
                <Button size="lg">Back to home</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {submitError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                  <p className="text-red-700 text-sm font-medium">{submitError}</p>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Agency name *</label>
                  <Input
                    name="agencyName"
                    value={form.agencyName}
                    onChange={handleChange}
                    className={errors.agencyName ? 'border-red-500' : ''}
                  />
                  {errors.agencyName && <p className="text-xs text-red-600 mt-1">{errors.agencyName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contact person *</label>
                  <Input
                    name="contactName"
                    value={form.contactName}
                    onChange={handleChange}
                    className={errors.contactName ? 'border-red-500' : ''}
                  />
                  {errors.contactName && <p className="text-xs text-red-600 mt-1">{errors.contactName}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email *</label>
                  <Input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone *</label>
                  <Input name="phone" value={form.phone} onChange={handleChange} className={errors.phone ? 'border-red-500' : ''} />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">City *</label>
                  <Input name="city" value={form.city} onChange={handleChange} className={errors.city ? 'border-red-500' : ''} />
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Agency website</label>
                  <Input name="website" value={form.website} onChange={handleChange} placeholder="https://" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Number of cars</label>
                <Input name="fleetSize" value={form.fleetSize} onChange={handleChange} placeholder="e.g. 25" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Additional information</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={4}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Tell us more about your agency, locations, and fleet."
                />
              </div>
              <Button type="submit" disabled={submitting} size="lg" className="w-full sm:w-auto">
                {submitting ? 'Submitting...' : 'Submit application'}
              </Button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
