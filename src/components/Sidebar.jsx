import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Users,
    FileText,
    Settings,
    ChevronRight,
    Sun,
    Moon
} from 'lucide-react';
import { Sidenav, Nav, Modal, Button, Divider } from 'rsuite';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = () => {
    const { theme, toggleTheme } = useTheme();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const location = useLocation();

    return (
        <>
            <div className="w-64 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col sticky top-0 transition-colors">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 mb-2">
                    <div className="flex items-center gap-2.5 text-blue-600 font-black text-lg tracking-tight">
                        <div className="w-7 h-7 bg-blue-600 text-white flex items-center justify-center rounded-lg shadow-md">
                            TB
                        </div>
                        TOOL BÁO GIÁ
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <Sidenav
                        expanded={true}
                        appearance="subtle"
                        className="bg-transparent"
                    >
                        <Sidenav.Body>
                            <Nav activeKey={location.pathname}>
                                <Nav.Item
                                    as={NavLink}
                                    to="/"
                                    eventKey="/"
                                    icon={<LayoutDashboard className="w-4 h-4 mr-2" />}
                                    className="!rounded-xl mx-2 mb-1"
                                >
                                    Bảng điều khiển
                                </Nav.Item>

                                <Nav.Menu
                                    eventKey="products"
                                    title="Sản phẩm"
                                    icon={<Package className="w-4 h-4 mr-2" />}
                                    className="mx-2 mb-1"
                                >
                                    <Nav.Item as={NavLink} to="/products" eventKey="/products">Danh sách sản phẩm</Nav.Item>
                                    <Nav.Item as={NavLink} to="/products/units" eventKey="/products/units">Đơn vị tính</Nav.Item>
                                    <Nav.Item as={NavLink} to="/products/vats" eventKey="/products/vats">Thuế VAT</Nav.Item>
                                </Nav.Menu>

                                <Nav.Item
                                    as={NavLink}
                                    to="/clients"
                                    eventKey="/clients"
                                    icon={<Users className="w-4 h-4 mr-2" />}
                                    className="!rounded-xl mx-2 mb-1"
                                >
                                    Khách hàng
                                </Nav.Item>

                                <Nav.Item
                                    as={NavLink}
                                    to="/quotations"
                                    eventKey="/quotations"
                                    icon={<FileText className="w-4 h-4 mr-2" />}
                                    className="!rounded-xl mx-2 mb-1"
                                >
                                    Báo giá
                                </Nav.Item>
                            </Nav>
                        </Sidenav.Body>
                    </Sidenav>
                </div>

                <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                    <Button
                        appearance="subtle"
                        block
                        className="!flex !items-center !justify-start !gap-3 !rounded-xl !text-slate-600 dark:!text-slate-400 !font-bold"
                        onClick={() => setIsSettingsOpen(true)}
                    >
                        <Settings className="w-5 h-5" />
                        Cài đặt
                    </Button>
                </div>
            </div>

            {/* Settings Modal - RSuite Integration */}
            <Modal
                open={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                size="xs"
                className="dark:bg-slate-900"
            >
                <Modal.Header>
                    <Modal.Title className="!font-bold !text-slate-800 dark:!text-slate-100 flex items-center gap-2">
                        <Settings className="w-5 h-5 text-blue-600" />
                        Cài đặt hệ thống
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <div className="space-y-6">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em] mb-4 block">
                                Giao diện hệ thống
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => theme === 'dark' && toggleTheme()}
                                    className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${theme === 'light'
                                        ? "border-blue-600 bg-blue-50/30 dark:bg-blue-900/10"
                                        : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
                                        }`}
                                >
                                    <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
                                        <Sun className="w-6 h-6" />
                                    </div>
                                    <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight">Cơ bản</span>
                                </button>

                                <button
                                    onClick={() => theme === 'light' && toggleTheme()}
                                    className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${theme === 'dark'
                                        ? "border-blue-600 bg-blue-50/30 dark:bg-blue-900/10"
                                        : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
                                        }`}
                                >
                                    <div className="w-10 h-10 rounded-full bg-slate-900 text-blue-400 flex items-center justify-center border border-slate-800">
                                        <Moon className="w-6 h-6" />
                                    </div>
                                    <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight">Huyền bí</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer className="p-4 bg-slate-50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800 rounded-b-2xl">
                    <Button
                        onClick={() => setIsSettingsOpen(false)}
                        appearance="primary"
                        className="!rounded-xl !px-8 !font-black !shadow-lg !shadow-blue-500/20"
                    >
                        HOÀN TẤT
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default Sidebar;
