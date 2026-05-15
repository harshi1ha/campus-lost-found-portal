function SecurityDemo() {
  return (
    <div className='space-y-6'>
      <h1 className='text-4xl font-bold'>Security Demonstrations</h1>

      <div className='bg-slate-800 p-6 rounded-xl'>
        <h2 className='text-2xl font-semibold mb-2'>SQL Injection</h2>
        <code>' OR '1'='1</code>
        <p className='mt-2'>Blocked using validation and safe queries.</p>
      </div>

      <div className='bg-slate-800 p-6 rounded-xl'>
        <h2 className='text-2xl font-semibold mb-2'>XSS</h2>
        <code>{`<script>alert('XSS')</script>`}</code>
        <p className='mt-2'>Blocked using sanitization and CSP.</p>
      </div>

      <div className='bg-slate-800 p-6 rounded-xl'>
        <h2 className='text-2xl font-semibold mb-2'>Brute Force</h2>
        <p>Rate limiting prevents excessive login attempts.</p>
      </div>

      <div className='bg-slate-800 p-6 rounded-xl'>
        <h2 className='text-2xl font-semibold mb-2'>CSRF</h2>
        <p>CSRF tokens and SameSite cookies protect requests.</p>
      </div>
    </div>
  )
}

export default SecurityDemo