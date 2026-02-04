import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register a font that supports Vietnamese
// Using standard fonts for reliability, but register Unicode-compliant ones if needed
// Note: @react-pdf/renderer might need a local .ttf for perfect Vietnamese support
// For now, using standard sans-serif which may have issues; we'll refine if fonts break.

const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontSize: 10,
        fontFamily: 'Helvetica', // Standard font
        color: '#334155',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderBottom: '2pt solid #3b82f6',
        paddingBottom: 20,
        marginBottom: 20,
    },
    brand: {
        fontSize: 24,
        fontWeight: 'extrabold',
        color: '#2563eb',
        letterSpacing: -1,
    },
    brandSub: {
        fontSize: 8,
        color: '#94a3b8',
        marginTop: 4,
    },
    quoteInfo: {
        textAlign: 'right',
    },
    quoteId: {
        fontSize: 16,
        fontWeight: 'black',
        color: '#1e293b',
    },
    date: {
        fontSize: 9,
        color: '#64748b',
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 8,
    },
    clientBox: {
        padding: 12,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        marginBottom: 25,
    },
    clientName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 4,
    },
    clientDetail: {
        fontSize: 9,
        color: '#64748b',
        marginBottom: 2,
    },
    table: {
        display: 'table',
        width: 'auto',
        marginBottom: 20,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#1e293b',
        color: '#ffffff',
        padding: 8,
        fontWeight: 'bold',
    },
    tableRow: {
        flexDirection: 'row',
        borderBottom: '1pt solid #f1f5f9',
        padding: 8,
        alignItems: 'center',
    },
    colStt: { width: '5%', textAlign: 'center' },
    colDesc: { width: '45%' },
    colUnit: { width: '10%', textAlign: 'center' },
    colQty: { width: '8%', textAlign: 'center' },
    colPrice: { width: '15%', textAlign: 'right' },
    colTax: { width: '7%', textAlign: 'center' },
    colTotal: { width: '15%', textAlign: 'right' },
    summary: {
        flexDirection: 'column',
        alignItems: 'flex-end',
        paddingTop: 10,
        borderTop: '1pt solid #e2e8f0',
    },
    summaryItem: {
        flexDirection: 'row',
        width: 200,
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    totalLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#1e293b',
        textTransform: 'uppercase',
    },
    totalValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2563eb',
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        left: 40,
        right: 40,
        textAlign: 'center',
        paddingTop: 10,
        borderTop: '0.5pt solid #cbd5e1',
        fontSize: 8,
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: 2,
    }
});

const QuotationPDF = ({ data }) => {
    const { items, clientInfo } = data;
    const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const totalTax = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice * (item.tax / 100)), 0);
    const total = subtotal + totalTax;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' VND';
    };

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.brand}>TB</Text>
                        <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#2563eb', marginTop: -5 }}>TOOL BAO GIA</Text>
                        <View style={styles.brandSub}>
                            <Text>Khu Cong nghe cao, Thu Duc, TP. HCM</Text>
                            <Text>Email: contact@baogia.tool</Text>
                        </View>
                    </View>
                    <View style={styles.quoteInfo}>
                        <Text style={styles.quoteId}>{clientInfo.quoteId}</Text>
                        <Text style={styles.date}>Ngay: {clientInfo.date}</Text>
                    </View>
                </View>

                {/* Client Section */}
                <Text style={styles.sectionTitle}>Khach hang</Text>
                <View style={styles.clientBox}>
                    <Text style={styles.clientName}>{clientInfo.name}</Text>
                    {clientInfo.phone && <Text style={styles.clientDetail}>Phone: {clientInfo.phone}</Text>}
                    {clientInfo.email && <Text style={styles.clientDetail}>Email: {clientInfo.email}</Text>}
                    {clientInfo.address && <Text style={styles.clientDetail}>Dia chi: {clientInfo.address}</Text>}
                </View>

                {/* Items Table */}
                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={styles.colStt}>STT</Text>
                        <Text style={styles.colDesc}>Mo ta san pham / dich vu</Text>
                        <Text style={styles.colUnit}>DVT</Text>
                        <Text style={styles.colQty}>SL</Text>
                        <Text style={styles.colPrice}>Don gia</Text>
                        <Text style={styles.colTax}>VAT%</Text>
                        <Text style={styles.colTotal}>Thanh tien</Text>
                    </View>

                    {items.map((item, index) => (
                        <View key={index} style={styles.tableRow}>
                            <Text style={styles.colStt}>{String(index + 1).padStart(2, '0')}</Text>
                            <Text style={styles.colDesc}>{item.name}</Text>
                            <Text style={styles.colUnit}>{item.unit}</Text>
                            <Text style={styles.colQty}>{item.quantity}</Text>
                            <Text style={styles.colPrice}>{formatCurrency(item.unitPrice)}</Text>
                            <Text style={styles.colTax}>{item.tax}%</Text>
                            <Text style={styles.colTotal}>{formatCurrency(item.quantity * item.unitPrice * (1 + item.tax / 100))}</Text>
                        </View>
                    ))}
                </View>

                {/* Summary Section */}
                <View style={styles.summary}>
                    <View style={styles.summaryItem}>
                        <Text style={{ color: '#64748b' }}>Tam tinh:</Text>
                        <Text style={{ fontWeight: 'bold' }}>{formatCurrency(subtotal)}</Text>
                    </View>
                    <View style={styles.summaryItem}>
                        <Text style={{ color: '#64748b' }}>Thue (VAT):</Text>
                        <Text style={{ fontWeight: 'bold' }}>{formatCurrency(totalTax)}</Text>
                    </View>
                    <View style={[styles.summaryItem, { marginTop: 10, paddingTop: 10, borderTop: '0.5pt solid #e2e8f0', width: 220 }]}>
                        <Text style={styles.totalLabel}>Tong thanh toan:</Text>
                        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
                    </View>
                </View>

                {/* Footer */}
                <Text style={styles.footer}>© {new Date().getFullYear()} Tool bao gia - Tran trong cam on!</Text>
            </Page>
        </Document>
    );
};

export default QuotationPDF;
