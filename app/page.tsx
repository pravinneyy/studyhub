"use client";

import React from 'react';
import {
  BookOpen,
  Search,
  Sparkles,
  FileText,
  Users,
  MessageSquare,
  Zap,
  CheckCircle,
  BarChart2,
  Github,
  Linkedin,
  Twitter,
  Youtube
} from 'lucide-react';
import {
  SignInButton,
  SignUpButton,
} from '@clerk/nextjs'; // --- REAL Clerk components
import { motion } from 'framer-motion';
import Link from 'next/link'; // --- REAL Next.js Link

/**
 * Main Landing Page Component
 */
export default function Page() {

  const heroVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    },
  };

  const featureVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { 
        delay: i * 0.15,
        duration: 0.5,
        ease: "easeOut" 
      }
    }),
  };
  
  const sectionVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: 0.2
      }
    },
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 to-black text-gray-100 overflow-x-hidden">
      
      {/* --- Header --- */}
      <header className="max-w-7xl mx-auto px-4 py-5 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-7 h-7 text-blue-400" />
          <span className="text-xl font-bold text-white">StudyHub</span>
        </div>
        <div className="flex items-center space-x-4">
          <SignInButton mode="modal" redirectUrl="/dashboard">
            <motion.button 
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Sign In
            </motion.button>
          </SignInButton>
          <SignUpButton mode="modal" redirectUrl="/dashboard">
            <motion.button 
              className="px-5 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
              whileHover={{ scale: 1.05, boxShadow: "0px 4px 20px rgba(59, 130, 246, 0.5)" }}
              whileTap={{ scale: 0.95 }}
            >
              Sign Up
            </motion.button>
          </SignUpButton>
        </div>
      </header>

      {/* --- Hero Section --- */}
      <main className="max-w-7xl mx-auto px-4">
        <motion.section 
          className="py-24 md:py-32 text-center" // <-- UPDATED
          initial="hidden"
          animate="visible"
          variants={heroVariants}
        >
          <div>
            <motion.h1 
              className="text-6xl md:text-7xl font-extrabold text-white leading-tight max-w-4xl mx-auto" // <-- UPDATED
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              Your AI-Powered <span className="text-blue-400">Study Community</span>
            </motion.h1>
            <motion.p 
              className="mt-6 text-lg text-gray-300 max-w-2xl mx-auto" // <-- UPDATED
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              Stop studying alone. Ask questions, share resources, and get instant, AI-powered help from a community built for students.
            </motion.p>
            <motion.div 
              className="mt-10 flex items-center justify-center gap-4" // <-- UPDATED
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <SignUpButton mode="modal" redirectUrl="/dashboard">
                <motion.button 
                  className="px-8 py-3 text-base font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                  whileHover={{ scale: 1.05, boxShadow: "0px 4px 20px rgba(59, 130, 246, 0.5)" }}
                  whileTap={{ scale: 0.95 }}
                >
                  Get Started for Free
                </motion.button>
              </SignUpButton>
              <Link href="/dashboard" passHref>
                <motion.button 
                  className="px-8 py-3 text-base font-semibold bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Open Dashboard
                </motion.button>
              </Link>
            </motion.div>
          </div>
          {/* --- REMOVED IMAGE --- */}
        </motion.section>

        {/* --- How It Works Section --- */}
        <motion.section 
          className="py-24"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={sectionVariants}
        >
          <h2 className="text-4xl font-bold text-center text-white mb-4">How It Works</h2>
          <p className="text-lg text-gray-400 text-center mb-16 max-w-2xl mx-auto">
            Get help in three simple steps.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Users className="w-10 h-10" />}
              title="1. Join a Hub"
              description="Find and join communities for your specific subjects, from Physics to Philosophy."
              index={0}
            />
            <FeatureCard
              icon={<MessageSquare className="w-10 h-10" />}
              title="2. Ask or Share"
              description="Post your toughest questions or share your study notes to help others."
              index={1}
            />
            <FeatureCard
              icon={<Sparkles className="w-10 h-10" />}
              title="3. Get AI Help"
              description="Use the integrated AI Study Buddy for instant summaries or detailed answers."
              index={2}
            />
          </div>
        </motion.section>

        {/* --- Testimonials Section --- */}
        <motion.section 
          className="py-24"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={sectionVariants}
        >
          <h2 className="text-4xl font-bold text-center text-white mb-16">Loved by Students</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <TestimonialCard
              quote="StudyHub's AI summary feature saved me hours of reading. I finally get Lagrangian Mechanics!"
              author="Alex, Physics Major"
              avatar="https://placehold.co/100x100/3B82F6/FFFFFF?text=A"
            />
            <TestimonialCard
              quote="The CompSci hub is a lifesaver. I got help on a data structures problem at 2 AM."
              author="Maria, CS Student"
              avatar="https://placehold.co/100x100/10B981/FFFFFF?text=M"
            />
            <TestimonialCard
              quote="I uploaded my history notes and got amazing feedback, plus reputation points for it."
              author="David, History Buff"
              avatar="https://placehold.co/100x100/F59E0B/FFFFFF?text=D"
            />
          </div>
        </motion.section>

        {/* --- Final CTA --- */}
        <motion.section 
          className="py-32 text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={sectionVariants}
        >
          <h2 className="text-4xl font-bold text-white">Ready to Stop Studying Alone?</h2>
          <p className="text-lg text-gray-400 mt-4 mb-8 max-w-xl mx-auto">
            Join thousands of other students and start learning smarter, together.
          </p>
          <SignUpButton mode="modal" redirectUrl="/dashboard">
            <motion.button 
              className="px-10 py-4 text-lg font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
              whileHover={{ scale: 1.05, boxShadow: "0px 4px 20px rgba(59, 130, 246, 0.5)" }}
              whileTap={{ scale: 0.95 }}
            >
              Sign Up for Free
            </motion.button>
          </SignUpButton>
        </motion.section>
      </main>

      {/* --- Footer --- */}
      <Footer />
    </div>
  );
}

/**
 * Feature Card Component
 */
const FeatureCard = ({ icon, title, description, index }: { icon: React.ReactNode, title: string, description: string, index: number }) => {
  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        delay: index * 0.1,
        duration: 0.5,
        ease: "easeOut" 
      }
    },
  };

  return (
    <motion.div 
      className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-8"
      variants={cardVariants}
    >
      <div className="w-16 h-16 bg-blue-600/20 text-blue-300 rounded-full flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </motion.div>
  );
};

/**
 * Testimonial Card Component
 */
const TestimonialCard = ({ quote, author, avatar }: { quote: string, author: string, avatar: string }) => {
  return (
    <motion.div 
      className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6"
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
      }}
    >
      <p className="text-lg text-gray-200 italic">"{quote}"</p>
      <div className="flex items-center mt-6">
        <img src={avatar} alt={author} className="w-12 h-12 rounded-full" />
        <div className="ml-4">
          <p className="text-base font-semibold text-white">{author}</p>
        </div>
      </div>
    </motion.div>
  );
};

/**
 * Footer Component
 */
const Footer = () => {
  const sections = [
    {
      title: 'Product',
      links: [
        { name: 'Features', href: '#' },
        { name: 'Pricing', href: '#' },
        { name: 'AI Study Buddy', href: '#' },
      ],
    },
    {
      title: 'Developers',
      links: [
        { name: 'Documentation', href: '#' },
        { name: 'API Reference', href: '#' },
        { name: 'Changelog', href: '#' },
      ],
    },
    {
      title: 'Company',
      links: [
        { name: 'About', href: '#' },
        { name: 'Careers', href: '#' },
        { name: 'Blog', href: '#' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy Policy', href: '#' },
        { name: 'Terms of Service', href: '#' },
      ],
    },
  ];

  const socials = [
    { icon: <Twitter className="w-5 h-5" />, href: '#', name: 'Twitter' },
    { icon: <Github className="w-5 h-5" />, href: '#', name: 'GitHub' },
    { icon: <Linkedin className="w-5 h-5" />, href: '#', name: 'LinkedIn' },
    { icon: <Youtube className="w-5 h-5" />, href: '#', name: 'YouTube' },
  ];

  return (
    <footer className="w-full mt-24 md:mt-40 bg-gray-900 border-t border-gray-700/50">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Logo and Copyright */}
          <div className="col-span-2 md:col-span-1 pr-8">
            <div className="flex items-center space-x-2 mb-4">
              <BookOpen className="w-7 h-7 text-blue-400" />
              <span className="text-xl font-bold text-white">StudyHub</span>
            </div>
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} StudyHub, Inc. <br />
              All rights reserved.
            </p>
          </div>
          {/* Links */}
          {sections.map(section => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">{section.title}</h3>
              <ul className="mt-4 space-y-3">
                {section.links.map(link => (
                  <li key={link.name}>
                    <a href={link.href} className="text-base text-gray-400 hover:text-white transition-colors">
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* Socials */}
        <div className="flex justify-center mt-12 pt-8 border-t border-gray-700/50">
          <div className="flex space-x-6">
            {socials.map(social => (
              <a key={social.name} href={social.href} className="text-gray-400 hover:text-gray-200 transition-colors">
                <span className="sr-only">{social.name}</span>
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};