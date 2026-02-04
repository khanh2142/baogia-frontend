import React, { useState, useEffect } from 'react';
import {
    FileText,
    Download,
    Printer,
    Mail,
    Plus,
    Trash2,
    Building2,
    User,
    Save,
    X,
    Loader2,
    MapPin,
    Phone,
    Search,
    Percent,
    ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, Button, Modal, SelectPicker, DatePicker, Stack, Input, InputGroup, Heading, Loader } from 'rsuite';
import toast from 'react-hot-toast';

const { Column, HeaderCell, Cell } = Table;
import api from '../services/api';
import QuotationPDF from './QuotationPDF';

const Quotation = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [showProductSelector, setShowProductSelector] = useState(false);
    const [productSearch, setProductSearch] = useState('');
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [masterVat, setMasterVat] = useState(10);
    const [selectedItemIds, setSelectedItemIds] = useState([]);
    const [clientSearch, setClientSearch] = useState('');

    const [items, setItems] = useState([]);

    const generateQuoteId = () => {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        const random = Math.random().toString(36).substring(2, 7).toUpperCase();
        return `BG-${yyyy}${mm}${dd}-${hh}${min}${ss}-${random}`;
    };

    const [clientInfo, setClientInfo] = useState({
        name: 'Chọn khách hàng...',
        address: '',
        email: '',
        phone: '',
        date: new Date().toLocaleDateString('vi-VN'),
        quoteId: generateQuoteId()
    });

    // Queries
    const { data: productsRes, isLoading: productsLoading } = useQuery({
        queryKey: ['products'],
        queryFn: api.getProducts
    });

    const { data: clientsRes, isLoading: clientsLoading } = useQuery({
        queryKey: ['clients'],
        queryFn: api.getClients
    });

    const { data: vatsRes, isLoading: vatsLoading } = useQuery({
        queryKey: ['vats'],
        queryFn: api.getVats
    });

    const { data: unitsRes, isLoading: unitsLoading } = useQuery({
        queryKey: ['units'],
        queryFn: api.getUnits
    });

    const { data: quoteRes, isLoading: quoteLoading } = useQuery({
        queryKey: ['quotation', id],
        queryFn: () => api.getQuotationById(id),
        enabled: !!id
    });

    const availableProducts = productsRes?.data || [];
    const availableClients = clientsRes?.data || [];
    const availableVats = vatsRes?.data || [];
    const availableUnits = unitsRes?.data || [];
    const isLoading = productsLoading || clientsLoading || vatsLoading || unitsLoading || (!!id && quoteLoading);

    useEffect(() => {
        if (id && quoteRes?.data) {
            const quote = quoteRes.data;
            setItems(quote.items);
            setClientInfo(quote.clientInfo);
            if (quote.items.length > 0) {
                setMasterVat(quote.items[0].tax);
            }
        } else if (!id && vatsRes?.data?.length > 0) {
            setMasterVat(vatsRes.data[0].rate);
        }
    }, [id, quoteRes, vatsRes]);

    // Mutations
    const saveMutation = useMutation({
        mutationFn: api.saveQuotation,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quotations'] });
            toast.success('Đã lưu báo giá thành công!');
            navigate('/quotations');
        },
        onError: (error) => {
            console.error('Lỗi khi lưu báo giá:', error);
            toast.error('Có lỗi xảy ra khi lưu báo giá.');
        }
    });

    const handlePrint = () => {
        window.print();
    };

    const handleExportExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Báo Giá');

        // Configure 7 columns (A to G)
        worksheet.columns = [
            { width: 5 },  // A: No
            { width: 40 }, // B: Name
            { width: 12 }, // C: Unit
            { width: 10 }, // D: Qty
            { width: 15 }, // E: Price
            { width: 18 }, // F: Amount
            { width: 15 }  // G: Ghi chu
        ];

        // 1. Company Information Header (Professional Style)
        const headerData = [
            ['CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ TAM BẢO'],
            ['TAM BAO TRADING AND SERVICES COMPANY LIMITED'],
            ['Add: Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân - Dịch Vọng Hậu - Cầu Giấy - Hà Nội'],
            ['Add: 6th Floor, Viet A Building, No. 9 Duy Tan Street - Dich Vong Hau - Cau Giay - Hanoi'],
            ['Tell: 0988 489 618'],
            ['Hotline: 0988 489 618'],
            [''],
            ['BẢNG BÁO GIÁ PRODUCT PRICE LIST'],
            ['']
        ];

        headerData.forEach((row, i) => {
            const r = worksheet.addRow(row);
            worksheet.mergeCells(`A${i + 1}:G${i + 1}`);
            r.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
            if (i < 2) r.getCell(1).font = { bold: true, size: 12 };
            if (i === 7) r.getCell(1).font = { bold: true, size: 16 };
        });

        // 2. Client Information section
        const attnRowIdx = 10;
        worksheet.addRow([`Attn: ${clientInfo.name}`]);
        worksheet.mergeCells(`A${attnRowIdx}:D${attnRowIdx}`);
        worksheet.getCell(`A${attnRowIdx}`).font = { bold: true };

        const addrRowIdx = 11;
        worksheet.addRow([clientInfo.address || '']);
        worksheet.mergeCells(`A${addrRowIdx}:D${addrRowIdx}`);

        // Date row
        const dateRowIdx = 13;
        worksheet.getRow(dateRowIdx).getCell(6).value = `DATE: ${clientInfo.date}`;
        worksheet.mergeCells(`F${dateRowIdx}:G${dateRowIdx}`);
        worksheet.getCell(`F${dateRowIdx}`).alignment = { horizontal: 'right' };
        worksheet.getCell(`F${dateRowIdx}`).font = { bold: true };

        // 3. Table Header
        const tableHeadIdx = 14;
        const h1 = worksheet.addRow(['No', 'Name', 'Unit', 'Qty', 'Unit Price', 'Total Amount', 'Note']);
        const h2 = worksheet.addRow(['(Stt)', '(Tên vật tư)', '(ĐVT)', '(SL)', '(Đơn giá)', '(Thành tiền)', '(Ghi chú)']);

        // Styling headers
        [h1, h2].forEach(row => {
            row.eachCell(cell => {
                cell.font = { bold: true, size: 10 };
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F1F5F9' } };
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
            });
        });

        // 4. Data Rows
        let currentRow = 16;
        items.forEach((item, index) => {
            const row = worksheet.addRow([
                index + 1,
                item.name,
                item.unit,
                item.quantity,
                item.unitPrice,
                item.quantity * item.unitPrice * (1 + item.tax / 100),
                '' // Ghi chú
            ]);

            row.eachCell((cell, colNumber) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
                cell.font = { size: 10 };

                // Alignment
                if (colNumber === 1 || colNumber === 3 || colNumber === 4) cell.alignment = { horizontal: 'center' };
                if (colNumber === 5 || colNumber === 6) {
                    cell.alignment = { horizontal: 'right' };
                    cell.numFmt = '#,##0'; // Thousand separation
                }
            });
            currentRow++;
        });

        // 5. Summary Section
        const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
        const totalTax = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice * (item.tax / 100)), 0);
        const total = subtotal + totalTax;

        const summaryData = [
            ['', 'Total ( VND )', '', '', '', subtotal],
            ['', 'Chiết khấu ( 0% )', '', '', '', 0],
            ['', 'Giá bán sau chiết khấu', '', '', '', subtotal],
            ['', `VAT ${masterVat}%`, '', '', '', totalTax],
            ['', 'Tổng giá trị đơn hàng', '', '', '', total]
        ];

        summaryData.forEach((row, i) => {
            const r = worksheet.addRow(row);
            worksheet.mergeCells(`B${currentRow + i}:E${currentRow + i}`);

            // Style label cell
            const labelCell = r.getCell(2);
            labelCell.font = { bold: true };
            labelCell.alignment = { horizontal: 'center' };
            labelCell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };

            // Style value cell
            const valueCell = r.getCell(6);
            valueCell.font = { bold: true };
            valueCell.numFmt = '#,##0';
            valueCell.alignment = { horizontal: 'right' };
            valueCell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };
        });

        // 6. Footer Notes
        worksheet.addRow([]);
        worksheet.addRow(['* Lưu ý: Note:']).getCell(1).font = { bold: true };
        worksheet.addRow(['- Báo giá trên đã bao gồm VAT và chi phí vận chuyển.']);
        worksheet.addRow(['- Thời gian giao hàng được tính kể từ ngày nhận được PO (Trừ các ngày nghỉ)']);
        worksheet.addRow(['Thanh toán 100% giá trị đơn hàng trước khi giao hàng']);
        worksheet.addRow(['Thông tin STK:']).getCell(1).font = { bold: true };
        worksheet.addRow([' 1019125997 - CONG TY TNHH THUONG MAI VA DICH VU TAM BAO']);
        worksheet.addRow([' Ngân hàng TMCP Ngoại thương Việt Nam']);
        worksheet.addRow(['- Báo giá có hiệu lực trong vòng 15 ngày, kể từ ngày phát hành.']);
        worksheet.addRow([]);

        // Footer Brand
        const lastRow = worksheet.addRow(['', '', '', '', 'CÔNG TY TNHH THƯƠNG MẠI VÀ DỊCH VỤ TAM BẢO']);
        lastRow.getCell(5).font = { bold: true };
        worksheet.mergeCells(`E${worksheet.rowCount}:G${worksheet.rowCount}`);
        lastRow.getCell(5).alignment = { horizontal: 'center' };

        // Generate Buffer and download
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `BaoGia_${clientInfo.quoteId}.xlsx`;
        anchor.click();
        window.URL.revokeObjectURL(url);

        toast.success('Đã xuất file Excel theo mẫu chuyên nghiệp.');
    };

    const saveQuotation = async () => {
        if (clientInfo.name === 'Chọn khách hàng...') {
            toast.error('Vui lòng chọn khách hàng trước khi lưu!');
            return;
        }

        if (items.length === 0) {
            toast.error('Báo giá phải có ít nhất một sản phẩm!');
            return;
        }

        const totalValue = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice * (1 + item.tax / 100)), 0);

        const quoteData = {
            id: id || Date.now().toString(),
            quoteId: clientInfo.quoteId,
            clientName: clientInfo.name,
            date: clientInfo.date,
            total: totalValue,
            items: items,
            clientInfo: clientInfo
        };

        saveMutation.mutate(quoteData);
    };

    const [showClientSelector, setShowClientSelector] = useState(false);

    const selectClient = (client) => {
        setClientInfo({
            ...clientInfo,
            name: client.name,
            address: client.address,
            email: client.email,
            phone: client.phone
        });
        setShowClientSelector(false);
        toast.success(`Đã chọn khách hàng: ${client.name}`);
    };

    const addItem = (product = null) => {
        const productName = product ? product.name : '';
        const existingItemIndex = items.findIndex(item => item.name === productName && productName !== '');

        if (existingItemIndex !== -1) {
            const updatedItems = [...items];
            updatedItems[existingItemIndex] = {
                ...updatedItems[existingItemIndex],
                quantity: updatedItems[existingItemIndex].quantity + 1,
                unitPrice: product ? product.price : updatedItems[existingItemIndex].unitPrice,
                unit: product ? product.unit : updatedItems[existingItemIndex].unit,
            };
            setItems(updatedItems);
            toast.success(`Đã cập nhật số lượng cho: ${productName}`);
        } else {
            const newItem = {
                id: Date.now() + Math.random(),
                name: productName,
                unit: product ? product.unit : (availableUnits[0]?.name || ''),
                quantity: 1,
                unitPrice: product ? product.price : 0,
                tax: product && product.vat !== undefined ? product.vat : masterVat
            };
            setItems([...items, newItem]);
        }
    };

    const toggleProductSelection = (product) => {
        setSelectedProducts(prev =>
            prev.find(p => p.id === product.id)
                ? prev.filter(p => p.id !== product.id)
                : [...prev, product]
        );
    };

    const addSelectedProducts = () => {
        setItems(prevItems => {
            const updatedItems = [...prevItems];
            let addedCount = 0;
            let updatedCount = 0;

            selectedProducts.forEach(p => {
                const existingIndex = updatedItems.findIndex(item => item.name === p.name);
                if (existingIndex !== -1) {
                    updatedItems[existingIndex] = {
                        ...updatedItems[existingIndex],
                        quantity: updatedItems[existingIndex].quantity + 1,
                        unitPrice: p.price,
                        unit: p.unit,
                        tax: p.vat !== undefined ? p.vat : masterVat
                    };
                    updatedCount++;
                } else {
                    updatedItems.push({
                        id: Date.now() + Math.random() + addedCount,
                        name: p.name,
                        unit: p.unit,
                        quantity: 1,
                        unitPrice: p.price,
                        tax: p.vat !== undefined ? p.vat : masterVat
                    });
                    addedCount++;
                }
            });

            if (updatedCount > 0 && addedCount > 0) {
                toast.success(`Đã thêm ${addedCount} mới và cập nhật ${updatedCount} sản phẩm.`);
            } else if (updatedCount > 0) {
                toast.success(`Đã cập nhật số lượng cho ${updatedCount} sản phẩm.`);
            } else if (addedCount > 0) {
                toast.success(`Đã thêm ${addedCount} sản phẩm.`);
            }

            return updatedItems;
        });

        setShowProductSelector(false);
        setSelectedProducts([]);
        setProductSearch('');
    };

    const removeItem = (id) => {
        setItems(items.filter(item => item.id !== id));
        setSelectedItemIds(prev => prev.filter(selectedId => selectedId !== id));
    };

    const updateItem = (id, field, value) => {
        setItems(items.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    const handleMasterVatChange = (rate) => {
        setMasterVat(rate);
        setItems(items.map(item => ({ ...item, tax: rate })));
        toast.success(`Đã áp dụng mức thuế ${rate}% cho tất cả các dòng.`);
    };

    const toggleItemSelection = (itemId) => {
        setSelectedItemIds(prev =>
            prev.includes(itemId)
                ? prev.filter(id => id !== itemId)
                : [...prev, itemId]
        );
    };

    const toggleAllSelection = () => {
        if (selectedItemIds.length === items.length && items.length > 0) {
            setSelectedItemIds([]);
        } else {
            setSelectedItemIds(items.map(item => item.id));
        }
    };

    const handleBatchDelete = () => {
        if (window.confirm(`Bạn có chắc muốn xóa ${selectedItemIds.length} mục đã chọn?`)) {
            setItems(items.filter(item => !selectedItemIds.includes(item.id)));
            setSelectedItemIds([]);
            toast.success('Đã xóa các mục được chọn.');
        }
    };

    const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const totalTax = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice * (item.tax / 100)), 0);
    const total = subtotal + totalTax;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <div className="min-h-screen p-2 md:p-4 flex flex-col items-center">
            {/* Header / Action Bar - Compact and Repositioned */}
            <div className="w-full max-w-5xl mb-3 flex justify-between items-center transition-all bg-transparent px-2">
                <Button
                    appearance="subtle"
                    onClick={() => navigate('/quotations')}
                    className="!flex !items-center !gap-1.5 !text-slate-500 hover:!text-blue-600 !font-bold !text-sm group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Quay lại
                </Button>
                <Stack spacing={8}>
                    <Button
                        appearance="primary"
                        color="blue"
                        className="!flex !items-center !gap-1.5 !px-4 !py-2 !rounded-xl !shadow-lg !shadow-blue-500/10 !font-black !active:scale-95"
                        onClick={saveQuotation}
                    >
                        <Save className="w-4 h-4" /> LƯU BÁO GIÁ
                    </Button>
                    <PDFDownloadLink
                        document={<QuotationPDF data={{ items, clientInfo }} />}
                        fileName={`BaoGia_${clientInfo.quoteId}.pdf`}
                    >
                        {({ loading }) => (
                            <Button
                                appearance="subtle"
                                className="!flex !items-center !gap-1.5 !px-3 !py-2 !bg-red-50 dark:!bg-red-900/10 !text-red-700 dark:!text-red-400 !rounded-xl !font-bold !text-xs !border !border-red-100 dark:!border-red-900/20"
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                                PDF
                            </Button>
                        )}
                    </PDFDownloadLink>
                    <Button
                        appearance="subtle"
                        className="!flex !items-center !gap-1.5 !px-3 !py-2 !bg-emerald-50 dark:!bg-emerald-900/10 !text-emerald-700 dark:!text-emerald-400 !rounded-xl !font-bold !text-xs !border !border-emerald-100 dark:!border-emerald-900/20"
                        onClick={handleExportExcel}
                    >
                        <Download className="w-4 h-4" /> EXCEL
                    </Button>
                    <Button
                        appearance="subtle"
                        className="!flex !items-center !gap-1.5 !px-3 !py-2 !bg-slate-100 dark:!bg-slate-800 !text-slate-700 dark:!text-slate-300 !rounded-xl !font-bold !text-xs !border !border-slate-200 dark:!border-slate-700"
                        onClick={handlePrint}
                    >
                        <Printer className="w-4 h-4" /> IN
                    </Button>
                </Stack>
            </div>

            {/* Main Quotation Content - More Compact */}
            {isLoading ? (
                <div className="w-full max-w-5xl bg-white dark:bg-slate-900 shadow-xl rounded-2xl p-16 flex flex-col items-center justify-center border border-slate-100 dark:border-slate-800 transition-colors">
                    <Loader size="lg" content="Đang tải dữ liệu..." vertical />
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-5xl bg-white dark:bg-slate-900 shadow-xl rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 print:shadow-none print:border-none"
                >
                    {/* Header Section - Minimal and Compact */}
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between gap-4 bg-slate-50/30 dark:bg-slate-800/10">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-blue-600 font-black text-lg tracking-tighter">
                                <div className="w-7 h-7 bg-blue-600 text-white flex items-center justify-center rounded shadow-md">TB</div>
                                TOOL BÁO GIÁ
                            </div>
                            <div className="text-slate-400 dark:text-slate-500 text-[11px] leading-relaxed">
                                <p className="flex items-center gap-1.5 tracking-tight"><Building2 className="w-3 h-3" /> Khu Công nghệ cao, Thủ Đức, TP. HCM</p>
                                <p className="flex items-center gap-1.5 tracking-tight"><Mail className="w-3 h-3" /> contact@baogia.tool</p>
                            </div>
                        </div>

                        <div className="text-right flex flex-col justify-end">
                            <Heading level={2} className="!text-xl !font-black !text-slate-800 dark:!text-slate-100 !tracking-tighter">{clientInfo.quoteId}</Heading>
                            <p className="text-slate-400 dark:text-slate-500 text-[11px] font-bold">Ngày tạo: <span className="text-slate-700 dark:text-slate-300">{clientInfo.date}</span></p>
                        </div>
                    </div>

                    {/* Client Info Section - Cleaner */}
                    <div className="p-4 grid md:grid-cols-2 gap-6 bg-white dark:bg-slate-900 border-b border-slate-50 dark:border-slate-800">
                        <div className="space-y-2 relative">
                            <Heading level={6} className="!text-[11px] !font-black !text-slate-300 dark:!text-slate-600 !uppercase !tracking-[0.2em] !flex !items-center !gap-1.5">
                                <User className="w-3 h-3" /> Đối tác nhận báo giá
                            </Heading>
                            <SelectPicker
                                data={availableClients.map(c => ({
                                    label: c.name,
                                    value: c.name,
                                    client: c
                                }))}
                                block
                                size="lg"
                                placeholder="Chọn khách hàng từ danh sách..."
                                value={clientInfo.name === 'Chọn khách hàng...' ? null : clientInfo.name}
                                onChange={(val, item) => item && selectClient(item.client)}
                                className="!rounded-xl !bg-slate-50 dark:!bg-slate-800/10 !border-slate-100 dark:!border-slate-800"
                                renderExtraFooter={() => (
                                    <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                        <Button appearance="subtle" size="xs" onClick={() => navigate('/clients')} className="!font-bold !text-blue-600">
                                            + Quản lý khách hàng
                                        </Button>
                                    </div>
                                )}
                            />
                            {clientInfo.name !== 'Chọn khách hàng...' && (
                                <div className="mt-2 p-3 rounded-xl bg-blue-50/20 dark:bg-blue-900/5 border border-blue-100/50 dark:border-blue-900/20">
                                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                                        <p className="text-slate-600 dark:text-slate-400 text-xs flex items-center gap-1.5">
                                            <Phone className="w-3 h-3 text-blue-500/50" /> {clientInfo.phone || 'N/A'}
                                        </p>
                                        <p className="text-slate-600 dark:text-slate-400 text-xs flex items-center gap-1.5">
                                            <Mail className="w-3 h-3 text-blue-500/50" /> {clientInfo.email || 'N/A'}
                                        </p>
                                        <p className="text-slate-600 dark:text-slate-400 text-xs flex items-center gap-1.5 w-full">
                                            <MapPin className="w-3 h-3 text-blue-500/50" /> {clientInfo.address || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col justify-end items-end gap-3">
                            <div className="flex flex-col gap-1 w-full max-w-[200px]">
                                <label className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest flex items-center gap-1.5">
                                    <Percent className="w-3 h-3" /> Thuế VAT áp dụng chung
                                </label>
                                <SelectPicker
                                    data={availableVats.map(v => ({ label: `${v.name} (${v.rate}%)`, value: v.rate }))}
                                    value={masterVat}
                                    onChange={val => handleMasterVatChange(val)}
                                    cleanable={false}
                                    block
                                    className="!rounded-xl"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Table Section - RSuite Integration */}
                    <div className="px-4 pb-4">
                        <div className="rounded-lg border border-slate-100 dark:border-slate-800 overflow-hidden">
                            <Table
                                autoHeight
                                data={items}
                                rowHeight={45}
                                headerHeight={40}
                                className="dark:bg-slate-900 dark:text-slate-300"
                                rowClassName={(rowData) =>
                                    `group transition-colors ${selectedItemIds.includes(rowData?.id) ? "bg-blue-50/30 dark:bg-blue-900/5" : ""}`
                                }
                            >
                                {/* Selection Column */}
                                <Column width={40} align="center" fixed>
                                    <HeaderCell className="bg-slate-800 text-white">
                                        <input
                                            type="checkbox"
                                            className="w-3.5 h-3.5 rounded border-white/20 bg-transparent cursor-pointer"
                                            checked={items.length > 0 && selectedItemIds.length === items.length}
                                            onChange={toggleAllSelection}
                                        />
                                    </HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <input
                                                type="checkbox"
                                                className="w-3.5 h-3.5 rounded border-slate-200 dark:border-slate-700 cursor-pointer"
                                                checked={selectedItemIds.includes(rowData.id)}
                                                onChange={() => toggleItemSelection(rowData.id)}
                                            />
                                        )}
                                    </Cell>
                                </Column>

                                {/* STT Column */}
                                <Column width={50} align="center">
                                    <HeaderCell className="bg-slate-800 text-white font-bold text-[10px] uppercase">STT</HeaderCell>
                                    <Cell>
                                        {(rowData, rowIndex) => (
                                            <span className="text-slate-300 font-mono text-[10px]">
                                                {String(rowIndex + 1).padStart(2, '0')}
                                            </span>
                                        )}
                                    </Cell>
                                </Column>

                                {/* Description Column */}
                                <Column flexGrow={1} minWidth={200}>
                                    <HeaderCell className="bg-slate-800 text-white font-bold text-[11px] uppercase tracking-tight">Mô tả sản phẩm / dịch vụ</HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <Input
                                                value={rowData.name}
                                                onChange={val => updateItem(rowData.id, 'name', val)}
                                                placeholder="Tên sản phẩm / dịch vụ..."
                                                className="!bg-transparent !border-none focus:!ring-0 !text-slate-700 dark:!text-slate-200 !font-black placeholder:!text-slate-300 dark:placeholder:!text-slate-700 !outline-none !text-sm !p-0"
                                            />
                                        )}
                                    </Cell>
                                </Column>

                                {/* Unit Column */}
                                <Column width={70} align="center">
                                    <HeaderCell className="bg-slate-800 text-white font-bold text-[11px] uppercase tracking-tight">ĐVT</HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <span className="bg-slate-50/50 dark:bg-slate-800 px-2 py-1 rounded-md border border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase inline-block min-w-[40px]">
                                                {rowData.unit}
                                            </span>
                                        )}
                                    </Cell>
                                </Column>

                                {/* Quantity Column */}
                                <Column width={70} align="center">
                                    <HeaderCell className="bg-slate-800 text-white font-bold text-[11px] uppercase tracking-tight">SL</HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <Input
                                                type="number"
                                                value={rowData.quantity}
                                                onChange={val => updateItem(rowData.id, 'quantity', parseInt(val) || 0)}
                                                className="!bg-transparent !border-none focus:!border-blue-500 !p-0 !text-center !text-slate-600 dark:!text-slate-400 !transition-all !outline-none !text-sm !font-black"
                                            />
                                        )}
                                    </Cell>
                                </Column>

                                {/* Unit Price Column */}
                                <Column width={100} align="right">
                                    <HeaderCell className="bg-slate-800 text-white font-bold text-[11px] uppercase tracking-tight">Đơn giá</HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <Input
                                                type="number"
                                                value={rowData.unitPrice}
                                                onChange={val => updateItem(rowData.id, 'unitPrice', parseInt(val) || 0)}
                                                className="!bg-transparent !border-none focus:!border-blue-500 !p-0 !text-right !text-slate-600 dark:!text-slate-400 !transition-all !outline-none !text-sm !font-black"
                                            />
                                        )}
                                    </Cell>
                                </Column>

                                {/* VAT Column */}
                                <Column width={60} align="center">
                                    <HeaderCell className="bg-slate-800 text-white font-bold text-[11px] uppercase tracking-tight">VAT%</HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <Input
                                                type="number"
                                                value={rowData.tax}
                                                onChange={val => updateItem(rowData.id, 'tax', parseInt(val) || 0)}
                                                className="!bg-transparent !border-none focus:!border-blue-500 !p-0 !text-center !text-slate-500 dark:!text-slate-500 !transition-all !outline-none !text-[11px] !font-black"
                                            />
                                        )}
                                    </Cell>
                                </Column>

                                {/* Total Column */}
                                <Column width={120} align="right">
                                    <HeaderCell className="bg-slate-800 text-white font-bold text-[11px] uppercase tracking-tight text-right">Thành tiền</HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <span className="font-black text-slate-800 dark:text-slate-100 text-xs tracking-tight">
                                                {formatCurrency(rowData.quantity * rowData.unitPrice * (1 + rowData.tax / 100))}
                                            </span>
                                        )}
                                    </Cell>
                                </Column>

                                {/* Action Column */}
                                <Column width={50} align="center" fixed="right">
                                    <HeaderCell className="bg-slate-800 text-white"></HeaderCell>
                                    <Cell>
                                        {rowData => (
                                            <Button
                                                appearance="subtle"
                                                size="xs"
                                                onClick={() => removeItem(rowData.id)}
                                                className="!text-slate-200 dark:!text-slate-700 hover:!text-red-500 !transition-colors !p-0.5"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        )}
                                    </Cell>
                                </Column>
                            </Table>
                        </div>
                    </div>
                    {/* Add Product Button Section */}
                    <div className="p-3 bg-slate-50/20 dark:bg-slate-800/10 border-t border-slate-100 dark:border-slate-800">
                        <Stack spacing={10} justifyContent="center" className="relative min-h-[40px]">
                            <AnimatePresence>
                                {selectedItemIds.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        className="absolute left-4"
                                    >
                                        <Button
                                            appearance="subtle"
                                            color="red"
                                            onClick={handleBatchDelete}
                                            className="!flex !items-center !gap-1.5 !px-3 !py-1.5 !bg-red-50 dark:!bg-red-900/10 !text-red-600 dark:!text-red-400 !rounded-xl !font-bold !text-[10px] !border !border-red-100 dark:!border-red-900/20 !shadow-sm"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" /> XÓA {selectedItemIds.length} MỤC
                                        </Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <Button
                                appearance="subtle"
                                color="blue"
                                onClick={() => setShowProductSelector(true)}
                                className="!flex !items-center !gap-1.5 !px-4 !py-2 !bg-blue-50/50 dark:!bg-blue-900/5 !text-blue-600 dark:!text-blue-400 !rounded-xl !font-black !text-xs !border !border-dashed !border-blue-200 dark:!border-blue-800 hover:!bg-blue-600 hover:!text-white !transition-all"
                            >
                                <Plus className="w-4 h-4" /> CHỌN SẢN PHẨM TỪ DANH MỤC
                            </Button>

                            <Button
                                appearance="subtle"
                                onClick={() => addItem()}
                                className="!flex !items-center !gap-1.5 !px-4 !py-2 !bg-slate-50/50 dark:!bg-slate-800/20 !text-slate-600 dark:!text-slate-400 !rounded-xl !font-black !text-xs !border !border-slate-200 dark:!border-slate-800 hover:!bg-slate-800 hover:!text-white !transition-all"
                            >
                                <Plus className="w-4 h-4" /> THÊM DÒNG MỚI
                            </Button>
                        </Stack>
                    </div>
                    {/* Summary Section - Compact */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex justify-end">
                            <div className="w-full md:w-64 space-y-2">
                                <div className="flex justify-between text-slate-400 dark:text-slate-500 text-xs">
                                    <span>Tạm tính:</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-300 font-mono italic">{formatCurrency(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-400 dark:text-slate-500 text-xs">
                                    <span>Thuế (VAT):</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-300 font-mono italic">{formatCurrency(totalTax)}</span>
                                </div>
                                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                                    <span className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase">Tổng thanh toán:</span>
                                    <span className="text-xl font-black text-blue-600 dark:text-blue-400 font-mono tracking-tighter shadow-blue-500/20">
                                        {formatCurrency(total)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Modal Selector - RSuite Integrated */}
                    <Modal
                        open={showProductSelector}
                        onClose={() => setShowProductSelector(false)}
                        size="md"
                        className="dark:bg-slate-900"
                    >
                        <Modal.Header>
                            <Modal.Title className="!font-bold !text-slate-800 dark:!text-slate-100 flex items-center gap-2">
                                <Search className="w-5 h-5 text-blue-600" />
                                Tìm kiếm & Lựa chọn sản phẩm
                            </Modal.Title>
                        </Modal.Header>
                        <Modal.Body className="p-4">
                            <div className="space-y-4">
                                <InputGroup className="!rounded-xl !bg-slate-50 dark:!bg-slate-800/10 !border-slate-100 dark:!border-slate-800">
                                    <InputGroup.Addon>
                                        <Search className="w-4 h-4 text-slate-400" />
                                    </InputGroup.Addon>
                                    <Input
                                        autoFocus
                                        placeholder="Nhập tên sản phẩm hoặc mã..."
                                        value={productSearch}
                                        onChange={val => setProductSearch(val)}
                                    />
                                </InputGroup>

                                <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
                                    <Table
                                        height={350}
                                        data={availableProducts.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()))}
                                        onRowClick={p => toggleProductSelection(p)}
                                        rowClassName="cursor-pointer hover:bg-blue-50/50 dark:hover:bg-blue-900/5 transition-colors"
                                        className="dark:bg-slate-900"
                                    >
                                        <Column width={50} align="center">
                                            <HeaderCell className="!bg-slate-800 !text-white !pt-2"></HeaderCell>
                                            <Cell>
                                                {rowData => (
                                                    <div className="flex items-center justify-center">
                                                        <input
                                                            type="checkbox"
                                                            className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 pointer-events-none appearance-none checked:bg-blue-600 checked:border-blue-600 border bg-white dark:bg-slate-800 transition-all relative after:content-[''] after:absolute after:opacity-0 checked:after:opacity-100 after:left-[5px] after:top-[2px] after:w-[4px] after:h-[8px] after:border-white after:border-b-2 after:border-r-2 after:rotate-45"
                                                            checked={!!selectedProducts.find(sp => sp.id === rowData.id)}
                                                            readOnly
                                                        />
                                                    </div>
                                                )}
                                            </Cell>
                                        </Column>

                                        <Column flexGrow={1}>
                                            <HeaderCell className="!bg-slate-800 !text-white !font-bold !text-xs !uppercase !pt-2">Tên vật tư / Sản phẩm</HeaderCell>
                                            <Cell className="!text-xs !font-bold !text-slate-700 dark:!text-slate-300">
                                                {rowData => rowData.name}
                                            </Cell>
                                        </Column>

                                        <Column width={70} align="center">
                                            <HeaderCell className="!bg-slate-800 !text-white !font-bold !text-xs !uppercase !pt-2">ĐVT</HeaderCell>
                                            <Cell>
                                                {rowData => (
                                                    <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded border border-slate-100 dark:border-slate-800 uppercase inline-block">
                                                        {rowData.unit}
                                                    </span>
                                                )}
                                            </Cell>
                                        </Column>

                                        <Column width={120} align="right">
                                            <HeaderCell className="!bg-slate-800 !text-white !font-bold !text-xs !uppercase !pt-2">Đơn giá</HeaderCell>
                                            <Cell className="!text-xs !font-black !text-blue-600">
                                                {rowData => formatCurrency(rowData.price)}
                                            </Cell>
                                        </Column>
                                    </Table>
                                </div>
                            </div>
                        </Modal.Body>
                        <Modal.Footer className="!bg-slate-50 dark:!bg-slate-800/10 !p-4">
                            <Stack justifyContent="space-between" alignItems="center">
                                <span className="text-xs font-bold text-slate-400 italic">
                                    Đã chọn <span className="text-blue-600 font-black">{selectedProducts.length}</span> sản phẩm
                                </span>
                                <Stack spacing={10}>
                                    <Button onClick={() => setShowProductSelector(false)} appearance="subtle" className="!font-bold">
                                        HỦY BỎ
                                    </Button>
                                    <Button
                                        disabled={selectedProducts.length === 0}
                                        onClick={addSelectedProducts}
                                        appearance="primary"
                                        color="blue"
                                        className="!rounded-xl !px-6 !font-black !shadow-lg !shadow-blue-500/10"
                                    >
                                        THÊM VÀO BÁO GIÁ
                                    </Button>
                                </Stack>
                            </Stack>
                        </Modal.Footer>
                    </Modal>
                </motion.div >
            )}


        </div >
    );
};

export default Quotation;
