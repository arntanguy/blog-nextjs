// Import global css style
import { Metadata } from 'next';
import '@/app/ui/global.css';
import { teko, prozaLibre } from '@/app/ui/fonts';
import Footer from '@/app/components/Footer';
import BlogBanner from '@/app/components/BlogBanner';


export default function RootLayout({
  children,
}: {
    children: React.ReactNode;
  }) {
  return (
    <>
    <BlogBanner image="/header.jpg" imageAlt="Mountain landscape" align="center">
      <h1 className={`${teko.className} text-5xl font-extrabold uppercase leading-none tracking-wide text-white sm:text-7xl lg:text-9xl`}>
        Arnaud Tanguy
      </h1>
      <p className={`${prozaLibre.className} mt-5 text-center text-sm font-semibold uppercase tracking-[0.25em] text-white/80 sm:text-lg lg:text-2xl`}>
        Mountaineering · Ice Climbing · Photography
      </p>
    </BlogBanner>
      {children}
      <Footer />
      </>
  );
}
