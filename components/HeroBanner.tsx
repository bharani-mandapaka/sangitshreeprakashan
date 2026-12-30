import Image from 'next/image';
import Link from 'next/link';

// Photos from Unsplash (Unsplash License), saved in public/banner.
const PICS = [
  { src: '/banner/sitar.jpg', alt: 'A hand playing the sitar' },
  { src: '/banner/harmonium.jpg', alt: 'A musician playing the harmonium' },
  { src: '/banner/ghungroo.jpg', alt: "A dancer's feet with ghungroos" },
];

export default function HeroBanner() {
  return (
    // The top padding keeps the see-through menu on the dark background, where it stays readable.
    <section className="bg-dark pt-20">
      <div className="bg-[#4a070c] text-[#fbf1dc] grid md:grid-cols-[5fr_6fr] md:h-[calc(100vh-5rem)] md:min-h-[520px]">
        <div className="flex flex-col justify-center items-center text-center md:items-start md:text-left px-6 lg:pl-[5vw] py-10">
          <h1 className="font-cinzel font-black text-3xl sm:text-4xl md:text-3xl lg:text-[3.2vw] 2xl:text-[3.5rem] !leading-[1.25]">
            Every musician <br />starts with <span className="text-[#d9b23c]">Sa</span>
          </h1>
          <p className="mt-4 text-base lg:text-lg">
            Learn the rest with <strong className="whitespace-nowrap">Sangit Shree Prakashan.</strong>
          </p>
          <Link href="/books" className="mt-6 rounded-full bg-[#c9a227] text-[#1c0305] px-9 py-3 font-cinzel text-sm font-bold hover:opacity-90 transition-opacity">
            Browse Books
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-3 p-4 lg:pr-8 h-[420px] md:h-full min-h-0">
          {PICS.map((p, i) => (
            <div key={p.src} className={`relative min-h-0 overflow-hidden rounded-full border-4 md:border-[6px] border-[#c9a227] ${i === 1 ? 'mb-10' : 'mt-10'}`}>
              <Image src={p.src} alt={p.alt} fill priority sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
