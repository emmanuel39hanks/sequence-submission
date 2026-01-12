'use client';

import Link from "next/link";
import Image from "next/image";
import { Navbar } from "./components/Navbar";
import { Button } from "./components/ui/Button";
import { BlurReveal } from "./components/ui/BlurReveal";
import { ParallaxImage } from "./components/ui/ParallaxImage";
import { motion, useScroll, useTransform } from "framer-motion";
import { Chart, DocumentCopy, ShieldSecurity } from "iconsax-reactjs";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect } from "react";

export default function Home() {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 100]);
  const router = useRouter();
  const isAuthenticated = useQuery(api.auth.getCurrentUser);

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/console");
    }
  }, [isAuthenticated, router]);

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  // ... inside Layout ...
  <motion.div
    style={{ y: heroY }}
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.8, delay: 0.2 }}
    className="relative h-[400px] w-full lg:h-[700px] flex items-center justify-center p-8 lg:p-0 lg:col-span-12 xl:col-span-5"
  >
    {/* Hero Asset */}
    <Image
      src="/hero-3d.png"
      alt="Abstract AI Financial Data"
      width={1000}
      height={1000}
      className="object-contain scale-125"
      priority
    />
  </motion.div>

  return (
    <div className="min-h-screen font-sans selection:bg-black/10 overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-28 md:pb-32 px-6 overflow-hidden">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial="initial"
              animate="animate"
              variants={fadeInUp}
              className="flex flex-col items-center text-center lg:items-start lg:text-left gap-6 lg:col-span-7"
            >
              <h1 className="text-4xl font-semibold tracking-tight text-black sm:text-5xl lg:text-7xl">
                Turn documents into actionable data
              </h1>

              <p className="text-xl text-zinc-600 max-w-2xl mx-auto lg:mx-0">
                Sequence helps Administrative Agents extract obligations, monitor covenants, and draft waivers instantly, so nothing gets missed across the life of a deal.
              </p>

              <div className="flex gap-4 pt-4 justify-center lg:justify-start">
                <Link href="/demo">
                  <Button className="h-12 px-8 text-base">
                    Try Demo
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative h-[400px] w-full lg:h-[700px] flex items-center justify-center p-8 lg:p-0 lg:col-span-12 xl:col-span-5"
            >
              {/* Hero Asset */}
              <Image
                src="/hero-3d.png"
                alt="Abstract AI Financial Data"
                width={1000}
                height={1000}
                className="object-contain scale-125"
                priority
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-16 md:py-24 bg-white rounded-[2rem] md:rounded-[3rem] mx-4 sm:mx-8 relative z-10">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-semibold tracking-tight text-black sm:text-4xl mb-4">
              The Problem
            </h2>
            <p className="text-lg text-zinc-600">
              Administrative Agents track hundreds of covenants and obligations manually. When a breach happens, drafting a waiver takes hours of legal cross-referencing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="p-8 rounded-3xl bg-[#F4F0EC]/50 hover:bg-[#F4F0EC] transition-colors group">
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm group-hover:scale-110 transition-transform">
                <DocumentCopy size="32" color="#000000" variant="Bulk" />
              </div>
              <h3 className="text-xl font-medium mb-2">Painful Waiver Production</h3>
              <p className="text-zinc-600">Drafting a waiver letter requires hours of cross-referencing definitions and clauses manually.</p>
            </div>
            <div className="p-8 rounded-3xl bg-[#F4F0EC]/50 hover:bg-[#F4F0EC] transition-colors group">
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm group-hover:scale-110 transition-transform">
                <Chart size="32" color="#000000" variant="Bulk" />
              </div>
              <h3 className="text-xl font-medium mb-2">Missed Covenants</h3>
              <p className="text-zinc-600">Financial ratios buried in PDFs often go unchecked until it's too late, leading to technical defaults.</p>
            </div>
            <div className="p-8 rounded-3xl bg-[#F4F0EC]/50 hover:bg-[#F4F0EC] transition-colors group">
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm group-hover:scale-110 transition-transform">
                <ShieldSecurity size="32" color="#000000" variant="Bulk" />
              </div>
              <h3 className="text-xl font-medium mb-2">Hidden Risks</h3>
              <p className="text-zinc-600">Missed reporting obligations and last-minute changes create major compliance risks.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section id="solutions" className="py-16 md:py-32 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

            <div className="order-2 lg:order-1 relative lg:sticky lg:top-32 h-[500px] flex items-center justify-center">
              <Image
                src="/feature-extraction.png"
                alt="Document Transformation"
                width={700}
                height={600}
                className="object-contain"
              />
              {/* Decorative element behind sticky image */}
              <div className="absolute inset-0 bg-gray-500/5 blur-3xl -z-10 rounded-full scale-75 animate-pulse" />
            </div>

            <div className="order-1 lg:order-2 space-y-24 py-12">
              <div>
                <BlurReveal
                  text="From document to live obligations, automatically"
                  className="text-3xl font-semibold tracking-tight text-black sm:text-5xl mb-6"
                  as="h2"
                />
                <p className="text-xl text-zinc-600 mb-8">
                  Sequence converts loan agreements into a live "Action Center"—automatically surfacing breaches and drafting the necessary legal waivers for you.
                </p>
              </div>

              <ul className="space-y-12">
                {[
                  {
                    title: "Extracts key commercial and compliance terms",
                    desc: "Instantly identify leverage ratios, reporting deadlines, and negative covenants."
                  },
                  {
                    title: "Identifies and tracks borrower obligations",
                    desc: "Our Action Center prioritizes what needs attention, from breaches to upcoming renewals."
                  },
                  {
                    title: "Normalises data across documents",
                    desc: "Standardise diverse document formats into a single, clean data schema."
                  },
                  {
                    title: "Drafts waivers in one click",
                    desc: "Generate legal-grade waiver letters populated with breach details instantly."
                  }
                ].map((item, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="flex items-start gap-4 p-6 rounded-2xl hover:bg-zinc-50 transition-colors"
                  >
                    <div className="h-8 w-8 rounded-full bg-black flex-shrink-0 flex items-center justify-center text-white text-sm mt-1">✓</div>
                    <div>
                      <h4 className="text-lg font-bold text-zinc-900 mb-2">{item.title}</h4>
                      <p className="text-zinc-600">{item.desc}</p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* What Sequence Extracts (Bento Grid) */}
      <section id="features" className="py-16 md:py-24 bg-black text-white rounded-[2rem] md:rounded-[3rem] mx-4 sm:mx-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl mb-4">
              What Sequence Extracts
            </h2>
            <p className="text-zinc-400">
              Delivered as clean tables, summaries, and structured data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            {/* Card 1 - Parties (Large Card) */}
            <div className="col-span-1 md:col-span-4 p-6 md:p-10 rounded-3xl bg-zinc-900 border border-zinc-800 flex flex-col md:flex-row justify-between relative overflow-hidden group">
              <div className="relative z-10 max-w-md">
                <h3 className="text-3xl font-medium mb-4">Parties & Roles</h3>
                <p className="text-lg text-zinc-400 leading-relaxed mb-6">
                  Identify every entity involved in the deal. Sequence automatically extracts Lenders, Borrowers, Administrative Agents, and Guarantors, mapping their roles and relationships.
                </p>
                <div className="text-xs font-mono text-zinc-500 bg-zinc-950/50 px-3 py-1 rounded-full inline-block border border-zinc-800">
                  ENTITY_MAPPING
                </div>
              </div>
              <div className="mt-8 md:mt-0 relative z-10 flex items-end justify-end">
                <ParallaxImage
                  src="/feature-collaboration.png"
                  alt="Collaboration"
                  width={320}
                  height={320}
                  className="w-auto h-auto opacity-90 transition-transform duration-500 group-hover:scale-105"
                  depth={-0.2}
                />
              </div>
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
            </div>

            {/* Card 2 - Amounts (Tall Card) */}
            <div className="col-span-1 md:col-span-2 p-6 md:p-10 rounded-3xl bg-zinc-900 border border-zinc-800 flex flex-col relative overflow-hidden group">
              <h3 className="text-xl font-medium mb-3">Loan Amounts</h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-8">
                Capture all currencies, tranches, and commitment schedules with precision.
              </p>
              <div className="flex-1 flex justify-center items-center relative min-h-[160px]">
                <ParallaxImage
                  src="/feature-analysis.png"
                  alt="Analysis"
                  width={200}
                  height={200}
                  className="object-contain transition-transform duration-500 group-hover:scale-110"
                  depth={0.3}
                />
              </div>
            </div>

            {/* Card 3 - Covenants (Tall Card) */}
            <div className="col-span-1 md:col-span-2 p-6 md:p-10 rounded-3xl bg-zinc-900 border border-zinc-800 flex flex-col relative overflow-hidden group">
              <h3 className="text-xl font-medium mb-3">Financial Covenants</h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-8">
                Identify & Track leverage ratios, Interest Coverage, and Net Worth requirements.
              </p>
              <div className="flex-1 flex justify-center items-center relative min-h-[160px]">
                <ParallaxImage
                  src="/feature-accuracy.png"
                  alt="Accuracy"
                  width={200}
                  height={200}
                  className="object-contain transition-transform duration-500 group-hover:scale-110"
                  depth={0.3}
                />
              </div>
            </div>

            {/* Card 4 - Dates & Deadlines (Large Card) */}
            <div className="col-span-1 md:col-span-4 p-6 md:p-10 rounded-3xl bg-zinc-900 border border-zinc-800 flex flex-col md:flex-row justify-between relative overflow-hidden group">
              <div className="flex-1 relative z-10">
                <h3 className="text-3xl font-medium mb-4">Notice & Events</h3>
                <p className="text-lg text-zinc-400 leading-relaxed mb-6">
                  Never miss a critical date. From Maturity Dates to Reporting Deadlines and optionality windows, Sequence surfaces every timeline that matters.
                </p>
                <div className="flex gap-2">
                  <div className="text-xs font-mono text-zinc-500 bg-zinc-950/50 px-3 py-1 rounded-full inline-block border border-zinc-800">
                    TIMELINE_Extraction
                  </div>
                  <div className="text-xs font-mono text-zinc-500 bg-zinc-950/50 px-3 py-1 rounded-full inline-block border border-zinc-800">
                    ALERTS
                  </div>
                </div>
              </div>
              <div className="w-full md:w-64 mt-8 md:mt-0 relative z-10 flex-shrink-0 flex justify-center md:block">
                <ParallaxImage
                  src="/feature-deadlines.png"
                  alt="Deadlines"
                  width={300}
                  height={300}
                  className="w-full h-auto object-contain transition-transform duration-500 group-hover:scale-105"
                  depth={-0.2}
                />
              </div>
              {/* Subtle background glow */}
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 blur-3xl rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>
          </div>
        </div>
      </section>

      {/* Why It Matters */}
      <section id="impact" className="py-24 md:py-32 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16">
            <h2 className="text-3xl font-semibold tracking-tight text-black sm:text-5xl mb-6">
              Real impact for real loan markets
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "Efficiency", desc: "Reduce document review time dramatically.", img: "/feature-efficiency.png" },
              { title: "Accuracy", desc: "Minimise manual errors and inconsistencies.", img: "/feature-security.png" },
              { title: "Transparency", desc: "Shared understanding across parties.", img: "/feature-integration.png" },
              { title: "Scalability", desc: "Standardised data across portfolios.", img: "/feature-scalability.png" },
            ].map((item, i) => (
              <div key={i} className="group">
                <div className="h-64 mb-6 bg-white border border-zinc-100 rounded-3xl flex items-center justify-center p-6 transition-transform group-hover:scale-[1.02]">
                  <Image src={item.img} alt={item.title} width={180} height={180} className="object-contain" />
                </div>
                <h3 className="text-xl font-medium mb-2">{item.title}</h3>
                <p className="text-zinc-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-white mx-4 sm:mx-8 rounded-[2rem] md:rounded-[3rem] mb-8">
        <div className="mx-auto max-w-3xl text-center px-6">
          <h2 className="text-4xl font-semibold tracking-tight text-black sm:text-5xl mb-6">
            The Future of Loan Operations
          </h2>
          <p className="text-xl text-zinc-600 mb-10">
            Loan markets don’t need more documents. They need better data. Sequence is infrastructure, not a replacement for people, but a force multiplier.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button className="w-full sm:w-auto h-14 px-8 text-lg">
              Get Started Now
            </Button>
            <Button variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg">
              Contact Sales
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative pt-24 pb-12 bg-[#F4F0EC] overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start mb-24 gap-12">
            <div>
              <h4 className="text-lg font-bold mb-4">Sequence</h4>
              <p className="text-zinc-500 max-w-xs">
                Turn loan documents into structured, actionable data.
              </p>
            </div>

            <div className="flex flex-wrap gap-8 items-center">
              <Link href="#features" className="text-sm text-zinc-500 hover:text-black">Features</Link>
              <Link href="#solutions" className="text-sm text-zinc-500 hover:text-black">Solutions</Link>
              <Link href="/demo" className="text-sm text-zinc-500 hover:text-black">Demo</Link>
            </div>
          </div>

          <div className="flex justify-between items-end border-t border-black/5 pt-8">
            <div className="text-sm text-zinc-400">
              © 2026 Sequence. All rights reserved.
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              Built with <span className="text-red-500">♥</span>
            </div>
          </div>
        </div>

        {/* Giant Background Text */}
        <div className="absolute inset-x-0 bottom-0 pointer-events-none select-none flex justify-center overflow-hidden">
          <span className="text-[20vw] leading-[0.8] font-bold text-black/5 tracking-tighter whitespace-nowrap mb-24 md:-mb-10">
            SEQUENCE
          </span>
        </div>
      </footer>

    </div>
  );
}
