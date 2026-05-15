import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { LayoutDashboard, Package, MessageSquare, Eye, TrendingUp, Clock } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalItems: 0, activeItems: 0, totalViews: 0, pendingContacts: 0 });
  const [recentItems, setRecentItems] = useState([]);
  const [recentContacts, setRecentContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [itemsRes, contactsRes] = await Promise.all([
          axios.get('/api/items/user/my-items'),
          axios.get('/api/contacts/received')
        ]);

        const items = itemsRes.data.items || [];
        const contacts = contactsRes.data.contacts || [];

        setStats({
          totalItems: items.length,
          activeItems: items.filter(i => i.status === 'active').length,
          totalViews: items.reduce((sum, i) => sum + (i.viewCount || 0), 0),
          pendingContacts: contacts.filter(c => c.status === 'pending').length
        });

        setRecentItems(items.slice(0, 5));
        setRecentContacts(contacts.slice(0, 5));
      } catch (error) {
        console.error('Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300">
          <LayoutDashboard className="h-5 w-5" />
          <span className="text-sm">Welcome back, {user?.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Items', value: stats.totalItems, icon: Package, color: 'bg-blue-500' },
          { label: 'Active Items', value: stats.activeItems, icon: TrendingUp, color: 'bg-green-500' },
          { label: 'Total Views', value: stats.totalViews, icon: Eye, color: 'bg-purple-500' },
          { label: 'Pending Messages', value: stats.pendingContacts, icon: MessageSquare, color: 'bg-orange-500' },
        ].map((stat, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link to="/items/create" className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            <Package className="h-5 w-5 mr-2" />Post New Item
          </Link>
          <Link to="/my-items" className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <Eye className="h-5 w-5 mr-2" />View My Items
          </Link>
          <Link to="/contacts" className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <MessageSquare className="h-5 w-5 mr-2" />Messages
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Items</h2>
          {recentItems.length > 0 ? (
            <div className="space-y-3">
              {recentItems.map(item => (
                <Link key={item._id} to={`/items/${item._id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{item.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.type} - {item.category}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${item.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                    {item.status}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">No items posted yet</p>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Messages</h2>
          {recentContacts.length > 0 ? (
            <div className="space-y-3">
              {recentContacts.map(contact => (
                <div key={contact._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">From: {contact.sender?.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{contact.message}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${contact.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : contact.status === 'accepted' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                    {contact.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">No messages yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;