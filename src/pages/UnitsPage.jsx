import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit, Plus, Scale, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import { Button, Modal, Form, Input, Heading, Loader } from 'rsuite';

const UnitsPage = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState(null);
    const [formData, setFormData] = useState({ name: '' });

    // Queries
    const { data: unitsRes, isLoading } = useQuery({
        queryKey: ['units'],
        queryFn: api.getUnits
    });

    const units = unitsRes?.data || [];

    // Mutations
    const createMutation = useMutation({
        mutationFn: api.createUnit,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['units'] });
            toast.success('Thêm đơn vị mới thành công!');
            setIsModalOpen(false);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => api.updateUnit(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['units'] });
            toast.success('Cập nhật đơn vị thành công!');
            setIsModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: api.deleteUnit,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['units'] });
            toast.success('Đã xóa đơn vị tính.');
        }
    });

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.name) return;

        if (editingUnit) {
            updateMutation.mutate({ id: editingUnit.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const deleteUnit = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa đơn vị tính này?')) {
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
            label: 'Tên đơn vị tính',
            sortable: true,
            flexGrow: 1,
            render: (val) => (
                <div className="flex items-center gap-2 h-full">
                    <div className="w-6 h-6 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center">
                        <Scale className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 text-sm tracking-tight">{val}</span>
                </div>
            )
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
                        onClick={() => { setEditingUnit(row); setFormData(row); setIsModalOpen(true); }}
                        className="!p-1.5 !text-slate-400 hover:!text-blue-600 dark:hover:!text-blue-400 !transition-colors !rounded-lg hover:!bg-blue-50 dark:hover:!bg-blue-900/20"
                    >
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={() => deleteUnit(row.id)}
                        className="!p-1.5 !text-slate-400 hover:!text-red-600 dark:hover:!text-red-400 !transition-colors !rounded-lg hover:!bg-red-50 dark:hover:!bg-red-900/20"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <Heading level={2} className="!text-xl !font-bold !text-slate-800 dark:!text-slate-100 !italic !tracking-tight !uppercase !flex !items-center !gap-2">
                        <Scale className="w-5 h-5 text-blue-600" />
                        Quản lý Đơn vị tính
                    </Heading>
                    <p className="text-slate-500 dark:text-slate-400 text-xs italic">Quản lý các loại hình đo lường cho sản phẩm trong hệ thống.</p>
                </div>
                <Button
                    appearance="primary"
                    color="blue"
                    className="!flex !items-center !gap-2 !rounded-xl !px-6 !py-2.5 !shadow-lg !shadow-blue-500/20 !font-black !active:scale-95"
                    onClick={() => {
                        setEditingUnit(null);
                        setFormData({ name: '' });
                        setIsModalOpen(true);
                    }}
                >
                    <Plus className="w-5 h-5" /> THÊM ĐƠN VỊ MỚI
                </Button>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader size="lg" content="Đang tải dữ liệu..." vertical />
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    data={units}
                    emptyMessage="Không tìm thấy đơn vị tính nào."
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
                        <Scale className="w-5 h-5 text-blue-600" />
                        {editingUnit ? 'Cập nhật đơn vị tính' : 'Thêm đơn vị mới'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <Form fluid onSubmit={handleSave} className="space-y-4">
                        <Form.Group>
                            <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Tên đơn vị tính *</Form.ControlLabel>
                            <Input
                                required
                                value={formData.name}
                                onChange={val => setFormData({ ...formData, name: val })}
                                className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700 !py-2"
                                placeholder="Ví dụ: Cái, Bộ, Mét, Thùng..."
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
                                {editingUnit ? 'CẬP NHẬT' : 'XÁC NHẬN'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default UnitsPage;
