function Contacts() {
  return (
    <div>
      <h1 className='text-4xl font-bold mb-6'>Contact Requests</h1>

      <div className='bg-slate-800 p-6 rounded-2xl'>
        <h2 className='text-2xl font-semibold'>Lost Calculator</h2>

        <p className='mt-2 text-gray-300'>
          Someone wants to contact you regarding this item.
        </p>

        <button className='mt-4 bg-green-600 px-4 py-2 rounded-lg'>
          View Contact
        </button>
      </div>
    </div>
  )
}

export default Contacts