import { Link } from 'react-router-dom';
import { Search, Shield, Lock, Zap, Users } from 'lucide-react';

const Home = () => {
  return (
    <div className="space-y-12">
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center p-3 bg-primary-100 dark:bg-primary-900 rounded-full mb-6">
          <Search className="h-8 w-8 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">Campus Lost & Found Portal</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8">
          A secure platform for college students to report and find lost items on campus. Built with enterprise-grade security to protect your data.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/items" className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors">
            <Search className="h-5 w-5 mr-2" />Browse Items
          </Link>
          <Link to="/security-demo" className="inline-flex items-center justify-center px-6 py-3 rounded-lg border-2 border-primary-600 text-primary-600 font-medium hover:bg-primary-50 dark:hover:bg-primary-900 transition-colors">
            <Shield className="h-5 w-5 mr-2" />Security Demo
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Lock, title: 'JWT Authentication', description: 'Secure token-based auth with HTTP-only cookies and automatic expiration.' },
          { icon: Shield, title: 'XSS Protection', description: 'DOMPurify sanitization, React escaping, and CSP headers prevent script injection.' },
          { icon: Zap, title: 'Rate Limiting', description: 'Express-rate-limit prevents brute force attacks and request flooding.' },
          { icon: Users, title: 'CSRF Protection', description: 'SameSite cookies, origin verification, and CSRF tokens secure state changes.' },
        ].map((feature, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <feature.icon className="h-8 w-8 text-primary-600 dark:text-primary-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Report', description: 'Create an account and post details about your lost or found item.' },
            { step: '2', title: 'Search', description: 'Browse listings or search by category, location, and date.' },
            { step: '3', title: 'Connect', description: 'Send secure contact requests to connect with item owners.' },
          ].map((item, index) => (
            <div key={index} className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-600 text-white text-xl font-bold mb-4">{item.step}</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;