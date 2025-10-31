import { Navigate, Route, Routes } from 'react-router-dom';

import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { PurchaseOrderListPage } from '@/features/purchase-orders/pages/PurchaseOrderListPage';
import { PurchaseOrderEditorPage } from '@/features/purchase-orders/pages/PurchaseOrderEditorPage';
import { PurchaseOrderDetailPage } from '@/features/purchase-orders/pages/PurchaseOrderDetailPage';
import { VendorListPage } from '@/features/vendors/VendorListPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { RoleRoute } from './RoleRoute';
import { CompanySettingsPage } from '@/features/settings/CompanySettingsPage';
import { UserSettingsPage } from '@/features/settings/UserSettingsPage';

export const AppRouter = () => (
  <Routes>
    <Route element={<ProtectedRoute />}>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="purchase-orders" element={<PurchaseOrderListPage />} />
        <Route path="purchase-orders/new" element={<PurchaseOrderEditorPage mode="create" />} />
        <Route path="purchase-orders/:id" element={<PurchaseOrderDetailPage />} />
        <Route path="purchase-orders/:id/edit" element={<PurchaseOrderEditorPage mode="edit" />} />
        <Route path="vendors" element={<VendorListPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route element={<RoleRoute roles={['ADMIN']} />}>
          <Route path="settings/companies" element={<CompanySettingsPage />} />
          <Route path="settings/users" element={<UserSettingsPage />} />
        </Route>
      </Route>
    </Route>

    <Route
      path="/login"
      element={
        <AuthLayout>
          <LoginPage />
        </AuthLayout>
      }
    />
    <Route
      path="/register"
      element={
        <AuthLayout>
          <RegisterPage />
        </AuthLayout>
      }
    />
    <Route
      path="/forgot-password"
      element={
        <AuthLayout>
          <ForgotPasswordPage />
        </AuthLayout>
      }
    />
    <Route
      path="/reset-password"
      element={
        <AuthLayout>
          <ResetPasswordPage />
        </AuthLayout>
      }
    />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
