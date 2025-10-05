
import React from 'react';
import { View } from '../types';
import { DocumentReport, Calculator, Users } from './icons/Icons';

interface HomepageProps {
  setCurrentView: (view: View) => void;
}

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <div className="flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-full mb-4">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-300">{children}</p>
    </div>
);

const Homepage: React.FC<HomepageProps> = ({ setCurrentView }) => {
  return (
    <div className="text-center">
      <section className="py-20">
        <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white md:text-6xl">
          Simplify Your Taxes with <span className="text-primary-600 dark:text-primary-400">TaxEase</span>
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-300">
          AI-powered tax filing for salaried professionals, freelancers, and small business owners in India.
          Effortless, accurate, and intelligent.
        </p>
        <div className="mt-8">
          <button
            onClick={() => setCurrentView(View.Dashboard)}
            className="px-8 py-4 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition-transform hover:scale-105"
          >
            Get Started for Free
          </button>
        </div>
      </section>
      
      <section className="py-16 bg-gray-100 dark:bg-gray-800/50 rounded-lg">
          <h2 className="text-3xl font-bold mb-12">Features at a Glance</h2>
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard icon={<DocumentReport className="w-6 h-6 text-primary-600 dark:text-primary-400"/>} title="AI Document Parsing">
                  Upload your Form 16, salary slips, and investment proofs. Our AI extracts the data for you, minimizing manual entry.
              </FeatureCard>
              <FeatureCard icon={<Calculator className="w-6 h-6 text-primary-600 dark:text-primary-400"/>} title="Smart Tax Calculator">
                  Compare Old vs. New tax regimes side-by-side to find the most beneficial option for your financial situation.
              </FeatureCard>
              <FeatureCard icon={<Users className="w-6 h-6 text-primary-600 dark:text-primary-400"/>} title="Community Forum">
                  Have questions? Ask our community of users and tax enthusiasts for insights and discussions on various tax topics.
              </FeatureCard>
          </div>
      </section>

       <section className="py-20">
            <div className="max-w-2xl mx-auto">
                <h2 className="text-3xl font-bold mb-4">Ready to file with confidence?</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-8">
                    Join thousands of users who are making their tax filing experience stress-free.
                </p>
                <button
                    onClick={() => setCurrentView(View.Dashboard)}
                    className="px-8 py-4 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition-transform hover:scale-105"
                >
                    Go to Dashboard
                </button>
            </div>
        </section>
    </div>
  );
};

export default Homepage;