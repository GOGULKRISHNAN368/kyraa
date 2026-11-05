import React from 'react';
import { Database, Cloud, Globe, ShieldCheck } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">System Settings</h1>
        <p className="text-xs text-gray-500 mt-1">
          Review backend endpoints, database configurations, and image cloud storage parameters.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs divide-y divide-gray-100 overflow-hidden">
        {/* Backend API */}
        <div className="p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">Backend REST API Service</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              The admin console communicates with the Express backend REST API.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="font-mono text-xs bg-gray-100 text-gray-800 px-3 py-1.5 rounded-lg border border-gray-200">
                http://localhost:5000/api
              </span>
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                ● Live Endpoint
              </span>
            </div>
          </div>
        </div>

        {/* MongoDB Atlas */}
        <div className="p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">MongoDB Atlas Cloud Database</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Stores all category definitions, display orders, active status flags, and Cloudinary references.
            </p>
            <div className="mt-3 text-xs text-gray-600 space-y-1 font-mono">
              <div>Cluster: ac-kgpxggq-shard-00-02.oanhrda.mongodb.net</div>
              <div>Database: kyraastyle</div>
              <div>Collection: categories</div>
            </div>
          </div>
        </div>

        {/* Cloudinary */}
        <div className="p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Cloud className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">Cloudinary Image CDN</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Category images are uploaded through the backend to organized Cloudinary folders with automatic format optimization.
            </p>
            <div className="mt-3 text-xs text-gray-600 space-y-1 font-mono">
              <div>Cloud Name: r3jgeild</div>
              <div>Target Folder: kyraastyle/categories/</div>
              <div>Image Optimization: quality: auto:good, fetch_format: auto</div>
            </div>
          </div>
        </div>

        {/* Security & Isolation */}
        <div className="p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900">Credential Protection</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Cloudinary API Secrets and MongoDB Atlas connection URIs are stored exclusively in <code className="bg-gray-100 px-1 py-0.5 rounded">backend/.env</code> and never exposed to the admin frontend bundle.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

