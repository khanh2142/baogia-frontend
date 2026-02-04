import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Plus,
    Search,
    Trash2,
    Edit,
    Percent,
    X,
    CheckCircle2,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import { Button, Modal, Form, Input, InputGroup, Heading, Loader } from 'rsuite';

const VatsPage = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVat, setEditingVat] = useState(null);
    const [formData, setFormData] = useState({ name: '', rate: '' });

    // Queries
    const { data: vatsRes, isLoading } = useQuery({
        queryKey: ['vats'],
        queryFn: api.getVats
    });

    const vats = vatsRes?.data || [];

    // Mutations
    const createMutation = useMutation({
        mutationFn: api.createVat,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vats'] });
            toast.success('Thêm thuế VAT thành công');
            setIsModalOpen(false);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => api.updateVat(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vats'] });
            toast.success('Cập nhật thuế VAT thành công');
            setIsModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: api.deleteVat,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['vats'] });
            toast.success('Xóa thuế VAT thành công');
        }
    });

    const handleOpenModal = (vat = null) => {
        if (vat) {
            setEditingVat(vat);
            setFormData({ name: vat.name, rate: vat.rate });
        } else {
            setEditingVat(null);
            setFormData({ name: '', rate: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const vatData = {
            ...formData,
            rate: parseFloat(formData.rate)
        };

        if (editingVat) {
            updateMutation.mutate({ id: editingVat.id, data: vatData });
        } else {
            createMutation.mutate(vatData);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa mức thuế này?')) {
            deleteMutation.mutate(id);
        }
    };

    const columns = [
        {
            key: 'stt',
            label: 'STT',
            width: 60,
            align: 'center',
            render: (val, row, index) => (
                <span className="text-slate-400 font-mono text-[10px] h-full flex items-center">
                    {String(index + 1).padStart(2, '0')}
                </span>
            )
        },
        {
            key: 'name',
            label: 'Tên thuế',
            sortable: true,
            flexGrow: 1,
            render: (value) => (
                <div className="flex items-center gap-3 h-full">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Percent className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200">{value}</span>
                </div>
            )
        },
        {
            key: 'rate',
            label: 'Mức thuế (%)',
            sortable: true,
            width: 150,
            render: (value) => (
                <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold">
                    {value}%
                </span>
            )
        },
        {
            key: 'actions',
            label: 'Thao tác',
            width: 100,
            align: 'right',
            render: (_, row) => (
                <div className="flex justify-end gap-2">
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={() => handleOpenModal(row)}
                        className="!p-1.5 !text-slate-400 hover:!text-blue-600 hover:!bg-blue-50 dark:hover:!bg-blue-900/20 !rounded-lg !transition-all"
                    >
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={() => handleDelete(row.id)}
                        className="!p-1.5 !text-slate-400 hover:!text-red-500 hover:!bg-red-50 dark:hover:!bg-red-900/20 !rounded-lg !transition-all"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ];

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <Heading level={2} className="!text-xl !font-bold !text-slate-800 dark:!text-slate-100 !italic !tracking-tight !uppercase">
                        Quản lý Thuế VAT
                    </Heading>
                    <p className="text-slate-500 dark:text-slate-400 text-xs italic">
                        Thiết lập các mức thuế giá trị gia tăng áp dụng cho hệ thống
                    </p>
                </div>
                <Button
                    appearance="primary"
                    color="blue"
                    className="!flex !items-center !gap-2 !rounded-xl !px-6 !py-2.5 !shadow-lg !shadow-blue-500/20 !font-black !active:scale-95"
                    onClick={() => handleOpenModal()}
                >
                    <Plus className="w-5 h-5" /> THÊM MỨC THUẾ
                </Button>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader size="lg" content="Đang tải dữ liệu..." vertical />
                </div>
            ) : (
                <DataTable
                    data={vats}
                    columns={columns}
                    searchPlaceholder="Tìm kiếm mức thuế..."
                />
            )}

            {/* Modal - RSuite Integrated */}
            <Modal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                size="xs"
                className="dark:bg-slate-900"
            >
                <Modal.Header>
                    <Modal.Title className="!font-bold !text-slate-800 dark:!text-slate-100 flex items-center gap-2 uppercase">
                        <Percent className="w-5 h-5 text-blue-600" />
                        {editingVat ? 'Cập nhật mức thuế' : 'Thêm mức thuế mới'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <Form fluid onSubmit={handleSubmit} className="space-y-4">
                        <Form.Group>
                            <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Tên mức thuế *</Form.ControlLabel>
                            <Input
                                required
                                value={formData.name}
                                onChange={val => setFormData({ ...formData, name: val })}
                                className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700 !py-2"
                                placeholder="Ví dụ: VAT 10%..."
                            />
                        </Form.Group>

                        <Form.Group>
                            <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Mức thuế (%) *</Form.ControlLabel>
                            <Input
                                required
                                type="number"
                                step="0.1"
                                value={formData.rate}
                                onChange={val => setFormData({ ...formData, rate: val })}
                                className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700 !py-2"
                                placeholder="Nhập số (ví dụ: 10)..."
                            />
                        </Form.Group>

                        <div className="pt-6 flex gap-3">
                            <Button
                                onClick={() => setIsModalOpen(false)}
                                appearance="subtle"
                                className="flex-1 !rounded-xl !py-2.5 !font-bold"
                            >
                                HỦY BỎ
                            </Button>
                            <Button
                                type="submit"
                                appearance="primary"
                                color="blue"
                                loading={createMutation.isPending || updateMutation.isPending}
                                className="flex-1 !rounded-xl !py-2.5 !font-black !shadow-lg !shadow-blue-500/10"
                            >
                                {editingVat ? 'CẬP NHẬT' : 'XÁC NHẬN'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default VatsPage;
