import React, { useState, useEffect } from 'react';
import { Car, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import Card from '../Card';
import { api } from '../../utils/api';

export interface StatCardData {
  title: string;
  value: string | number;
  gradient: 'blue' | 'green' | 'orange' | 'red' | 'white' | 'light-blue' | 'light-green' | 'light-red' | 'light-orange' | 'emerald' | 'rose' | 'amber' | 'indigo';
  icon: React.ReactNode;
  trend?: { value: string; isPositive: boolean };
}

interface DashboardStatsCardsProps {
  statsData?: any;
  onStatClick?: (stat: string | null) => void;
  selectedStat?: string | null;
  customStats?: StatCardData[];
}

const DashboardStatsCards: React.FC<DashboardStatsCardsProps> = ({ 
  statsData: providedStatsData, 
  onStatClick, 
  selectedStat,
  customStats
}) => {
  const [fetchedStatsData, setFetchedStatsData] = useState<any>(null);

  useEffect(() => {
    // Only fetch if data is not provided via props AND no customStats are provided
    if (!providedStatsData && (!customStats || customStats.length === 0)) {
      const fetchStats = async () => {
        try {
          const data = await api.get('/reports/stats');
          setFetchedStatsData(data);
        } catch (error) {
          console.error('Error fetching dashboard stats cards data:', error);
        }
      };
      fetchStats();
    }
  }, [providedStatsData, customStats]);

  const activeStatsData = providedStatsData || fetchedStatsData;

  const defaultStats: StatCardData[] = [
    { title: 'TOTAL VEHICLES', value: activeStatsData?.vehicles?.total || 0, gradient: 'blue',   icon: <Car size={20} />,         trend: { value: 'Live',       isPositive: true  } },
    { title: 'ROADWORTHY',     value: activeStatsData?.vehicles?.active || 0, gradient: 'orange', icon: <CheckCircle2 size={20} />, trend: { value: 'Active',     isPositive: true  } },
    { title: 'VOR',            value: activeStatsData?.vehicles?.vor || 0,    gradient: 'green',  icon: <AlertCircle size={20} />,  trend: { value: 'Restricted', isPositive: false } },
    { title: 'DEFECTS',        value: activeStatsData?.defects?.open || 0,    gradient: 'red',    icon: <Clock size={20} />,        trend: { value: 'Open',       isPositive: false } },
  ];

  const statsToRender = customStats || defaultStats;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-2">
      {statsToRender.map((stat, i) => (
        <Card 
          key={i} 
          {...stat} 
          isDashboard={true}
          onClick={() => onStatClick && onStatClick(selectedStat === stat.title ? null : stat.title)}
          isActive={selectedStat === stat.title}
        />
      ))}
    </div>
  );
};

export default DashboardStatsCards;
