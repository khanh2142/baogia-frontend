import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, User, Mail, Phone, MapPin, Loader2, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import { Button, Modal, Form, Input, InputGroup, Heading, Loader } from 'rsuite';

const ClientsPage = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });

    // Queries
    const { data: clientsRes, isLoading } = useQuery({
        queryKey: ['clients'],
        queryFn: api.getClients
    });

    const clients = clientsRes?.data || [];

    // Mutations
    const createMutation = useMutation({
        mutationFn: api.createClient,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            toast.success('Thêm khách hàng mới thành công!');
            setIsModalOpen(false);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => api.updateClient(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            toast.success('Cập nhật khách hàng thành công!');
            setIsModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: api.deleteClient,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            toast.success('Đã xóa khách hàng.');
        }
    });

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
            key: 'name',
            label: 'Tên đối tác',
            sortable: true,
            flexGrow: 1,
            render: (val) => (
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center">
                        <User className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 text-sm tracking-tight">{val}</span>
                </div>
            )
        },
        {
            key: 'email',
            label: 'Email',
            sortable: true,
            width: 200,
            render: (val) => (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <Mail className="w-3 h-3 text-slate-400" /> {val}
                </div>
            )
        },
        {
            key: 'phone',
            label: 'Số điện thoại',
            sortable: true,
            width: 150,
            render: (val) => (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <Phone className="w-3 h-3 text-slate-400" /> {val}
                </div>
            )
        },
        {
            key: 'address',
            label: 'Địa chỉ',
            sortable: true,
            width: 250,
            render: (val) => (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3 h-3 text-slate-400" /> {val}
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
                        onClick={() => openEdit(row)}
                        className="!p-1.5 !text-slate-400 hover:!text-blue-600 dark:hover:!text-blue-400 !transition-colors !rounded-lg hover:!bg-blue-50 dark:hover:!bg-blue-900/20"
                    >
                        <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={() => deleteClient(row.id)}
                        className="!p-1.5 !text-slate-400 hover:!text-red-600 dark:hover:!text-red-400 !transition-colors !rounded-lg hover:!bg-red-50 dark:hover:!bg-red-900/20"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ];

    const validateForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error('Email không hợp lệ!');
            return false;
        }

        const phoneRegex = /^[0-9]+$/;
        if (!phoneRegex.test(formData.phone)) {
            toast.error('Số điện thoại chỉ được chứa ký số!');
            return false;
        }

        return true;
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        if (editingClient) {
            updateMutation.mutate({ id: editingClient.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const openEdit = (client) => {
        setEditingClient(client);
        setFormData(client);
        setIsModalOpen(true);
    };

    const deleteClient = async (id) => {
        if (confirm('Bạn có chắc chắn muốn xóa khách hàng này?')) {
            deleteMutation.mutate(id);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <Heading level={2} className="!text-xl !font-bold !text-slate-800 dark:!text-slate-100 !italic !tracking-tight">Quản lý Khách hàng</Heading>
                    <p className="text-slate-500 dark:text-slate-400 text-xs italic">Quản lý cơ sở dữ liệu khách hàng và đối tác của bạn</p>
                </div>
                <Button
                    appearance="primary"
                    color="blue"
                    className="!flex !items-center !gap-2 !rounded-xl !px-6 !py-2.5 !shadow-lg !shadow-blue-500/10 !font-black !active:scale-95"
                    onClick={() => { setIsModalOpen(true); setEditingClient(null); setFormData({ name: '', email: '', phone: '', address: '' }); }}
                >
                    <Plus className="w-5 h-5" /> THÊM KHÁCH HÀNG
                </Button>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader size="lg" content="Đang tải dữ liệu..." vertical />
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    data={clients}
                    emptyMessage="Không tìm thấy khách hàng nào."
                />
            )}

            {/* Modal - RSuite Integrated */}
            <Modal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                size="sm"
                className="dark:bg-slate-900"
            >
                <Modal.Header>
                    <Modal.Title className="!font-bold !text-slate-800 dark:!text-slate-100 flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        {editingClient ? 'Chỉnh sửa khách hàng' : 'Thêm khách hàng mới'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <Form fluid onSubmit={handleSave} className="space-y-4">
                        <Form.Group>
                            <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Tên khách hàng / Công ty *</Form.ControlLabel>
                            <Input
                                required
                                value={formData.name}
                                onChange={val => setFormData({ ...formData, name: val })}
                                className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700 !py-2"
                                placeholder="Ví dụ: Công ty TNHH Giải pháp Công nghệ..."
                            />
                        </Form.Group>

                        <div className="grid grid-cols-2 gap-4">
                            <Form.Group>
                                <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Email liên hệ *</Form.ControlLabel>
                                <Input
                                    required
                                    type="email"
                                    value={formData.email}
                                    onChange={val => setFormData({ ...formData, email: val })}
                                    className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700 !py-2"
                                    placeholder="email@vidu.com"
                                />
                            </Form.Group>
                            <Form.Group>
                                <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Số điện thoại *</Form.ControlLabel>
                                <Input
                                    required
                                    value={formData.phone}
                                    onChange={val => setFormData({ ...formData, phone: val })}
                                    className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700 !py-2"
                                    placeholder="09xx.xxx.xxx"
                                />
                            </Form.Group>
                        </div>

                        <Form.Group>
                            <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Địa chỉ trụ sở / liên hệ *</Form.ControlLabel>
                            <Input
                                as="textarea"
                                rows={3}
                                required
                                value={formData.address}
                                onChange={val => setFormData({ ...formData, address: val })}
                                className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700"
                                placeholder="Địa chỉ chi tiết..."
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
                                className="flex-1 !rounded-xl !py-2.5 !font-black !shadow-lg !shadow-blue-500/10"
                            >
                                LƯU THÔNG TIN
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default ClientsPage;
