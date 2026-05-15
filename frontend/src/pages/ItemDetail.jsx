import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast, ToastContainer } from '../components/Toast';
import axios from 'axios';
import { MapPin, Calendar, User, Eye, ArrowLeft, MessageSquare, Edit, Trash2, Shield } from 'lucide-react';

const ItemDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { toasts, addToast, removeToast } = useToast();
  const navigate = useNavigate();
  
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [contactMessage, setContactMessage] = useState('');
  const [showContactForm, setShowContactForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      const response = await axios.get(`/api/items/${id}`);
      setItem(response.data.item);
    } catch (error) {
      addToast('Failed to load item details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await axios.delete(`/api/items/${id}`);
      addToast('Item deleted successfully', 'success');
      navigate('/my-items');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete item', 'error');
    }
  };

  const handleContact = async (e) => {
    e.preventDefault();
    if (!contactMessage.trim()) {
      addToast('Please enter a message', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('/api/contacts', { itemId: id, message: contactMessage });
      addToast('Contact request sent successfully!', 'success');
      setContactMessage('');
      setShowContactForm(false);
    } catch (error) {
      if (error.response?.status === 429) {
        addToast('Too many contact requests. Please try again later.', 'error');
      } else {
        addToast(error.response?.data?.message || 'Failed to send contact request', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-300 text-lg">Item not found</p>
        <Link to="/items" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">Back to items</Link>
      </div>
    );
  }

  const isOwner = user && item.postedBy._id === user.id;
  const categoryColors = {
    electronics: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    books: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    keys: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    wallet: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    jewelry: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
    clothing: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    other: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
  };

  const typeColors = {
    lost: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    found: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  };

  return (
    <div className="max-w-4xl mx-auto">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      
      <Link to="/items" className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mb-6">
        <ArrowLeft className="h-5 w-5 mr-2" />Back to items
      </Link>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="p-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${typeColors[item.type]}`}>
                {item.type === 'lost' ? 'Lost' : 'Found'}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${categoryColors[item.category]}`}>
                {item.category}
              </span>
            </div>
            <div className="flex items-center text-gray-500 dark:text-gray-400">
              <Eye className="h-5 w-5 mr-1" />{item.viewCount || 0} views
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{item.title}</h1>

          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
            <span className="flex items-center"><User className="h-4 w-4 mr-1" />{item.postedBy?.name}</span>
            <span className="flex items-center"><MapPin className="h-4 w-4 mr-1" />{item.location}</span>
            <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" />{new Date(item.date).toLocaleDateString()}</span>
          </div>

          <div className="prose dark:prose-invert max-w-none mb-6">
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{item.description}</p>
          </div>

          {item.contactInfo && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Contact Information</h3>
              <p className="text-gray-600 dark:text-gray-300">{item.contactInfo}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-4">
            {isOwner ? (
              <>
                <Link to={`/items/${id}/edit`} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                  <Edit className="h-5 w-5 mr-2" />Edit Item
                </Link>
                <button onClick={handleDelete} className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                  <Trash2 className="h-5 w-5 mr-2" />Delete
                </button>
              </>
            ) : user ? (
              <>
                {!showContactForm ? (
                  <button onClick={() => setShowContactForm(true)} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                    <MessageSquare className="h-5 w-5 mr-2" />Contact Owner
                  </button>
                ) : (
                  <form onSubmit={handleContact} className="w-full">
                    <textarea value={contactMessage} onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Enter your message to the owner..." rows={4}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white mb-3"
                      required minLength={10} maxLength={1000} />
                    <div className="flex space-x-2">
                      <button type="submit" disabled={submitting} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                        {submitting ? 'Sending...' : 'Send Message'}
                      </button>
                      <button type="button" onClick={() => setShowContactForm(false)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <Link to="/login" className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                <Shield className="h-5 w-5 mr-2" />Login to Contact
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;