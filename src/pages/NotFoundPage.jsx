import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import { PageTransition } from '../components/MotionPrimitives';

export default function NotFoundPage() {
  return (
    <PageTransition>
      <PageMeta title="Page Not Found" description="The page you requested could not be found on HUMN." />
      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto flex max-w-[720px] flex-col items-center justify-center px-4 text-center">
          <p className="label-micro text-stone-accessible">404 • Page Not Found</p>
          <h1 className="text-hero-fluid mt-3 font-bold uppercase text-ink-black">
            Lost in transit.
          </h1>
          <p className="mt-4 max-w-md text-[15px] text-stone-accessible">
            That page doesn&apos;t exist—but our message-driven graphic tees do. Head back home or
            jump straight into the collection.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/shop"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white hover:opacity-90"
            >
              <span>Shop the Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[48px] items-center rounded-full border border-hairline bg-pure-white px-7 text-sm font-medium text-ink-black hover:border-ink-black"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
