<template>
    <div class="bill-container">
        <button class="print-btn d-none" @click="handlePrint">
            <i class="mdi mdi-printer" aria-label="Print"></i>
        </button>
        <button class="print-btn email-doc d-none" title="send On Email">
            <i class="mdi mdi-email-outline" aria-label="Email"></i>
        </button>

        <div class="page">
            <!-- Main content -->
            <div class="page-content invoice-page">
                <!-- Header Section -->
                <header class="invoice-header">
                    <div class="business-name">
                        {{ bName }}
                    </div>
                    <div v-if="bKraPin" class="tagline">KRA PIN: {{ bKraPin }} | {{ bAddress }}</div>
                    <div v-else class="tagline">{{ bAddress }}</div>
                </header>

                <main class="invoice-body">
                    <!-- Left Column -->
                    <aside class="left-column">
                        <div class="logo-block">
                            <div class="logo w-100 d-flex justify-content-center align-items-center">
                                <img v-if="bLogo" :src="bLogo" alt="Logo" class="img w-100 h-auto" style="max-height: 60px; object-fit: contain;">
                                <div v-else class="fw-bold text-dark font-size-14 text-uppercase text-center">{{ bName }}</div>
                            </div>
                        </div>

                        <div class="invoice-to">
                            <span class="invoice-to-label">Invoice To</span>
                            <span class="client-name">{{ bClientName }}</span>
                            <p class="address">
                                {{ bClientAddress }}
                            </p>
                        </div>

                        <div class="dates">
                            <span>Date : {{ bDate }}</span>
                            <span>Due : {{ bDueDate }}</span>
                        </div>

                        <div v-if="bShowBank" class="payment-method">
                            <h4 class="payment-method-title">Payment Remittance</h4>
                            <div v-if="bMpesaPaybill" class="mb-2">
                                <p style="font-weight: bold; margin-bottom: 2px;">M-PESA PAYBILL</p>
                                <p style="margin-bottom: 2px;">Paybill: <strong>{{ bMpesaPaybill }}</strong></p>
                                <p v-if="bMpesaAccount">Acc: <strong>{{ bMpesaAccount }}</strong></p>
                            </div>
                            <div v-if="bBankName || bBankAccount" class="mb-2">
                                <p style="font-weight: bold; margin-bottom: 2px;">BANK ACCOUNT</p>
                                <p style="margin-bottom: 2px;">{{ bBankName || 'Bank' }}</p>
                                <p v-if="bBankAccount">A/C: <strong>{{ bBankAccount }}</strong></p>
                            </div>
                            <p style="margin-top: 8px">Email: {{ bEmail }}</p>
                            <p>Phone: {{ bPhone }}</p>
                        </div>

                        <div class="terms-section">
                            <h4 class="terms-title">Term & Condition</h4>
                            <p class="terms-text">
                                {{ bTerms }}
                            </p>
                        </div>
                    </aside>

                    <!-- Right Column -->
                    <section class="right-column">
                        <div class="invoice-title-section">
                            <h1 class="invoice-title">INVOICE</h1>
                            <div class="account-info">
                                <p>Invoice No.</p>
                                <p>{{ bInvoiceNo }}</p>
                            </div>
                        </div>

                        <div class="gold-divider"></div>

                        <div class="project-description">
                            <h3 class="project-title">Payment Terms & Billing</h3>
                            <p class="project-text">
                                Terms: {{ bPaymentTerms }}. {{ bTerms }}
                            </p>
                        </div>

                        <div class="items-table">
                            <div class="table-header">
                                <div class="col-description">Description</div>
                                <div class="col-unit-price">Unit Price</div>
                                <div class="col-qty">Qty</div>
                                <div class="col-cost">Cost</div>
                            </div>

                            <div v-for="(item, idx) in bItems" :key="idx" class="table-row">
                                <div class="col-description">
                                    <div class="item-info">
                                        <span class="item-name">{{ item.name }}</span>
                                        <span v-if="item.description" class="item-desc">{{ item.description }}</span>
                                    </div>
                                </div>
                                <div class="col-unit-price">KES {{ formatMoney(item.price) }}</div>
                                <div class="col-qty">{{ item.qty }}</div>
                                <div class="col-cost">KES {{ formatMoney(item.qty * item.price) }}</div>
                            </div>
                        </div>

                        <div class="summary-section">
                            <div class="summary-row">
                                <span>Subtotal price</span>
                                <span>KES {{ formatMoney(subtotal) }}</span>
                            </div>
                            <div class="summary-row">
                                <span>VAT (16%)</span>
                                <span>KES {{ formatMoney(taxAmount) }}</span>
                            </div>
                            <div class="summary-row total">
                                <span>Total price</span>
                                <span>KES {{ formatMoney(grandTotal) }}</span>
                            </div>
                        </div>

                        <div class="signature-section">
                            <div style="display: flex; flex-direction: column; align-items: center;">
                                <span class="signature">Jasmine Adelia</span>
                                <span class="signer-name">Jasmine Adelia</span>
                                <span class="signer-title">Manager</span>
                            </div>
                        </div>
                    </section>
                </main>
                <!-- Sidebar vertical text -->
                <div class="sidebar-text">WWW.YOURBUSINESS.COM</div>
                <div class="the-vert-line"></div>

                <!-- Footer cream section -->
                <footer class="footer-section"></footer>








            </div>


        </div>
    </div>
</template>

<style scoped>
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Montserrat', sans-serif;
    background: #f5f5f5;
    padding: 20px;
}

.invoice-page {
    width: 210mm;
    min-height: 297mm;
    background: #ffffff;
    color: #2d2d2d;
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    position: relative;
}

.invoice-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 40px;
    background: #fdf8ed;
}

.business-name {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 3px;
    text-transform: uppercase;
}

.business-name span {
    color: #d4a84b;
    font-weight: 700;
}

.tagline {
    font-size: 10px;
    font-weight: 400;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #888;
}

.invoice-body {
    display: flex;
    flex: 1;
    padding: 30px 0;
}

.left-column {
    width: 200px;
    padding: 0 40px;
    display: flex;
    flex-direction: column;
    gap: 25px;
    padding-left: 50px;
    padding-right: 10px;
}

.logo-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.logo {
    width: 70px;
    display: flex;
    align-items: center;
}

.logo svg {
    width: 100%;
    height: 100%;
}

.invoice-to {
    display: flex;
    flex-direction: column;
}

.invoice-to-label {
    font-size: 11px;
    font-weight: 400;
    color: #666;
}

.client-name {
    font-size: 14px;
    font-weight: 700;
    color: #d4a84b;
    letter-spacing: 1px;
}

.address {
    font-size: 10px;
    line-height: 1.7;
    color: #555;
    margin-top: 10px;
}

.dates {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 11px;
}

.dates span {
    color: #555;
}

.payment-method {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.payment-method-title {
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 5px;
}

.payment-method p {
    font-size: 10px;
    color: #555;
    line-height: 1.5;
}

.payment-icons {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-top: 10px;
}

.payment-icons span {
    font-size: 11px;
    font-weight: 600;
    color: #003087;
}

.payment-icons .visa {
    color: #1a1f71;
    font-style: italic;
    font-weight: 700;
}

.terms-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.terms-title {
    font-size: 13px;
    font-weight: 700;
}

.terms-text {
    font-size: 9px;
    line-height: 1.7;
    color: #555;
}

.right-column {
    flex: 1;
    padding: 0 40px 0 20px;
    /* display: flex; */
    flex-direction: column;
}

.invoice-title-section {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20px;
}

.invoice-title {
    font-size: 32px;
    font-weight: bold;
    letter-spacing: 10px;
    color: #d4a84b;
}

.account-info {
    text-align: right;
    font-size: 11px;
}

.account-info p:first-child {
    color: #888;
}

.account-info p:last-child {
    font-weight: 700;
    font-size: 14px;
}

.gold-divider {
    width: 100%;
    height: 3px;
    background: #d4a84b;
    margin-bottom: 25px;
}

.project-description {
    margin-bottom: 25px;
}

.project-title {
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 10px;
}

.project-text {
    font-size: 10px;
    line-height: 1.8;
    color: #555;
}

.items-table {
    display: flex;
    flex-direction: column;
    margin-bottom: 0px;
}

.table-header {
    display: flex;
    padding: 10px 0;
    border-bottom: 2px solid grey;
    border-top: 2px solid grey;
    font-size: 14px;
    font-weight: 600;
}

.col-description {
    flex: 2;
}

.col-unit-price {
    flex: 1;
    text-align: center;
}

.col-qty {
    flex: 0.5;
    text-align: center;
}

.col-cost {
    flex: 1;
    text-align: right;
}

.table-row {
    display: flex;
    padding: 15px 0;
    border-bottom: 1px solid #e0e0e0;
    align-items: flex-start;
}

.item-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.item-name {
    font-size: 11px;
    font-weight: 600;
}

.item-desc {
    font-size: 9px;
    color: #888;
}

.table-row .col-unit-price,
.table-row .col-qty,
.table-row .col-cost {
    font-size: 11px;
    padding-top: 3px;
}

.summary-section {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    margin-top: 0px;
    margin-bottom: 30px;
    border-bottom: 2px solid black;
    border-top: 2px solid black;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    width: 200px;
    padding: 8px 0;
    font-size: 12px;
    gap: 20px;
}

.summary-row.total {
    font-weight: 700;
}

.signature-section {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    margin-top: auto;
}

.signature {
    font-family: 'Playfair Display', serif;
    font-style: italic;
    font-size: 36px;
    color: #2d2d2d;
    margin-bottom: 5px;
}

.signer-name {
    font-size: 12px;
    font-weight: 700;
}

.signer-title {
    font-size: 10px;
    color: #888;
}

.sidebar-text {
    position: absolute;
    left: 10px;
    bottom: 120mm;
    writing-mode: vertical-rl;
    text-orientation: mixed;
    transform: rotate(180deg);
    font-size: 8px;
    letter-spacing: 2px;
    color: #888;
}

.footer-section {
    background: #fdf8ed;
    height: 80px;
    width: 100%;
}
.the-vert-line{
    position: absolute;
    left: 30px;
    bottom: 0px;
    top: 0px;
    width: 1.5px;
    height: 100%;
    background: black;
}

@media print {
    body {
        background: white;
        padding: 0;
    }

    .invoice-page {
        width: 210mm;
        height: 297mm;
        margin: 0;
        padding: 0;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
}
</style>

<script setup>
import { invoicePropsDeclaration, useInvoiceData } from '@/components/Invoices/useInvoiceData';

const props = defineProps(invoicePropsDeclaration);

const {
    bName,
    bLogo,
    bAddress,
    bPhone,
    bEmail,
    bKraPin,
    bPrimaryColor,
    bInvoiceNo,
    bDate,
    bDueDate,
    bClientName,
    bClientAddress,
    bTerms,
    bPaymentTerms,
    bBankName,
    bBankAccount,
    bMpesaPaybill,
    bMpesaAccount,
    bShowBank,
    bItems,
    subtotal,
    taxAmount,
    grandTotal,
    formatMoney
} = useInvoiceData(props);

const handlePrint = () => {
    window.print();
};
</script>