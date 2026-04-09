import React, { useMemo, useState } from 'react';
import { 
  format, 
  addDays, 
  differenceInDays, 
  startOfDay, 
  isWithinInterval, 
  eachDayOfInterval, 
  min, 
  max,
  isSameDay,
  startOfMonth,
  endOfMonth,
  eachMonthOfInterval
} from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Users, Calendar as CalendarIcon, Info } from 'lucide-react';
import { Project } from '../types';
import { cn } from '../lib/utils';

interface GanttChartProps {
  projects: Project[];
}

const CATEGORY_COLORS = {
  '经营数智': 'bg-blue-500',
  '大件组织': 'bg-emerald-500',
  '小件组织': 'bg-amber-500',
};

const CATEGORY_LIGHT_COLORS = {
  '经营数智': 'bg-blue-50',
  '大件组织': 'bg-emerald-50',
  '小件组织': 'bg-amber-50',
};

const CATEGORY_BORDER_COLORS = {
  '经营数智': 'border-blue-200',
  '大件组织': 'border-emerald-200',
  '小件组织': 'border-amber-200',
};

export const GanttChart: React.FC<GanttChartProps> = ({ projects }) => {
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);

  const { startDate, endDate, days, months } = useMemo(() => {
    const start = startOfDay(new Date('2026-04-01'));
    const end = startOfDay(new Date('2026-05-15'));
    
    return {
      startDate: start,
      endDate: end,
      days: eachDayOfInterval({ start, end }),
      months: eachMonthOfInterval({ start, end }),
    };
  }, []);

  const dayWidth = 28; // Increased from 18 to fill space better
  const leftColWidth = 200; // Reduced from 256
  const rowHeight = 36; // Reduced from 56 (14 * 4)

  const resourceUsage = useMemo(() => {
    return days.map(day => {
      const activeProjects = projects.filter(p => 
        isWithinInterval(day, { 
          start: startOfDay(new Date(p.startDate)), 
          end: startOfDay(new Date(p.endDate)) 
        })
      );
      const total = activeProjects.reduce((sum, p) => sum + p.resource, 0);
      return {
        date: day,
        total,
        isConflict: total > 3, // Adjusted threshold for conflict visualization
      };
    });
  }, [projects, days]);

  const categories = ['经营数智', '大件组织', '小件组织'] as const;

  return (
    <div className="flex flex-col h-full bg-[#F8F9FA] text-[#1A1A1A] font-sans overflow-hidden border border-[#E5E7EB] rounded-xl shadow-sm">
      {/* Header */}
      <div className="p-4 border-bottom border-[#E5E7EB] bg-white">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-blue-600" />
            经管项目前端资源甘特图
          </h2>
          <div className="flex gap-3 text-[10px] font-medium">
            {categories.map(cat => (
              <div key={cat} className="flex items-center gap-1">
                <div className={cn("w-2.5 h-2.5 rounded-sm", CATEGORY_COLORS[cat])} />
                <span>{cat}</span>
              </div>
            ))}
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-sm bg-red-500" />
              <span>资源冲突 (人力 &gt; 3.0)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden relative">
        <div className="min-w-max h-full flex flex-col">
          {/* Timeline Header */}
          <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB]">
            {/* Months */}
            <div className="flex border-b border-[#E5E7EB]">
              <div style={{ width: leftColWidth }} className="flex-shrink-0 border-r border-[#E5E7EB] bg-gray-50" />
              {months.map(month => {
                const monthStart = max([month, startDate]);
                const monthEnd = min([endOfMonth(month), endDate]);
                const monthDays = differenceInDays(monthEnd, monthStart) + 1;
                return (
                  <div 
                    key={month.toString()} 
                    className="border-r border-[#E5E7EB] py-1 px-2 text-[11px] font-bold bg-gray-50/50"
                    style={{ width: monthDays * dayWidth }}
                  >
                    {format(month, 'yyyy年 MMMM', { locale: zhCN })}
                  </div>
                );
              })}
            </div>
            {/* Days */}
            <div className="flex">
              <div style={{ width: leftColWidth }} className="flex-shrink-0 border-r border-[#E5E7EB] bg-gray-50 flex items-center px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                项目名称 / 资源投入
              </div>
              {days.map(day => (
                <div 
                  key={day.toString()} 
                  className={cn(
                    "flex-shrink-0 border-r border-[#E5E7EB] h-8 flex flex-col items-center justify-center text-[9px] font-mono",
                    (day.getDay() === 0 || day.getDay() === 6) ? "bg-gray-50" : "bg-white"
                  )}
                  style={{ width: dayWidth }}
                >
                  <span className="opacity-50">{format(day, 'dd')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rows */}
          <div className="relative flex-1 overflow-y-auto">
            {/* Grid Lines Overlay */}
            <div className="absolute inset-0 pointer-events-none flex">
              <div style={{ width: leftColWidth }} className="flex-shrink-0 border-r border-[#E5E7EB]" />
              {days.map(day => (
                <div 
                  key={day.toString()} 
                  className={cn(
                    "flex-shrink-0 border-r border-[#E5E7EB]/30",
                    (day.getDay() === 0 || day.getDay() === 6) ? "bg-gray-50/20" : ""
                  )}
                  style={{ width: dayWidth }}
                />
              ))}
            </div>

            {/* Content */}
            {categories.map(category => (
              <div key={category} className="relative border-b border-[#E5E7EB]">
                <div className="flex">
                  <div 
                    style={{ width: leftColWidth }}
                    className={cn(
                      "flex-shrink-0 p-2 border-r border-[#E5E7EB] font-bold text-[11px] flex items-center gap-1.5",
                      CATEGORY_LIGHT_COLORS[category]
                    )}
                  >
                    <div className={cn("w-1 h-3 rounded-full", CATEGORY_COLORS[category])} />
                    {category}
                  </div>
                  <div className="flex-1 h-6" />
                </div>
                
                {projects.filter(p => p.category === category).map(project => {
                  const start = new Date(project.startDate);
                  const end = new Date(project.endDate);
                  const left = differenceInDays(start, startDate) * dayWidth;
                  const width = (differenceInDays(end, start) + 1) * dayWidth;
                  
                  return (
                    <div key={project.id} className="flex group hover:bg-gray-50/50 transition-colors">
                      <div 
                        style={{ width: leftColWidth }}
                        className="flex-shrink-0 p-1.5 pl-6 border-r border-[#E5E7EB] text-[10px] flex flex-col justify-center"
                      >
                        <span className="font-medium text-gray-800 truncate" title={project.name}>
                          {project.name}
                        </span>
                      </div>
                      <div className="relative flex-1 h-8 flex items-center">
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          onMouseEnter={() => setHoveredProject(project.id)}
                          onMouseLeave={() => setHoveredProject(null)}
                          className={cn(
                            "absolute h-5 rounded shadow-sm border flex items-center px-1.5 cursor-pointer transition-all",
                            CATEGORY_COLORS[category],
                            CATEGORY_BORDER_COLORS[category],
                            project.resource === 0 && "bg-gray-300 border-gray-400 opacity-60",
                            hoveredProject === project.id && "ring-2 ring-offset-1 ring-blue-400 z-10 scale-[1.01]"
                          )}
                          style={{ left, width }}
                        >
                          <span className="text-[9px] font-bold text-white truncate">
                            {project.resource > 0 ? `${project.resource} 人力` : '缺口'}
                          </span>
                          
                          {/* Tooltip */}
                          <AnimatePresence>
                            {hoveredProject === project.id && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute bottom-full left-0 mb-1 w-56 bg-white p-2 rounded shadow-lg border border-gray-200 z-50 text-[10px] text-gray-700 pointer-events-none"
                              >
                                <div className="font-bold mb-0.5 text-gray-900">{project.name}</div>
                                <div className="grid grid-cols-2 gap-x-2">
                                  <span className="text-gray-400">周期:</span>
                                  <span>{project.startDate} ~ {project.endDate}</span>
                                  <span className="text-gray-400">投入:</span>
                                  <span className="font-bold">{project.resource} 人力</span>
                                  <span className="text-gray-400">来源:</span>
                                  <span>{project.resourceSource}</span>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Resource Usage Summary */}
          <div className="sticky bottom-0 z-20 bg-white border-t border-[#E5E7EB] shadow-[0_-2px_4px_rgba(0,0,0,0.05)]">
            <div className="flex">
              <div style={{ width: leftColWidth }} className="flex-shrink-0 border-r border-[#E5E7EB] bg-gray-50 p-2 flex flex-col justify-center">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">总资源投入 (人力)</div>
              </div>
              <div className="flex h-16 items-end pb-1">
                {resourceUsage.map((usage, idx) => {
                  const height = Math.min(usage.total * 12, 45); // Scale for visualization
                  return (
                    <div 
                      key={idx} 
                      className="flex-shrink-0 flex flex-col items-center justify-end group relative"
                      style={{ width: dayWidth }}
                    >
                      <div className="absolute -top-3 text-[8px] font-bold text-gray-400">
                        {usage.total > 0 ? usage.total.toFixed(1) : ''}
                      </div>
                      <div 
                        className={cn(
                          "w-3 rounded-t-sm transition-all duration-300",
                          usage.isConflict ? "bg-red-500" : "bg-blue-400"
                        )}
                        style={{ height: `${height}px` }}
                      />
                      
                      {/* Hover Info */}
                      <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                        <div className="bg-gray-800 text-white text-[9px] py-0.5 px-1.5 rounded whitespace-nowrap">
                          {format(usage.date, 'MM/dd')}: {usage.total.toFixed(1)} 人力
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Summary */}
      <div className="p-3 bg-gray-50 border-t border-[#E5E7EB] flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-red-600 font-bold">
            <AlertTriangle className="w-3.5 h-3.5" />
            资源冲突预警：4月7日-4月13日期间，经管人力资源投入峰值达到 3.3，超出承接能力。
          </div>
        </div>
      </div>
    </div>
  );
};
