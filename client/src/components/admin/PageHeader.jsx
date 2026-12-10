import { getCategory } from '../../pages/admin/categories';

/** Title + file counter + note on where the content appears on the site. */
export default function PageHeader({ category, count, countLabel = 'archivo', children }) {
  const cat = getCategory(category);
  return (
    <header className="mb-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-3xl" aria-hidden="true">
          {cat.icon}
        </span>
        <h1 className="text-2xl font-bold sm:text-3xl">{cat.label}</h1>
        {count !== undefined && (
          <span className="rounded-full bg-cuncuna-yellow px-3 py-1 text-sm font-semibold">
            {count} {countLabel}
            {count !== 1 ? 's' : ''}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-cuncuna-gray-soft">📍 {cat.section}</p>
      {cat.hint && <p className="mt-3 inline-block rounded-2xl bg-cuncuna-blue-light px-4 py-2 text-sm">💡 {cat.hint}</p>}
      {children}
    </header>
  );
}
