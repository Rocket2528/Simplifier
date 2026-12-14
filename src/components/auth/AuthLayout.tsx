import React from 'react';
import '../../styles/auth-theme.css';

export interface AuthLayoutProps {
  brandPanel: React.ReactNode;
  children: React.ReactNode;
  theme?: 'light' | 'dark';
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  brandPanel,
  children,
  theme,
}) => {
  return (
    <div
      className="auth-theme"
      {...(theme ? { 'data-theme': theme } : {})}
    >
      <div className="auth-grid">
        {brandPanel}
        <main className="auth-form-panel">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
