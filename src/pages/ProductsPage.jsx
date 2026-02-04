import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit2, Trash2, Package, Loader2, Edit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import DataTable from '../components/DataTable';
import { Button, Modal, Form, Input, SelectPicker, InputGroup, Heading, Loader } from 'rsuite';

const ProductsPage = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({ name: '', price: 0, unit: '', vat: 0 });

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    // Queries
    const { data: productsRes, isLoading: productsLoading } = useQuery({
        queryKey: ['products'],
        queryFn: api.getProducts
    });

    const { data: unitsRes, isLoading: unitsLoading } = useQuery({
        queryKey: ['units'],
        queryFn: api.getUnits
    });

    const { data: vatsRes, isLoading: vatsLoading } = useQuery({
        queryKey: ['vats'],
        queryFn: api.getVats
    });

    const products = productsRes?.data || [];
    const availableUnits = unitsRes?.data || [];
    const availableVats = vatsRes?.data || [];
    const isLoading = productsLoading || unitsLoading || vatsLoading;

    // Mutations
    const createMutation = useMutation({
        mutationFn: (newProduct) => api.createProduct({ ...newProduct, category: 'General' }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Thêm sản phẩm mới thành công!');
            setIsModalOpen(false);
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => api.updateProduct(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Cập nhật sản phẩm thành công!');
            setIsModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: api.deleteProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Đã xóa sản phẩm.');
        }
    });

    const columns = [
        {
            key: 'stt',
            label: 'STT',
            width: 60,
            align: 'center',
            render: (val, row, index) => (
                <span className="text-slate-400 font-mono text-[10px] flex items-center">
                    {String(index + 1).padStart(2, '0')}
                </span>
            )
        },
        {
            key: 'name',
            label: 'Tên sản phẩm',
            sortable: true,
            flexGrow: 1,
            render: (val) => (
                <div className="flex items-center gap-2 h-full">
                    <div className="w-6 h-6 bg-blue-50/50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center">
                        <Package className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200 text-sm tracking-tight">{val}</span>
                </div>
            )
        },
        {
            key: 'price',
            label: 'Đơn giá',
            align: 'right',
            width: 150,
            sortable: true,
            className: 'font-black text-slate-800 dark:text-slate-100 text-sm',
            render: (val) => formatCurrency(val)
        },
        {
            key: 'unit',
            label: 'Đơn vị',
            align: 'center',
            width: 100,
            sortable: true,
            render: (val) => (
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-100 dark:border-slate-700 uppercase">
                    {val}
                </span>
            )
        },
        {
            key: 'vat',
            label: 'Thuế VAT',
            align: 'center',
            width: 100,
            sortable: true,
            render: (val) => (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                    {val || 0}%
                </span>
            )
        },
        {
            key: 'actions',
            label: 'Thao tác',
            width: 100,
            align: 'right',
            render: (val, row) => (
                <div className="flex justify-end gap-1 text-center">
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={() => openEdit(row)}
                        className="!p-1.5 !text-slate-400 hover:!text-blue-600 dark:hover:!text-blue-400 !transition-all !rounded-lg hover:!bg-blue-50 dark:hover:!bg-blue-900/20"
                    >
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                        appearance="subtle"
                        size="xs"
                        onClick={() => deleteProduct(row.id)}
                        className="!p-1.5 !text-slate-400 hover:!text-red-500 !transition-all !rounded-lg hover:!bg-red-50 dark:hover:!bg-red-900/20"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ];

    useEffect(() => {
        if (!editingProduct && isModalOpen) {
            if (!formData.unit && availableUnits.length > 0) {
                setFormData(prev => ({ ...prev, unit: availableUnits[0].name }));
            }
            if (formData.vat === 0 && availableVats.length > 0) {
                setFormData(prev => ({ ...prev, vat: availableVats[0].rate }));
            }
        }
    }, [isModalOpen, editingProduct, availableUnits, availableVats]);

    const handleSave = async (e) => {
        e.preventDefault();

        if (formData.price < 0) {
            toast.error('Đơn giá không thể nhỏ hơn 0');
            return;
        }

        if (editingProduct) {
            updateMutation.mutate({ id: editingProduct.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const openEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            price: product.price,
            unit: product.unit,
            vat: product.vat
        });
        setIsModalOpen(true);
    };

    const deleteProduct = async (id) => {
        if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
            deleteMutation.mutate(id);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <Heading level={2} className="!text-xl !font-bold !text-slate-800 dark:!text-slate-100 !italic">Quản lý Sản phẩm</Heading>
                    <p className="text-slate-500 dark:text-slate-400 text-xs italic">Quản lý danh mục sản phẩm và dịch vụ nội bộ</p>
                </div>
                <Button
                    appearance="primary"
                    color="blue"
                    className="!flex !items-center !gap-2 !rounded-xl !px-6 !py-2.5 !shadow-lg !shadow-blue-500/20 !font-black !active:scale-95"
                    onClick={() => {
                        setIsModalOpen(true);
                        setEditingProduct(null);
                        setFormData({ name: '', price: 0, unit: availableUnits[0]?.name || '', vat: availableVats[0]?.rate || 0 });
                    }}
                >
                    <Plus className="w-5 h-5" /> THÊM SẢN PHẨM
                </Button>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader size="lg" content="Đang tải dữ liệu..." vertical />
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    data={products}
                    emptyMessage="Không tìm thấy sản phẩm nào."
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
                        <Package className="w-5 h-5 text-blue-600" />
                        {editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <Form fluid onSubmit={handleSave} className="space-y-4">
                        <Form.Group>
                            <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Tên sản phẩm/dịch vụ *</Form.ControlLabel>
                            <Input
                                required
                                value={formData.name}
                                onChange={val => setFormData({ ...formData, name: val })}
                                className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700 !py-2"
                                placeholder="Ví dụ: Thiết kế đồ họa..."
                            />
                        </Form.Group>

                        <Form.Group>
                            <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Đơn giá *</Form.ControlLabel>
                            <InputGroup className="!rounded-xl !bg-white dark:!bg-slate-800 !border-slate-200 dark:!border-slate-700">
                                <Input
                                    required
                                    type="number"
                                    value={formData.price}
                                    onChange={val => setFormData({ ...formData, price: parseInt(val) || 0 })}
                                    className="!font-black"
                                />
                                <InputGroup.Addon className="!bg-slate-50 dark:!bg-slate-800 !text-slate-400 !font-bold">VND</InputGroup.Addon>
                            </InputGroup>
                        </Form.Group>

                        <div className="grid grid-cols-2 gap-4">
                            <Form.Group>
                                <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Đơn vị tính *</Form.ControlLabel>
                                <SelectPicker
                                    data={availableUnits.map(unit => ({ label: unit.name, value: unit.name }))}
                                    value={formData.unit}
                                    onChange={val => setFormData({ ...formData, unit: val })}
                                    block
                                    className="!rounded-xl"
                                    placeholder="Chọn đơn vị..."
                                    cleanable={false}
                                />
                            </Form.Group>

                            <Form.Group>
                                <Form.ControlLabel className="!font-bold !text-slate-600 dark:!text-slate-400 !italic !text-[11px] !uppercase !tracking-wider">Thuế VAT (%) *</Form.ControlLabel>
                                <SelectPicker
                                    data={availableVats.map(v => ({ label: `${v.name} (${v.rate}%)`, value: v.rate }))}
                                    value={formData.vat}
                                    onChange={val => setFormData({ ...formData, vat: val })}
                                    block
                                    className="!rounded-xl"
                                    placeholder="Chọn mức thuế..."
                                    cleanable={false}
                                />
                            </Form.Group>
                        </div>

                        {/* Footer Buttons integrated in Body for spacing */}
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
                                className="flex-1 !rounded-xl !py-2.5 !font-black !shadow-lg !shadow-blue-500/20"
                            >
                                LƯU SẢN PHẨM
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default ProductsPage;
