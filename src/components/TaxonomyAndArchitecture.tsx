import { SUPPORTED_TAXONOMY } from '../data/demoSpecimens';

export function TaxonomyAndArchitecture() {
  return (
    <section
      id="supported-hardware"
      aria-labelledby="supported-hardware-heading"
      className="border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="supported-hardware-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-900"
          >
            Supported Hardware Categories
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            HardSpec is designed to recognize a wide range of computer components, peripherals,
            and networking equipment from clear visual markings and physical layout.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORTED_TAXONOMY.map((group) => (
            <article
              key={group.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-5"
            >
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {group.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {group.description}
                </p>
              </div>

              <ul className="mt-4 space-y-1 border-t border-slate-200 pt-3 text-xs font-mono text-slate-700">
                {group.examples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
