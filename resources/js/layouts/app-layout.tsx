import React from 'react';
import Navbar from '../components/Navbar';

interface Props {
  children: React.ReactNode;
  breadcrumbs?: { title: string; href: string }[];
}

export default function AppLayout({ children, breadcrumbs }: Props) {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="max-w-7xl mx-auto p-4">{children}</div>
    </div>
  );
}
