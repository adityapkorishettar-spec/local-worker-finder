import React from 'react';
import Link from 'next/link';
import { Wrench } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-apple-gray-200 bg-white text-apple-gray-500 text-xs py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#171717] text-white flex items-center justify-center">
                <Wrench className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <span className="font-semibold text-sm text-apple-gray-900">Local Worker Finder</span>
            </div>
            <p className="text-apple-gray-500 leading-relaxed">
              A location-based service discovery platform connecting Hubli households with trusted local skilled professionals.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-apple-gray-900 mb-3 text-xs uppercase tracking-wider">Services</h4>
            <ul className="space-y-2">
              <li><Link href="/services" className="hover:text-apple-gray-900 transition-colors">All Services</Link></li>
              <li><Link href="/workers?category=plumbing" className="hover:text-apple-gray-900 transition-colors">Plumbing</Link></li>
              <li><Link href="/workers?category=electrical" className="hover:text-apple-gray-900 transition-colors">Electrical</Link></li>
              <li><Link href="/workers?category=carpentry" className="hover:text-apple-gray-900 transition-colors">Carpentry</Link></li>
              <li><Link href="/workers?category=ac-repair" className="hover:text-apple-gray-900 transition-colors">AC Repair</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-apple-gray-900 mb-3 text-xs uppercase tracking-wider">Hubli Areas</h4>
            <ul className="space-y-2">
              <li><Link href="/workers?locality=Vidyanagar" className="hover:text-apple-gray-900 transition-colors">Vidyanagar</Link></li>
              <li><Link href="/workers?locality=Gokul+Road" className="hover:text-apple-gray-900 transition-colors">Gokul Road</Link></li>
              <li><Link href="/workers?locality=Keshwapur" className="hover:text-apple-gray-900 transition-colors">Keshwapur</Link></li>
              <li><Link href="/workers?locality=Shirur+Park" className="hover:text-apple-gray-900 transition-colors">Shirur Park</Link></li>
              <li><Link href="/workers?locality=Navanagar" className="hover:text-apple-gray-900 transition-colors">Navanagar</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-apple-gray-900 mb-3 text-xs uppercase tracking-wider">Company & Legal</h4>
            <ul className="space-y-2">
              <li><Link href="/about" className="hover:text-apple-gray-900 transition-colors">About</Link></li>
              <li><Link href="/contact" className="hover:text-apple-gray-900 transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-apple-gray-900 transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-apple-gray-900 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/register" className="hover:text-apple-gray-900 transition-colors">Join as Professional</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-apple-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-apple-gray-400">
          <p>© {new Date().getFullYear()} Local Worker Finder. Academic Major Project.</p>
          <div className="flex items-center gap-6">
            <span>Built with Next.js, Express & MySQL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
