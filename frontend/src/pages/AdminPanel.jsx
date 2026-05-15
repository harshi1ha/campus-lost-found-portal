function AdminPanel() {
  return (
    <div>
      <h1 className='text-4xl font-bold mb-6'>Admin Panel</h1>

      <div className='grid md:grid-cols-3 gap-4'>
        <div className='bg-slate-800 p-6 rounded-2xl'>
          <h2 className='text-2xl'>Users</h2>
          <p className='text-3xl mt-2'>120</p>
        </div>

        <div className='bg-slate-800 p-6 rounded-2xl'>
          <h2 className='text-2xl'>Posts</h2>
          <p className='text-3xl mt-2'>54</p>
        </div>

        <div className='bg-slate-800 p-6 rounded-2xl'>
          <h2 className='text-2xl'>Reports</h2>
          <p className='text-3xl mt-2'>3</p>
        </div>
      </div>
    </div>
  )
}

export default AdminPanel