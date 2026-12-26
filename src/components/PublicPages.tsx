import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Clock,
  FileCheck2,
  FlaskConical,
  Home as HomeIcon,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { DiagnosticTest } from '../types';
import { apiRequest } from '../lib/api';
import { MEDIA, formatCurrency, type Route } from '../lib/media';
import { EmptyState, Field, SafeImage, inputCls, primaryBtnCls, secondaryBtnCls } from './ui';

export function HomePage({
  tests,
  onNavigate,
}: {
  tests: DiagnosticTest[];
  onNavigate: (r: Route) => void;
}) {
  const popularTests = useMemo(() => tests.filter((t) => t.popular).slice(0, 6), [tests]);

  const testimonials = [
    {
      quote:
        'Booking my annual lipid and thyroid panel took less than two minutes. The phlebotomist arrived right on schedule at 7:30 AM and my PDF report was ready the same evening.',
      name: 'Priya Menon',
      role: 'Verified Patient · Preventive Screening',
    },
    {
      quote:
        'Clear preparation instructions and upfront pricing saved me a lot of guesswork before my fasting blood sugar test. Downloading the verified lab report for my doctor was effortless.',
      name: 'Daniel Brooks',
      role: 'Verified Patient · Diabetes Monitoring',
    },
    {
      quote:
        'Our whole family relies on DIAGOCARE for routine CBC and Vitamin D checks. Having every historical report organized inside one portal makes follow-up visits much smoother.',
      name: 'Kavya Subramanian',
      role: 'Verified Patient · Family Care',
    },
  ];

  const howItWorks = [
    {
      num: '01',
      title: 'Choose Your Test',
      body: 'Browse individual panels or preventive checkups with transparent pricing and fasting guidelines.',
    },
    {
      num: '02',
      title: 'Select a Time Slot',
      body: 'Pick a conflict-free date and morning or afternoon slot for a lab visit or home sample pickup.',
    },
    {
      num: '03',
      title: 'Sample Collection',
      body: 'Certified technicians collect and barcode-label your specimen following strict clinical safety protocols.',
    },
    {
      num: '04',
      title: 'Download Report',
      body: 'Receive pathologist-verified findings directly in your private dashboard as a signed PDF.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#DCEBE4] bg-[#F4FAF7]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-[#117864]">
                Accredited Clinical Diagnostics · Home & Lab Collection
              </p>
              <h1
                className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#263746]"
                style={{ textWrap: 'balance' }}
              >
                Your Health, Our Priority.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#516475] sm:text-lg">
                Book Diagnostic Tests Online – Fast, Easy and Reliable. Browse transparent lab panels, reserve an open appointment slot, and download verified PDF reports securely.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'patient-book' })}
                  className={primaryBtnCls}
                >
                  Book Your Test
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'tests' })}
                  className={secondaryBtnCls}
                >
                  Explore Tests
                </button>
              </div>
              <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-[#DCEBE4] pt-6">
                <div>
                  <dt className="text-xs text-[#516475]">Report Turnaround</dt>
                  <dd className="mt-1 font-display text-xl font-bold tabular-nums text-[#263746]">6–24 hrs</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#516475]">Clinical Accuracy</dt>
                  <dd className="mt-1 font-display text-xl font-bold tabular-nums text-[#263746]">99.8%</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#516475]">Tests Available</dt>
                  <dd className="mt-1 font-display text-xl font-bold tabular-nums text-[#263746]">{tests.length || 10}+</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 overflow-hidden rounded-2xl border border-[#DCEBE4] bg-white sm:h-96 lg:h-full lg:min-h-[420px]">
                <SafeImage
                  src={MEDIA.heroLab}
                  alt="Modern clinical diagnostic laboratory at DIAGOCARE"
                  className="h-full w-full object-cover"
                  fallbackTitle="DIAGOCARE Clinical Laboratory"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#263746]/80 via-[#263746]/35 to-transparent p-6">
                  <p className="text-sm font-semibold text-white">
                    Automated Hematology & Biochemistry Wing
                  </p>
                  <p className="mt-1 text-xs text-[#D5F5E3]">
                    Daily calibration · Barcoded specimen tracking · Pathologist sign-off
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Diagnostic Tests */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#16A085]">Popular Panels</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#263746] sm:text-3xl">
              Popular Diagnostic Tests
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#516475]">
              Routine screenings and preventive blood panels with clear preparation guidance and upfront pricing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'tests' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#117864] hover:text-[#16A085] whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all tests
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {popularTests.map((test) => (
            <article
              key={test.id}
              className="group flex flex-col justify-between rounded-xl border border-[#DCEBE4] bg-white p-6 transition-all duration-200 hover:border-[#16A085] hover:shadow-sm"
            >
              <div>
                <p className="text-xs text-[#516475]">
                  <span>{test.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono">{test.code}</span>
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#263746] group-hover:text-[#117864] transition-colors">
                  {test.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#516475]">
                  {test.description}
                </p>
                <p className="mt-4 text-xs text-[#516475]">
                  Report ready in <span className="font-medium text-[#263746]">{test.reportTime}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {test.parameters.length} parameters
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#EDF5F1] pt-4">
                <span className="font-display text-xl font-bold tabular-nums text-[#263746]">
                  {formatCurrency(test.price)}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'test-detail', testId: test.id })}
                    className="text-xs font-semibold text-[#516475] hover:text-[#117864] whitespace-nowrap cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'patient-book', testId: test.id })}
                    className="rounded-lg bg-[#16A085] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#117864] whitespace-nowrap cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Healthcare Services Bento */}
      <section className="border-y border-[#DCEBE4] bg-[#F4FAF7]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#16A085]">Clinical Services</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#263746] sm:text-3xl">
              Comprehensive Diagnostic Care
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-[#DCEBE4] bg-white lg:col-span-6">
              <div className="h-56 overflow-hidden">
                <SafeImage
                  src={MEDIA.bloodTesting}
                  alt="Diagnostic blood testing specimen tray"
                  className="h-full w-full object-cover"
                  fallbackTitle="Clinical Pathology"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-lg font-semibold text-[#263746]">
                  Clinical Pathology & Blood Chemistry
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#516475]">
                  Automated hematology, lipid, thyroid, hepatic, and renal analyzers calibrated daily for reliable, reproducible reference measurements.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#DCEBE4] bg-white lg:col-span-3">
              <div className="h-56 overflow-hidden">
                <SafeImage
                  src={MEDIA.homeCollection}
                  alt="Home sample collection phlebotomist visit"
                  className="h-full w-full object-cover"
                  fallbackTitle="Home Collection"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-base font-semibold text-[#263746]">
                  Home Sample Collection
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#516475]">
                  Trained phlebotomists visit your doorstep with sterile cold-chain kits on your chosen morning slot.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#DCEBE4] bg-white lg:col-span-3">
              <div className="h-56 overflow-hidden">
                <SafeImage
                  src={MEDIA.molecularLab}
                  alt="High precision clinical microscope"
                  className="h-full w-full object-cover"
                  fallbackTitle="Microscopy & Review"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-base font-semibold text-[#263746]">
                  Pathologist Verification
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#516475]">
                  Every out-of-range reading receives direct microscopic confirmation and signed medical commentary.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose & How It Works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#16A085]">Why Choose DIAGOCARE</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#263746] sm:text-3xl">
              Built for clinical trust and everyday convenience
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#516475]">
              We eliminate waiting room delays and confusing billing with real-time slot locking, encrypted records, and clear physician-ready PDF reports.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D5F5E3] text-[#117864]">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#263746]">Private, Authorized Reports</h3>
                  <p className="mt-0.5 text-sm text-[#516475]">Each PDF report is accessible strictly to its verified patient account.</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D5F5E3] text-[#117864]">
                  <Clock className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#263746]">Conflict-Free Scheduling</h3>
                  <p className="mt-0.5 text-sm text-[#516475]">Live slot availability prevents double bookings and reduces lab wait times.</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D5F5E3] text-[#117864]">
                  <FileCheck2 className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#263746]">Structured Digital PDFs</h3>
                  <p className="mt-0.5 text-sm text-[#516475]">Download clean reference tables ready to share directly with your clinician.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#16A085]">How It Works</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#263746] sm:text-3xl">
              From online booking to verified report
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 border-t border-[#DCEBE4] pt-8">
              {howItWorks.map((step) => (
                <div key={step.num}>
                  <span className="font-mono text-xs font-semibold text-[#16A085]">{step.num}.</span>
                  <h3 className="mt-2 font-display text-base font-semibold text-[#263746]">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#516475]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-[#DCEBE4] bg-[#F4FAF7]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-semibold text-[#16A085]">Patient Stories</p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#263746] sm:text-3xl">
            Trusted by families across the community
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="flex flex-col justify-between rounded-xl border border-[#DCEBE4] bg-white p-6">
                <blockquote className="text-sm leading-relaxed text-[#263746]">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-[#EDF5F1] pt-4">
                  <div className="font-display text-sm font-semibold text-[#263746]">{t.name}</div>
                  <div className="mt-0.5 text-xs text-[#516475]">{t.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Callout */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#117864] px-8 py-10 text-white md:flex-row md:items-center md:px-12">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Need help choosing the right diagnostic panel?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#D5F5E3]">
              Speak with our clinical desk or schedule your home sample collection in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'contact' })}
              className="rounded-lg border border-white/30 bg-transparent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer"
            >
              Contact Lab Desk
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'patient-book' })}
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#117864] transition-colors hover:bg-[#F4FAF7] whitespace-nowrap cursor-pointer"
            >
              Book Appointment
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function AboutPage({ onNavigate }: { onNavigate: (r: Route) => void }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold text-[#16A085]">About DIAGOCARE</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#263746] sm:text-4xl">
            Precision laboratory medicine made accessible online
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#516475] sm:text-base">
            DIAGOCARE, owned and operated by Mohammed Rafiq, connects patients directly with certified clinical pathologists through a fast, transparent digital booking experience. From routine hematology to comprehensive preventive health screening, every specimen is tracked from collection to verified PDF delivery.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#DCEBE4] pt-6">
            <div>
              <div className="font-display text-2xl font-bold tabular-nums text-[#117864]">24 hrs</div>
              <div className="mt-1 text-xs text-[#516475]">Standard maximum turnaround for routine panels</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold tabular-nums text-[#117864]">100%</div>
              <div className="mt-1 text-xs text-[#516475]">Digital report verification & barcode labeling</div>
            </div>
          </div>
          <div className="mt-8">
            <button type="button" onClick={() => onNavigate({ name: 'tests' })} className={primaryBtnCls}>
              Explore Diagnostic Tests
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="h-80 overflow-hidden rounded-2xl border border-[#DCEBE4] lg:h-full lg:min-h-[380px]">
            <SafeImage
              src={MEDIA.aboutTeam}
              alt="DIAGOCARE clinical pathology specialists reviewing lab results"
              className="h-full w-full object-cover"
              fallbackTitle="DIAGOCARE Pathology Team"
            />
          </div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[#DCEBE4] pt-12 md:grid-cols-3">
        <div>
          <FlaskConical className="h-5 w-5 text-[#16A085]" />
          <h3 className="mt-3 font-display text-base font-semibold text-[#263746]">Daily Quality Calibration</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#516475]">
            Multi-level internal quality controls run each morning prior to patient sample analysis across all chemistry and hematology lines.
          </p>
        </div>
        <div>
          <HomeIcon className="h-5 w-5 text-[#16A085]" />
          <h3 className="mt-3 font-display text-base font-semibold text-[#263746]">Safe Home Collection</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#516475]">
            Single-use sterile vacutainers and temperature-controlled transport carriers preserve specimen stability from home to bench.
          </p>
        </div>
        <div>
          <ShieldCheck className="h-5 w-5 text-[#16A085]" />
          <h3 className="mt-3 font-display text-base font-semibold text-[#263746]">Confidential Patient Portal</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#516475]">
            Role-based access controls ensure diagnostic reports and medical records are viewed solely by the authorized patient and lab staff.
          </p>
        </div>
      </div>
    </div>
  );
}

export function TestsCatalogPage({
  tests,
  initialCategory,
  onNavigate,
}: {
  tests: DiagnosticTest[];
  initialCategory?: string;
  onNavigate: (r: Route) => void;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory || 'All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(tests.map((t) => t.category)));
    return ['All', ...unique];
  }, [tests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tests.filter((t) => {
      const catOk = category === 'All' || t.category === category;
      const qOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [tests, search, category]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCEBE4] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold text-[#16A085]">Diagnostic Directory</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#263746]">
            Diagnostic Tests & Packages
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#516475]">
            Compare transparent pricing, preparation requirements, and report timelines across our accredited laboratory catalog.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7F91A0]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search CBC, thyroid, vitamin..."
            className={`${inputCls} pl-9`}
            aria-label="Search diagnostic tests"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-[#16A085] text-white'
                : 'border border-[#DCEBE4] bg-[#F4FAF7] text-[#263746] hover:border-[#16A085]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No diagnostic tests matched your filter"
            description="Try clearing your search term or selecting a different category to view available laboratory panels."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setCategory('All');
            }}
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((test) => (
            <article
              key={test.id}
              className="flex flex-col justify-between rounded-xl border border-[#DCEBE4] bg-white p-6 transition-colors hover:border-[#16A085]"
            >
              <div>
                <p className="text-xs text-[#516475]">
                  <span>{test.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono">{test.code}</span>
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold text-[#263746]">
                  {test.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#516475]">
                  {test.description}
                </p>
                <dl className="mt-4 space-y-1.5 border-t border-[#EDF5F1] pt-3 text-xs text-[#516475]">
                  <div className="flex justify-between gap-2">
                    <dt>Sample</dt>
                    <dd className="text-right font-medium text-[#263746]">{test.sampleType}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>Report Time</dt>
                    <dd className="text-right font-medium text-[#263746]">{test.reportTime}</dd>
                  </div>
                </dl>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[#EDF5F1] pt-4">
                <span className="font-display text-xl font-bold tabular-nums text-[#263746]">
                  {formatCurrency(test.price)}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'test-detail', testId: test.id })}
                    className="text-xs font-semibold text-[#516475] hover:text-[#117864] whitespace-nowrap cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'patient-book', testId: test.id })}
                    className="rounded-lg bg-[#16A085] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#117864] whitespace-nowrap cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function TestDetailPage({
  test,
  onNavigate,
}: {
  test: DiagnosticTest | undefined;
  onNavigate: (r: Route) => void;
}) {
  if (!test) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Diagnostic test not found"
          description="The requested laboratory test may have been updated or removed from the catalog."
          actionLabel="Browse All Tests"
          onAction={() => onNavigate({ name: 'tests' })}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <button
        type="button"
        onClick={() => onNavigate({ name: 'tests' })}
        className="text-sm font-medium text-[#117864] hover:underline cursor-pointer"
      >
        ← Back to Diagnostic Tests
      </button>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-xs text-[#516475]">
            <span>{test.category}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono">{test.code}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#263746]">
            {test.name}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#516475]">{test.description}</p>

          <div className="mt-8 border-t border-[#DCEBE4] pt-6">
            <h2 className="font-display text-base font-semibold text-[#263746]">Preparation Instructions</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#516475]">{test.preparation}</p>
          </div>

          <div className="mt-8 border-t border-[#DCEBE4] pt-6">
            <h2 className="font-display text-base font-semibold text-[#263746]">
              Included Parameters ({test.parameters.length})
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {test.parameters.map((param) => (
                <li
                  key={param}
                  className="flex items-center justify-between rounded-lg bg-[#F4FAF7] px-4 py-2.5 text-sm text-[#263746]"
                >
                  <span>{param}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-[#DCEBE4] bg-[#F4FAF7] p-6">
            <p className="text-xs text-[#516475]">Standard Laboratory Fee</p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#263746]">
              {formatCurrency(test.price)}
            </p>
            <dl className="mt-6 space-y-3 border-t border-[#DCEBE4] pt-5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-[#516475]">Sample Type</dt>
                <dd className="text-right font-medium text-[#263746]">{test.sampleType}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#516475]">Report Delivery</dt>
                <dd className="text-right font-medium text-[#263746]">{test.reportTime}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#516475]">Collection</dt>
                <dd className="text-right font-medium text-[#263746]">Lab or Home</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'patient-book', testId: test.id })}
              className={`${primaryBtnCls} mt-6 w-full`}
            >
              Book Now
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Test Preparation Question');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      setStatus({ type: 'ok', text: res.message });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setStatus({ type: 'err', text: err instanceof Error ? err.message : 'Unable to send message.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold text-[#16A085]">Contact Us</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#263746]">
            Reach our clinical support desk
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#516475]">
            Have questions about fasting requirements, home sample collection coverage, or accessing a completed lab report? Our team is here to help.
          </p>

          <dl className="mt-8 space-y-5 border-t border-[#DCEBE4] pt-8 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#16A085]" />
              <div>
                <dt className="font-semibold text-[#263746]">DIAGOCARE Diagnostic Center</dt>
                <dd className="mt-0.5 text-[#516475]">Owner: Mohammed Rafiq</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#16A085]" />
              <div>
                <dt className="font-semibold text-[#263746]">Patient Helpline</dt>
                <dd className="mt-0.5 tabular-nums text-[#516475]">8778878693 · Mon–Sat, 7:00 AM – 6:00 PM</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#16A085]" />
              <div>
                <dt className="font-semibold text-[#263746]">Email Support</dt>
                <dd className="mt-0.5 text-[#516475]">rafiraheem09@gmail.com</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="rounded-2xl border border-[#DCEBE4] bg-[#F4FAF7] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#263746]">Send an Inquiry</h2>
            {status && (
              <div
                className={`rounded-lg px-4 py-3 text-sm ${
                  status.type === 'ok'
                    ? 'bg-[#D5F5E3] text-[#0E6251] font-medium'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {status.text}
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Full Name">
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                  placeholder="Your full name"
                />
              </Field>
              <Field label="Email Address">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                  placeholder="you@example.com"
                />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Phone Number (Optional)">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputCls}
                  placeholder="+91 98765 43210"
                />
              </Field>
              <Field label="Subject">
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls}>
                  <option>Test Preparation Question</option>
                  <option>Home Sample Collection</option>
                  <option>Billing & Payment Support</option>
                  <option>Diagnostic Report Inquiry</option>
                  <option>General Feedback</option>
                </select>
              </Field>
            </div>
            <Field label="Message">
              <textarea
                required
                minLength={10}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={inputCls}
                placeholder="How can our laboratory team assist you?"
              />
            </Field>
            <button type="submit" disabled={submitting} className={primaryBtnCls}>
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
