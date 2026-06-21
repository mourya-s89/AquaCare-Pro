import React from 'react';
import { ShieldCheck, Award, Users, Milestone, Target, Heart } from 'lucide-react';

export default function AboutPage() {
  const values = [
    {
      title: 'Our Mission',
      desc: 'To deliver safe, smart, and sustainable water purification systems that protect health and elevate the standard of living for homes and businesses.',
      icon: Target,
      color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/30'
    },
    {
      title: 'Our Vision',
      desc: 'To lead the water tech sector by integrating IoT sensors, predictive maintenance intelligence, and environment-friendly filtration components.',
      icon: EyeIcon, // custom helper
      color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
    },
    {
      title: 'Our Care',
      desc: 'To support clean water causes by directing a share of our commercial earnings toward setting up free community water centers.',
      icon: Heart,
      color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/30'
    }
  ];

  const team = [
    { name: 'Dr. Aris Vance', role: 'Founder & CEO', bio: 'Former environmental tech advisor at WHO, with 20+ years in hydrology.' },
    { name: 'Meera Rao', role: 'Head of Engineering', bio: 'Pioneered our patented multi-channel RO membrane casing structures.' },
    { name: 'David Carter', role: 'Customer Success Director', bio: 'Ensures our 24-hour service engineer network matches maximum performance.' }
  ];

  const certifications = [
    { name: 'ISO 9001:2015', authority: 'International Standards Org', desc: 'Validates our operations, customer service protocols, and service processes.' },
    { name: 'Water Quality Ass. Gold Seal', authority: 'WQA International', desc: 'Certifies our RO membranes and pre-filters meet rigorous contaminant reduction criteria.' },
    { name: 'CE Safety Certificate', authority: 'European Conformity', desc: 'Verifies the electronic safety standards of our active UV sterilizers.' }
  ];

  const achievements = [
    { year: '2016', title: 'AquaCare Pro Founded', desc: 'Started Hyderabad operations with a small home filtration setup.' },
    { year: '2019', title: '1,000+ Corporate Clients', desc: 'Contracted out commercial systems to schools, hospitals, and tech parks.' },
    { year: '2022', title: 'Smart Platform Launch', desc: 'Pioneered QR code warranty registration and automated maintenance schedules.' },
    { year: '2025', title: '5,000+ Active Clients', desc: 'Expanded across multiple states with positive consumer growth.' }
  ];

  return (
    <div className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
      
      {/* 1. Introduction Hero */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <span className="text-xs font-bold text-sky-500 bg-sky-50 dark:bg-sky-950/30 px-3 py-1 rounded-full uppercase tracking-wider">
          Our Roots
        </span>
        <h1 className="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
          The Story Behind AquaCare Pro
        </h1>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
          Founded on a simple belief that clean drinking water is a fundamental human right, AquaCare Pro combines state-of-the-art filtration engineering with modern software platforms to offer the best water safety ecosystem available.
        </p>
      </section>

      {/* 2. Mission, Vision, Values */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {values.map((v, idx) => {
          const Icon = v.icon;
          return (
            <div key={idx} className="glass-card p-8 rounded-3xl flex flex-col items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${v.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white mt-2">{v.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {v.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* 3. Achievements timeline */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Key Milestones
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            A timeline of how we grew from a small start-up into a trusted purification partner.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {achievements.map((ach, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl relative border-l-4 border-l-sky-500">
              <div className="text-2xl font-black text-sky-500 select-none">{ach.year}</div>
              <h4 className="font-bold text-sm text-slate-800 dark:text-white mt-2">{ach.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {ach.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Leadership Team */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Meet the Experts
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            The dedicated team building water technology and supporting our customer success.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {team.map((member, idx) => (
            <div key={idx} className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-sky-100 dark:bg-sky-950/20 text-sky-500 flex items-center justify-center text-xl font-bold mb-4">
                {member.name.substring(0, 1)}
              </div>
              <h4 className="font-bold text-base text-slate-800 dark:text-white">{member.name}</h4>
              <p className="text-xs text-sky-500 font-semibold">{member.role}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed max-w-xs">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Quality Certifications */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Quality & Certifications
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            Our systems meet rigorous testing parameters for chemical, physical, and electric safety.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {certifications.map((cert, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl flex gap-4">
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 shrink-0 h-fit">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-white">{cert.name}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{cert.authority}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  {cert.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

// Inline helper icon for Vision
function EyeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
      />
    </svg>
  );
}
