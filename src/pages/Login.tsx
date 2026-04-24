import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Activity } from 'lucide-react';

export const Login = () => {
  const { currentUser, signInWithGoogle } = useAuth();

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-indigo-100 rounded-full">
              <Activity className="w-8 h-8 text-indigo-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Welcome to HealthNexus</CardTitle>
          <CardDescription>
            Patient management system for modern clinics
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Button onClick={signInWithGoogle} className="w-full py-6 text-base shadow-sm">
            Sign in with Google
          </Button>
          <p className="text-sm text-center text-slate-500 mt-4">
            Secure, HIPAA-compliant platform for healthcare professionals.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
