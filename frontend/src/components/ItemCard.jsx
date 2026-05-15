import { Link } from 'react-router-dom';
import { MapPin, Calendar, User, Eye } from 'lucide-react';

const ItemCard = ({ item }) => {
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
    <Link to={`/items/${item._id}`} className="block bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex space-x-2">
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${typeColors[item.type]}`}>
              {item.type === 'lost' ? 'Lost' : 'Found'}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${categoryColors[item.category]}`}>
              {item.category}
            </span>
          </div>
          <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
            <Eye className="h-4 w-4 mr-1" />
            {item.viewCount || 0}
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-1">{item.title}</h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{item.description}</p>

        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center space-x-3">
            <span className="flex items-center"><MapPin className="h-4 w-4 mr-1" />{item.location}</span>
            <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" />{new Date(item.date).toLocaleDateString()}</span>
          </div>
          {item.postedBy && (
            <span className="flex items-center"><User className="h-4 w-4 mr-1" />{item.postedBy.name}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ItemCard;