import React from 'react';
import { Database, Server, Monitor, BrainCircuit } from 'lucide-react';

export default function ArchitecturePipeline({ backendInfo }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E1D8] shadow-sm p-6 my-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-[#E5E1D8]">
        <div>
          <span className="text-[10px] font-bold text-[#73716B] uppercase tracking-wider">
            System Communication Pipeline
          </span>
          <h2 className="text-xl font-bold mt-0.5 text-[#252525]">
            Four-Tier Enterprise Architecture
          </h2>
        </div>
        <div className="mt-2 sm:mt-0 flex items-center space-x-2 text-xs text-[#73716B]">
          <span className="w-2 h-2 rounded-full bg-[#3F7D5A] animate-pulse"></span>
          <span>Database Isolation: Strictly <code className="bg-[#FAF9F5] border border-[#E5E1D8] px-1.5 py-0.5 rounded text-[#252525] font-mono font-bold">edps</code></span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Tier 1: Frontend */}
        <div className="bg-[#FAF9F5] rounded-xl p-4 border border-[#E5E1D8] relative group hover:border-[#174A3A] hover:-translate-y-1 hover:shadow-md transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-[#EBF2EE] text-[#174A3A] rounded-lg group-hover:scale-110 transition-transform duration-200 shadow-2xs">
              <Monitor className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-white text-[#174A3A] rounded border border-[#D5E3DB]">
              Tier 1
            </span>
          </div>
          <h3 className="font-bold text-sm text-[#252525] group-hover:text-[#174A3A] transition-colors">React.js Client</h3>
          <p className="text-xs text-[#73716B] mt-1 leading-relaxed">
            Tailwind CSS, Axios HTTP client, Chart.js analytics engine, and RBAC routes.
          </p>
          <div className="mt-4 pt-3 border-t border-[#E5E1D8] text-[11px] text-[#174A3A] font-mono">
            PORT: 5173 / Vite
          </div>
        </div>

        {/* Tier 2: Backend */}
        <div className="bg-[#FAF9F5] rounded-xl p-4 border border-[#E5E1D8] relative group hover:border-[#174A3A] hover:-translate-y-1 hover:shadow-md transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-[#FAF9F5] text-[#252525] rounded-lg border border-[#E5E1D8] group-hover:scale-110 transition-transform duration-200 shadow-2xs">
              <Server className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-white text-[#252525] rounded border border-[#E5E1D8]">
              Tier 2
            </span>
          </div>
          <h3 className="font-bold text-sm text-[#252525] group-hover:text-[#174A3A] transition-colors">Spring Boot REST API</h3>
          <p className="text-xs text-[#73716B] mt-1 leading-relaxed">
            REST API controllers, Spring Security 6 JWT, Hibernate ORM, OpenPDF export.
          </p>
          <div className="mt-4 pt-3 border-t border-[#E5E1D8] text-[11px] text-[#252525] font-mono">
            PORT: 8081 / REST
          </div>
        </div>

        {/* Tier 3: Database */}
        <div className="bg-[#FAF9F5] rounded-xl p-4 border border-[#E5E1D8] relative group hover:border-[#2F6B57] hover:-translate-y-1 hover:shadow-md transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-[#F0F5F2] text-[#3F7D5A] rounded-lg group-hover:scale-110 transition-transform duration-200 shadow-2xs">
              <Database className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-white text-[#3F7D5A] rounded border border-[#C2D9CD]">
              Tier 3
            </span>
          </div>
          <h3 className="font-bold text-sm text-[#252525] group-hover:text-[#2F6B57] transition-colors">MySQL Database</h3>
          <p className="text-xs text-[#73716B] mt-1 leading-relaxed">
            Dedicated relational schema <strong className="text-[#3F7D5A] font-mono">`edps`</strong> with foreign key cascades.
          </p>
          <div className="mt-4 pt-3 border-t border-[#E5E1D8] text-[11px] text-[#3F7D5A] font-mono">
            PORT: 3306 / UTF8mb4
          </div>
        </div>

        {/* Tier 4: Machine Learning */}
        <div className="bg-[#FAF9F5] rounded-xl p-4 border border-[#E5E1D8] relative group hover:border-[#D97757] hover:-translate-y-1 hover:shadow-md transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-[#FDF6F3] text-[#D97757] rounded-lg group-hover:scale-110 transition-transform duration-200 shadow-2xs">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-white text-[#D97757] rounded border border-[#F3CFC4]">
              ML Tier
            </span>
          </div>
          <h3 className="font-bold text-sm text-[#252525] group-hover:text-[#D97757] transition-colors">Python ML Microservice</h3>
          <p className="text-xs text-[#73716B] mt-1 leading-relaxed">
            FastAPI, Gradient Boosting classifier, Scikit-Learn pipeline, and SHAP explainability.
          </p>
          <div className="mt-4 pt-3 border-t border-[#E5E1D8] text-[11px] text-[#D97757] font-mono">
            PORT: 5001 / Uvicorn
          </div>
        </div>
      </div>
    </div>
  );
}
