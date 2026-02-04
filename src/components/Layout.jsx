import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Container, Content, Sidebar as RSuiteSidebar } from 'rsuite';

const Layout = () => {
    return (
        <Container className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
            <RSuiteSidebar>
                <Sidebar />
            </RSuiteSidebar>
            <Content className="p-8 overflow-y-auto">
                <div className="max-w-6xl mx-auto">
                    <Outlet />
                </div>
            </Content>
        </Container>
    );
};

export default Layout;
