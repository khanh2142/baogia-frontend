import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    FileText,
    User,
    Calendar,
    Eye,
    Trash2,
    Plus,
    Search as SearchIcon,
    X,
    Clock,
    Download,
    Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import { Button, Input, DatePicker, Stack, InputGroup, Heading, Loader } from 'rsuite';

const QuotationsListPage = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [stagedSearchCode, setStagedSearchCode] = useState('');
    const [searchCode, setSearchCode] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    // Queries
    const { data: quotationsRes, isLoading } = useQuery({
        queryKey: ['quotations', { searchCode, fromDate, toDate }],
        queryFn: () => {
            const params = {};
            if (searchCode) params.q = searchCode;
            if (fromDate) params.startDate = fromDate;
            if (toDate) params.endDate = toDate;
            return api.searchQuotations(params);
        }
    });

    const quotations = quotationsRes?.data || [];

    // Mutations
    const deleteMutation = useMutation({
        mutationFn: api.deleteQuotation,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quotations'] });
            toast.success('Đã xóa báo giá thành công!');
        }
    });

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa báo giá này không?')) {
            deleteMutation.mutate(id);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const parseDate = (dateStr) => {
        if (!dateStr) return null;
        const [day, month, year] = dateStr.split('/');
        return new Date(year, month - 1, day);
    };

    const clearFilters = () => {
        setStagedSearchCode('');
        setSearchCode('');
        setFromDate('');
        setToDate('');
    };

    const handleSearch = () => {
        setSearchCode(stagedSearchCode);
    };

    const columns = [
        {
            key: 'stt',
            label: 'STT',
            width: 60,
            align: 'center',
            render: (val, row, index) => (
                <span className="text-slate-400 font-mono text-[10px]">
                    {String(index + 1).padStart(2, '0')}
                </span>
            )
        },
        {
            key: 'quoteId',
            label: 'Mã báo giá',
            sortable: true,
            width: 180,
            render: (val) => (
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 text-sm tracking-tight">{val}</span>
                </div>
            )
        },
        {
            key: 'clientName',
            label: 'Khách hàng',
            sortable: true,
            flexGrow: 1,
            render: (val, row) => (
                <div className="flex flex-col">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700 dark:text-slate-200">
                        <User className="w-3 h-3 text-slate-400" /> {val}
                    </div>
                </div>
            )
        },
        {
            key: 'date',
            label: 'Ngày tạo',
            sortable: true,
            width: 120,
            render: (val) => (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <Calendar className="w-3 h-3" /> {val}
                </div>
            )
        },
        {
            key: 'total',
            label: 'Tổng tiền',
            align: 'right',
            sortable: true,
            width: 150,
            className: 'font-black text-slate-900 dark:text-slate-100 text-sm',
            render: (val) => formatCurrency(val)
        },
        {
            key: 'actions',
            label: 'Thao tác',
            width: 100,
            align: 'right',
            render: (val, row) => (
                <div className="flex justify-end gap-1">
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={(e) => { e.stopPropagation(); navigate(`/quotations/${row.id}`); }}
                        className="!p-1.5 !text-slate-400 hover:!text-blue-600 dark:hover:!text-blue-400 !transition-all !rounded-lg hover:!bg-blue-50 dark:hover:!bg-blue-900/20"
                        title="Xem chi tiết"
                    >
                        <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
                        className="!p-1.5 !text-slate-400 hover:!text-red-600 dark:hover:!text-red-400 !transition-all !rounded-lg hover:!bg-red-50 dark:hover:!bg-red-900/20"
                        title="Xóa"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ];

    return (
        <div className="">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <Heading level={2} className="!text-xl !font-bold !text-slate-800 dark:!text-slate-100 !italic !flex !items-center !gap-2 !tracking-tight">
                        <FileText className="w-5 h-5 text-blue-600" />
                        Danh sách Báo giá
                    </Heading>
                    <p className="text-slate-500 dark:text-slate-400 text-xs italic">Quản lý và xem lại các bản báo giá đã tạo cho khách hàng.</p>
                </div>
                <Button
                    appearance="primary"
                    color="blue"
                    className="!flex !items-center !gap-2 !rounded-xl !px-6 !py-2.5 !shadow-lg !shadow-blue-500/20 !font-black !active:scale-95"
                    onClick={() => navigate('/quotations/new')}
                >
                    <Plus className="w-5 h-5" /> TẠO BÁO GIÁ MỚI
                </Button>
            </div>

            {/* Advanced Filters RSuite Integrated */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                <Stack spacing={16} wrap className="items-end">
                    <div className="flex-1 min-w-[300px] space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2 ml-1">
                            <SearchIcon className="w-3 h-3" /> Tìm kiếm thông tin
                        </label>
                        <Input
                            placeholder="Mã báo giá hoặc tên khách hàng..."
                            value={stagedSearchCode}
                            onChange={val => setStagedSearchCode(val)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="!rounded-xl !bg-slate-50 dark:!bg-slate-800/30 !border-slate-100 dark:!border-slate-800 !py-2"
                        />
                    </div>
                    <div className="w-full md:w-48 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2 ml-1">
                            <Calendar className="w-3 h-3" /> Từ ngày
                        </label>
                        <DatePicker
                            block
                            oneTap
                            format="dd/MM/yyyy"
                            placeholder="Chọn ngày"
                            value={fromDate ? new Date(fromDate) : null}
                            onChange={val => setFromDate(val ? val.toISOString().split('T')[0] : '')}
                            className="!rounded-xl"
                        />
                    </div>
                    <div className="w-full md:w-48 space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2 ml-1">
                            <Calendar className="w-3 h-3" /> Đến ngày
                        </label>
                        <DatePicker
                            block
                            oneTap
                            format="dd/MM/yyyy"
                            placeholder="Chọn ngày"
                            value={toDate ? new Date(toDate) : null}
                            onChange={val => setToDate(val ? val.toISOString().split('T')[0] : '')}
                            className="!rounded-xl"
                        />
                    </div>
                    <Stack spacing={8}>
                        <Button
                            appearance="primary"
                            color="cyan"
                            className="!rounded-xl !px-6 !font-black !shadow-lg !shadow-cyan-500/20"
                            onClick={handleSearch}
                        >
                            TÌM KIẾM
                        </Button>
                        <Button
                            appearance="subtle"
                            disabled={!stagedSearchCode && !fromDate && !toDate}
                            onClick={clearFilters}
                            className="!rounded-xl !p-2"
                        >
                            <X className="w-5 h-5 text-slate-400" />
                        </Button>
                    </Stack>
                </Stack>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader size="lg" content="Đang tải dữ liệu..." vertical />
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    data={quotations}
                    emptyMessage="Không tìm thấy báo giá nào phù hợp với bộ lọc."
                    onRowClick={(row) => navigate(`/quotations/${row.id}`)}
                />
            )}
        </div>
    );
};

export default QuotationsListPage;
