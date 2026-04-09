import { GanttChart } from './components/GanttChart';
import { PROJECTS } from './constants';
import { LayoutDashboard, Download, Share2, Filter, ChevronRight } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#F3F4F6] p-4 md:p-8 font-sans antialiased">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Top Navigation / Breadcrumbs */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <LayoutDashboard className="w-4 h-4" />
            <span>项目管理</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-900 font-medium">资源排布甘特图</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm">
              <Filter className="w-4 h-4" />
              筛选
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm">
              <Share2 className="w-4 h-4" />
              分享
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
              <Download className="w-4 h-4" />
              导出 PPT
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="h-[calc(100vh-180px)] min-h-[600px]">
          <GanttChart projects={PROJECTS} />
        </div>
      </div>
    </div>
  );
}
