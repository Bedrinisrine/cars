export default function SectionTitle({ title, subtitle, align = 'center', eyebrow }) {
  return (
    <div className={`${align === 'center' ? 'text-center' : ''}`}>
      {eyebrow && (
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary-600 mb-3">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-slate-600 text-lg sm:text-xl max-w-2xl leading-relaxed ${align === 'center' ? 'mx-auto' : ''}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
