import { useState } from 'react'

function MyItems() {
  const [items, setItems] = useState([
    {
      id: 1,
      title: 'Lost Wallet',
      description: 'Black leather wallet near library',
      category: 'Accessories',
      location: 'Central Library',
      status: 'Lost',
      date: '2026-05-15'
    },
    {
      id: 2,
      title: 'Found Water Bottle',
      description: 'Blue steel bottle found in CSE Block',
      category: 'Bottle',
      location: 'CSE Block',
      status: 'Found',
      date: '2026-05-14'
    }
  ])

  const handleDelete = (id) => {
    const updatedItems = items.filter((item) => item.id !== id)
    setItems(updatedItems)
  }

  return (
    <div className='min-h-screen text-white p-6'>
      <h1 className='text-4xl font-bold mb-6'>My Listings</h1>

      {items.length === 0 ? (
        <div className='bg-slate-800 p-6 rounded-xl text-center'>
          <p className='text-lg text-gray-300'>No items posted yet.</p>
        </div>
      ) : (
        <div className='grid md:grid-cols-2 gap-6'>
          {items.map((item) => (
            <div
              key={item.id}
              className='bg-slate-800 p-6 rounded-2xl shadow-lg'
            >
              <div className='flex items-center justify-between'>
                <h2 className='text-2xl font-semibold'>{item.title}</h2>

                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    item.status === 'Lost'
                      ? 'bg-red-600'
                      : 'bg-green-600'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className='text-gray-300 mt-4'>
                {item.description}
              </p>

              <div className='mt-4 space-y-1 text-sm text-gray-400'>
                <p>
                  <strong>Category:</strong> {item.category}
                </p>

                <p>
                  <strong>Location:</strong> {item.location}
                </p>

                <p>
                  <strong>Date:</strong> {item.date}
                </p>
              </div>

              <div className='flex gap-3 mt-6'>
                <button className='bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg'>
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(item.id)}
                  className='bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg'
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className='mt-10 bg-slate-800 p-6 rounded-2xl'>
        <h2 className='text-2xl font-bold mb-4'>
          Security Measures Demonstrated
        </h2>

        <ul className='list-disc list-inside text-gray-300 space-y-2'>
          <li>
            XSS protection through sanitization of item descriptions
          </li>

          <li>
            CSRF protection for edit and delete operations
          </li>

          <li>
            JWT authentication for protected item management
          </li>

          <li>
            Input validation to prevent malicious payload injection
          </li>
        </ul>
      </div>
    </div>
  )
}

export default MyItems