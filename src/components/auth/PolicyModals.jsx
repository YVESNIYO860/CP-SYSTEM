import React from 'react';
import { X, ShieldAlert, Lock, UserCheck, ShieldCheck } from 'lucide-react';

/**
 * PolicyModal Component
 * A reusable modal for Terms of Service and Privacy Policy.
 */
const PolicyModal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 transition-all animate-fade-in">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-surface-950/80 backdrop-blur-md"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-surface-900 border border-surface-700 rounded-3xl shadow-2xl overflow-hidden animate-modal-in max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-surface-700">
          <h3 className="text-xl font-bold text-surface-50 flex items-center gap-3">
            {title === "Terms of Service" ? <Lock className="text-primary-400" size={24} /> : <ShieldCheck className="text-accent-400" size={24} />}
            {title}
          </h3>
          <button 
            onClick={onClose}
            className="p-2 text-surface-400 hover:text-surface-50 hover:bg-surface-800 rounded-full transition-all"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-8 overflow-y-auto custom-scrollbar leading-relaxed text-surface-300 space-y-6">
          {children}
        </div>

        <div className="p-6 border-t border-surface-700 bg-surface-900/50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 bg-primary-600 hover:bg-primary-500 text-surface-50 font-bold rounded-xl transition-all shadow-lg shadow-primary-900/40"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export const TermsOfService = ({ isOpen, onClose }) => (
  <PolicyModal isOpen={isOpen} onClose={onClose} title="Terms of Service">
    <div className="flex items-start gap-4 p-4 rounded-2xl bg-primary-900/20 border border-primary-500/20 mb-6">
      <ShieldAlert className="text-primary-400 shrink-0 mt-1" size={24} />
      <div>
        <h4 className="font-bold text-surface-50 mb-1">Restricted Access Notice</h4>
        <p className="text-sm text-primary-300">
          This portal is exclusively for authorized Class Representatives (CPs) and University Administrators of the University of Rwanda.
        </p>
      </div>
    </div>

    <section className="space-y-3">
      <h5 className="font-bold text-surface-50 uppercase text-xs tracking-wider">1. Eligibility</h5>
      <p>Only students officially designated as Class Representatives by their respective departments are eligible to create and manage accounts within this system.</p>
    </section>

    <section className="space-y-3">
      <h5 className="font-bold text-surface-50 uppercase text-xs tracking-wider">2. Account Responsibility</h5>
      <p>Users are responsible for maintaining the confidentiality of their corporate login credentials. Any activity performed under a CP account is the legal responsibility of the designated representative.</p>
    </section>

    <section className="space-y-3">
      <h5 className="font-bold text-surface-50 uppercase text-xs tracking-wider">3. Proper Usage</h5>
      <p>The system must be used solely for booking academic spaces, coordinating with university staff, and managing class-related announcements. Misuse of the platform may lead to disciplinary action.</p>
    </section>
  </PolicyModal>
);

export const PrivacyPolicy = ({ isOpen, onClose }) => (
  <PolicyModal isOpen={isOpen} onClose={onClose} title="Privacy Policy">
    <div className="flex items-start gap-4 p-4 rounded-2xl bg-accent-900/20 border border-accent-500/20 mb-6">
      <UserCheck className="text-accent-400 shrink-0 mt-1" size={24} />
      <div>
        <h4 className="font-bold text-surface-50 mb-1">Data Protection</h4>
        <p className="text-sm text-accent-300">
          We process only essential professional data to facilitate class management and space booking.
        </p>
      </div>
    </div>

    <section className="space-y-3">
      <h5 className="font-bold text-surface-50 uppercase text-xs tracking-wider">1. Data Collection</h5>
      <p>We collect your UR corporate email, name, and department affiliation to verify your status as a Class Representative.</p>
    </section>

    <section className="space-y-3">
      <h5 className="font-bold text-surface-50 uppercase text-xs tracking-wider">2. Data Usage</h5>
      <p>Your data is used to track bookings, send essential academic notifications, and provide accountability for resource allocation within the campus.</p>
    </section>

    <section className="space-y-3">
      <h5 className="font-bold text-surface-50 uppercase text-xs tracking-wider">3. Compliance</h5>
      <p>The UR Class Booking System adheres to the University's digital privacy standards and national data protection guidelines of Rwanda.</p>
    </section>
  </PolicyModal>
);
