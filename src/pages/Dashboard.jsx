import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    Users,
    Package,
    FileText,
    TrendingUp,
    ArrowUpRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import { Heading, Loader } from 'rsuite';

const Dashboard = () => {
    const navigate = useNavigate();

    // Queries
    const { data: productsRes, isLoading: productsLoading } = useQuery({
        queryKey: ['products'],
        queryFn: api.getProducts
    });

    const { data: clientsRes, isLoading: clientsLoading } = useQuery({
        queryKey: ['clients'],
        queryFn: api.getClients
    });

    const { data: quotationsRes, isLoading: quotationsLoading } = useQuery({
        queryKey: ['quotations'],
        queryFn: api.getQuotations
    });

    const isLoading = productsLoading || clientsLoading || quotationsLoading;

    // Computed Stats
    const { stats, chartData } = useMemo(() => {
        const quotations = quotationsRes?.data || [];
        const productsCount = productsRes?.data?.length || 0;
        const clientsCount = clientsRes?.data?.length || 0;
        const totalRevenue = quotations.reduce((acc, q) => acc + (q.total || 0), 0);

        // Group quotations by date for the last 30 days
        const last30Days = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toLocaleDateString('vi-VN');
            last30Days.push({
                name: dateStr.split('/')[0] + '/' + dateStr.split('/')[1],
                fullDate: dateStr,
                count: 0,
                value: 0
            });
        }

        quotations.forEach(q => {
            const dayMatch = last30Days.find(d => d.fullDate === q.date);
            if (dayMatch) {
                dayMatch.count += 1;
                dayMatch.value += q.total || 0;
            }
        });

        return {
            stats: {
                products: productsCount,
                clients: clientsCount,
                quotations: quotations.length,
                revenue: totalRevenue
            },
            chartData: last30Days
        };
    }, [productsRes, clientsRes, quotationsRes]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);
    };

    const cards = [
        { label: 'Tổng sản phẩm', value: stats.products, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50', path: '/products' },
        { label: 'Tổng khách hàng', value: stats.clients, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50', path: '/clients' },
        { label: 'Báo giá đã tạo', value: stats.quotations, icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50', path: '/quotations' },
        { label: 'Doanh thu dự kiến', value: formatCurrency(stats.revenue), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', path: '/quotations' },
    ];

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <Heading level={2} className="!text-xl !font-bold !text-slate-800 dark:!text-slate-100 !italic">Chào buổi chiều! 👋</Heading>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Hệ thống quản lý nội bộ Tool báo giá.</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Thời gian hệ thống</p>
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">{new Date().toLocaleDateString('vi-VN')}</p>
                </div>
            </div>

            {isLoading ? (
                <div className="h-64 flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 transition-colors">
                    <Loader size="lg" content="Đang tải số liệu thống kê..." vertical />
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {cards.map((card, index) => (
                            <motion.div
                                key={card.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                onClick={() => navigate(card.path)}
                                className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all cursor-pointer hover:shadow-lg hover:-translate-y-1 group"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className={`${card.bg} dark:bg-slate-800/50 ${card.color} p-2.5 rounded-xl group-hover:scale-110 transition-transform`}>
                                        <card.icon className="w-5 h-5" />
                                    </div>
                                    <span className="text-emerald-500 text-[10px] font-bold flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                                        <ArrowUpRight className="w-3 h-3" /> Chi tiết
                                    </span>
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">{card.label}</p>
                                    <p className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{card.value}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 transition-colors">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <Heading level={6} className="!text-xs !font-black !text-slate-400 dark:!text-slate-500 !uppercase !tracking-[0.2em] !mb-1">Xu hướng báo giá</Heading>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                    <Heading level={3} className="!text-lg !font-bold !text-slate-800 dark:!text-slate-100">Thống kê 30 ngày qua</Heading>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Tổng báo giá</p>
                                    <p className="text-sm font-black text-slate-800 dark:text-slate-200">{stats.quotations}</p>
                                </div>
                                <div className="w-px h-8 bg-slate-100 dark:bg-slate-800"></div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Giá trị (VND)</p>
                                    <p className="text-sm font-black text-blue-600 shadow-blue-500/20">{formatCurrency(stats.revenue)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                                        tickFormatter={(value) => value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : value}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1e293b',
                                            border: 'none',
                                            borderRadius: '12px',
                                            color: '#fff',
                                            fontSize: '12px',
                                            padding: '12px'
                                        }}
                                        itemStyle={{ color: '#60a5fa', fontWeight: 'bold' }}
                                        formatter={(value) => [formatCurrency(value), 'Giá trị']}
                                        labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorValue)"
                                        animationDuration={1500}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Dashboard;
