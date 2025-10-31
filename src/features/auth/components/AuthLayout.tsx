export const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen">
    <div className="hidden flex-1 bg-gradient-to-b from-emerald-500 to-cyan-600 lg:flex lg:flex-col lg:items-center lg:justify-center">
      <div className="max-w-sm text-center text-white">
        <h1 className="text-3xl font-semibold">Allied Purchase Orders</h1>
        <p className="mt-4 text-lg text-emerald-50">
          Create, approve, and archive purchase orders with precision. PDF generation and Google Drive
          uploads happen instantly so field teams can keep moving.
        </p>
      </div>
    </div>
    <div className="flex flex-1 items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-md space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to manage Allied purchase orders.</p>
        </div>
        {children}
      </div>
    </div>
  </div>
);
