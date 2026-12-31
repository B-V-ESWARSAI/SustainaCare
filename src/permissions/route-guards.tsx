import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Permission } from '../types/domain';
import { hasAnyPermission, hasPermission } from './access-control';
import { useAuth } from '../app/providers/AuthProvider';
import { AccessDeniedState } from '../components/feedback/SystemStates';

export const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, sessionExpired } = useAuth();
  const location = useLocation();

  if (sessionExpired) {
    return <Navigate to="/session-expired" state={{ from: location }} replace />;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
};

export const RequirePermission: React.FC<{
  permission?: Permission;
  anyOf?: Permission[];
  children: React.ReactNode;
}> = ({ permission, anyOf, children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const allowed = permission
    ? hasPermission(user, permission)
    : anyOf
    ? hasAnyPermission(user, anyOf)
    : false;

  if (!allowed) {
    return <AccessDeniedState />;
  }

  return <>{children}</>;
};
