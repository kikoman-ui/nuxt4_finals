<template>
  <div>
    <h1>Monthly Inventory Reports</h1>

    <!-- REPORT FILTERS -->
    <v-card class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="3">
            <v-select
              v-model="reportMonth"
              label="Month"
              :items="months"
              item-title="name"
              item-value="value"
              density="compact"
            ></v-select>
          </v-col>
          
          <v-col cols="12" md="3">
            <v-select
              v-model="reportYear"
              label="Year"
              :items="years"
              density="compact"
            ></v-select>
          </v-col>
          
          <v-col cols="12" md="3">
            <v-select
              v-model="selectedSupplier"
              label="Supplier"
              :items="suppliers"
              item-title="name"
              item-value="id"
              clearable
              density="compact"
            ></v-select>
          </v-col>
          
          <v-col cols="12" md="3" class="d-flex align-center">
            <v-btn color="primary" @click="generateReport" prepend-icon="mdi-file-chart">
              Generate Report
            </v-btn>
            <v-btn color="green" class="ml-2" @click="printReport" prepend-icon="mdi-printer">
              Print
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- DETAILED REPORT -->
    <div v-if="reportData.length > 0" id="report-content">
      <!-- Header -->
      <div class="text-center mb-6">
        <h2 class="text-h4 font-weight-bold">RICARDO P. RODRIGUEZ MEMORIAL HOSPITAL</h2>
        <div class="text-subtitle-1">Bulaon Resettlement Site, CSFP</div>
        <h3 class="text-h5 font-weight-bold mt-4">MONTHLY REPORT OF SUPPLIES INVENTORY</h3>
        <div class="text-h6">For the month of {{ selectedMonthName }} {{ reportYear }}</div>
      </div>

      <!-- Supplier Reports -->
      <div v-for="(supplierData, supplierName) in groupedReport" :key="supplierName" class="mb-8">
        <div class="text-subtitle-1 font-weight-bold mb-2">
          CONSOLIDATED MED. SUPPLY : {{ supplierName }}
        </div>
        
        <v-table density="compact" class="elevation-1">
          <thead>
            <tr>
              <th rowspan="2" class="text-center">Stock Unit</th>
              <th rowspan="2" class="text-center">ITEMS</th>
              <th colspan="3" class="text-center">BALANCE BEGINNING</th>
              <th colspan="3" class="text-center">DEBIT (PROCUREMENT)</th>
              <th colspan="3" class="text-center">CREDIT (ISSUANCE)</th>
              <th colspan="3" class="text-center">BALANCE END</th>
            </tr>
            <tr>
              <!-- Balance Beginning -->
              <th class="text-center">Qty.</th>
              <th class="text-center">U. Cost</th>
              <th class="text-center">Total</th>
              
              <!-- Debit -->
              <th class="text-center">Qty.</th>
              <th class="text-center">T. Cost</th>
              <th class="text-center">Total</th>
              
              <!-- Credit -->
              <th class="text-center">Qty.</th>
              <th class="text-center">U. Cost</th>
              <th class="text-center">Total</th>
              
              <!-- Balance End -->
              <th class="text-center">Qty.</th>
              <th class="text-center">T. Cost</th>
              <th class="text-center">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in supplierData.items" :key="item.id">
              <td class="text-center">{{ item.unit }}</td>
              <td>{{ item.name }}</td>
              
              <!-- Balance Beginning -->
              <td class="text-center">{{ item.beginning_qty || 0 }}</td>
              <td class="text-right">{{ formatCurrency(item.beginning_cost || 0) }}</td>
              <td class="text-right">{{ formatCurrency((item.beginning_qty || 0) * (item.beginning_cost || 0)) }}</td>
              
              <!-- Debit (Procurement) -->
              <td class="text-center">{{ item.debit_qty || 0 }}</td>
              <td class="text-right">{{ formatCurrency(item.debit_cost || 0) }}</td>
              <td class="text-right">{{ formatCurrency((item.debit_qty || 0) * (item.debit_cost || 0)) }}</td>
              
              <!-- Credit (Issuance) -->
              <td class="text-center">{{ item.credit_qty || 0 }}</td>
              <td class="text-right">{{ formatCurrency(item.credit_cost || 0) }}</td>
              <td class="text-right">{{ formatCurrency((item.credit_qty || 0) * (item.credit_cost || 0)) }}</td>
              
              <!-- Balance End -->
              <td class="text-center">{{ item.ending_qty || 0 }}</td>
              <td class="text-right">{{ formatCurrency(item.ending_cost || 0) }}</td>
              <td class="text-right">{{ formatCurrency((item.ending_qty || 0) * (item.ending_cost || 0)) }}</td>
            </tr>
            
            <!-- Total Row -->
            <tr class="font-weight-bold">
              <td colspan="2" class="text-right">TOTAL AMOUNT</td>
              <td colspan="3" class="text-right">{{ formatCurrency(supplierData.totals.beginning_total) }}</td>
              <td colspan="3" class="text-right">{{ formatCurrency(supplierData.totals.debit_total) }}</td>
              <td colspan="3" class="text-right">{{ formatCurrency(supplierData.totals.credit_total) }}</td>
              <td colspan="3" class="text-right">{{ formatCurrency(supplierData.totals.ending_total) }}</td>
            </tr>
          </tbody>
        </v-table>
      </div>

      <!-- SUMMARY REPORT -->
      <div class="mt-8">
        <div class="text-subtitle-1 font-weight-bold mb-2">SUMMARY</div>
        
        <v-table density="compact" class="elevation-1">
          <thead>
            <tr>
              <th rowspan="2" class="text-center">Stock Unit</th>
              <th rowspan="2" class="text-center">SUPPLIER</th>
              <th colspan="3" class="text-center">BALANCE BEGINNING</th>
              <th colspan="3" class="text-center">DEBIT (PROCUREMENT)</th>
              <th colspan="3" class="text-center">CREDIT (ISSUANCE)</th>
              <th colspan="3" class="text-center">BALANCE END</th>
            </tr>
            <tr>
              <th class="text-center">Qty.</th>
              <th class="text-center">U. Cost</th>
              <th class="text-center">Total</th>
              <th class="text-center">Qty.</th>
              <th class="text-center">T. Cost</th>
              <th class="text-center">Total</th>
              <th class="text-center">Qty.</th>
              <th class="text-center">U. Cost</th>
              <th class="text-center">Total</th>
              <th class="text-center">Qty.</th>
              <th class="text-center">T. Cost</th>
              <th class="text-center">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(summary, supplierName) in summaryReport" :key="supplierName">
              <td class="text-center"></td>
              <td>{{ supplierName }}</td>
              
              <!-- Balance Beginning -->
              <td class="text-center">{{ summary.beginning_qty }}</td>
              <td class="text-right"></td>
              <td class="text-right">{{ formatCurrency(summary.beginning_total) }}</td>
              
              <!-- Debit -->
              <td class="text-center">{{ summary.debit_qty }}</td>
              <td class="text-right"></td>
              <td class="text-right">{{ formatCurrency(summary.debit_total) }}</td>
              
              <!-- Credit -->
              <td class="text-center">{{ summary.credit_qty }}</td>
              <td class="text-right"></td>
              <td class="text-right">{{ formatCurrency(summary.credit_total) }}</td>
              
              <!-- Balance End -->
              <td class="text-center">{{ summary.ending_qty }}</td>
              <td class="text-right"></td>
              <td class="text-right">{{ formatCurrency(summary.ending_total) }}</td>
            </tr>
            
            <!-- Grand Total -->
            <tr class="font-weight-bold">
              <td colspan="2" class="text-right">GRAND TOTAL</td>
              <td class="text-center">{{ grandTotal.beginning_qty }}</td>
              <td></td>
              <td class="text-right">{{ formatCurrency(grandTotal.beginning_total) }}</td>
              <td class="text-center">{{ grandTotal.debit_qty }}</td>
              <td></td>
              <td class="text-right">{{ formatCurrency(grandTotal.debit_total) }}</td>
              <td class="text-center">{{ grandTotal.credit_qty }}</td>
              <td></td>
              <td class="text-right">{{ formatCurrency(grandTotal.credit_total) }}</td>
              <td class="text-center">{{ grandTotal.ending_qty }}</td>
              <td></td>
              <td class="text-right">{{ formatCurrency(grandTotal.ending_total) }}</td>
            </tr>
          </tbody>
        </v-table>
      </div>

      <!-- SIGNATURES -->
      <v-row class="mt-8">
        <v-col cols="6">
          <div class="border-top pt-4">
            <div class="text-subtitle-2 font-weight-bold">Prepared by:</div>
            <div class="text-h6">PHILIP NERI D. MALIG JR.</div>
            <div class="text-body-2">Administrative Assistant II</div>
          </div>
        </v-col>
        
        <v-col cols="6">
          <div class="border-top pt-4">
            <div class="text-subtitle-2 font-weight-bold">Noted by:</div>
            <div class="text-h6">JINGLE M. MARAY, MD, MHM, MBA, FPCHA</div>
            <div class="text-body-2">Chief of Hospital II</div>
          </div>
        </v-col>
      </v-row>
    </div>

    <!-- NO DATA MESSAGE -->
    <v-alert v-else type="info" class="mt-6">
      Select month and year, then click "Generate Report" to view inventory report.
    </v-alert>
  </div>
</template>

<script setup>
const reportMonth = ref(new Date().getMonth() + 1)
const reportYear = ref(new Date().getFullYear())
const selectedSupplier = ref(null)
const reportData = ref([])
const suppliers = ref([])

const months = [
  { name: 'January', value: 1 },
  { name: 'February', value: 2 },
  { name: 'March', value: 3 },
  { name: 'April', value: 4 },
  { name: 'May', value: 5 },
  { name: 'June', value: 6 },
  { name: 'July', value: 7 },
  { name: 'August', value: 8 },
  { name: 'September', value: 9 },
  { name: 'October', value: 10 },
  { name: 'November', value: 11 },
  { name: 'December', value: 12 }
]

const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i)

// Get selected month name
const selectedMonthName = computed(() => {
  const month = months.find(m => m.value === reportMonth.value)
  return month ? month.name : ''
})

// Grouped report by supplier
const groupedReport = computed(() => {
  const grouped = {}
  
  reportData.value.forEach(item => {
    const supplierName = item.supplier?.name || 'No Supplier'
    
    if (!grouped[supplierName]) {
      grouped[supplierName] = {
        items: [],
        totals: {
          beginning_total: 0,
          debit_total: 0,
          credit_total: 0,
          ending_total: 0
        }
      }
    }
    
    grouped[supplierName].items.push(item)
    
    // Calculate totals
    grouped[supplierName].totals.beginning_total += (item.beginning_qty || 0) * (item.beginning_cost || 0)
    grouped[supplierName].totals.debit_total += (item.debit_qty || 0) * (item.debit_cost || 0)
    grouped[supplierName].totals.credit_total += (item.credit_qty || 0) * (item.credit_cost || 0)
    grouped[supplierName].totals.ending_total += (item.ending_qty || 0) * (item.ending_cost || 0)
  })
  
  return grouped
})

// Summary report
const summaryReport = computed(() => {
  const summary = {}
  
  Object.keys(groupedReport.value).forEach(supplierName => {
    const supplierData = groupedReport.value[supplierName]
    
    summary[supplierName] = {
      beginning_qty: supplierData.items.reduce((sum, item) => sum + (item.beginning_qty || 0), 0),
      beginning_total: supplierData.totals.beginning_total,
      debit_qty: supplierData.items.reduce((sum, item) => sum + (item.debit_qty || 0), 0),
      debit_total: supplierData.totals.debit_total,
      credit_qty: supplierData.items.reduce((sum, item) => sum + (item.credit_qty || 0), 0),
      credit_total: supplierData.totals.credit_total,
      ending_qty: supplierData.items.reduce((sum, item) => sum + (item.ending_qty || 0), 0),
      ending_total: supplierData.totals.ending_total
    }
  })
  
  return summary
})

// Grand total
const grandTotal = computed(() => {
  let total = {
    beginning_qty: 0,
    beginning_total: 0,
    debit_qty: 0,
    debit_total: 0,
    credit_qty: 0,
    credit_total: 0,
    ending_qty: 0,
    ending_total: 0
  }
  
  Object.values(summaryReport.value).forEach(supplier => {
    total.beginning_qty += supplier.beginning_qty
    total.beginning_total += supplier.beginning_total
    total.debit_qty += supplier.debit_qty
    total.debit_total += supplier.debit_total
    total.credit_qty += supplier.credit_qty
    total.credit_total += supplier.credit_total
    total.ending_qty += supplier.ending_qty
    total.ending_total += supplier.ending_total
  })
  
  return total
})

// Fetch suppliers
const fetchSuppliers = async () => {
  try {
    const res = await $fetch('http://localhost:1337/api/suppliers')
    suppliers.value = res.data
  } catch (error) {
    console.error('Error fetching suppliers:', error)
  }
}

// Generate report
const generateReport = async () => {
  try {
    // Fetch items with supplier
    const itemsRes = await $fetch('http://localhost:1337/api/items', {
      params: {
        populate: ['supplier']
      }
    })
    
    // Fetch transactions for the selected month/year
    const startDate = new Date(reportYear.value, reportMonth.value - 1, 1)
    const endDate = new Date(reportYear.value, reportMonth.value, 0, 23, 59, 59)
    
    const transactionsRes = await $fetch('http://localhost:1337/api/transactions', {
      params: {
        populate: ['item', 'supplier'],
        filters: {
          createdAt: {
            $gte: startDate.toISOString(),
            $lte: endDate.toISOString()
          }
        }
      }
    })
    
    // Process report data
    reportData.value = itemsRes.data.map(item => {
      // Filter transactions for this item
      const itemTransactions = transactionsRes.data.filter(t => t.item?.id === item.id)
      
      // Calculate beginning quantity (previous month's ending)
      const beginning_qty = item.quantity - 
        itemTransactions.filter(t => t.type === 'Delivered').reduce((sum, t) => sum + t.quantity, 0) +
        itemTransactions.filter(t => t.type === 'Issued').reduce((sum, t) => sum + t.quantity, 0)
      
      // Calculate debit (deliveries)
      const debitTransactions = itemTransactions.filter(t => t.type === 'Delivered')
      const debit_qty = debitTransactions.reduce((sum, t) => sum + t.quantity, 0)
      const debit_cost = item.unit_cost || 0
      
      // Calculate credit (issuances)
      const creditTransactions = itemTransactions.filter(t => t.type === 'Issued')
      const credit_qty = creditTransactions.reduce((sum, t) => sum + t.quantity, 0)
      const credit_cost = item.unit_cost || 0
      
      // Calculate ending quantity
      const ending_qty = beginning_qty + debit_qty - credit_qty
      const ending_cost = item.unit_cost || 0
      
      return {
        id: item.id,
        name: item.name,
        unit: item.unit || 'pcs',
        supplier: item.supplier,
        beginning_qty,
        beginning_cost: item.unit_cost || 0,
        debit_qty,
        debit_cost,
        credit_qty,
        credit_cost,
        ending_qty,
        ending_cost
      }
    })
    
    // Filter by selected supplier if any
    if (selectedSupplier.value) {
      reportData.value = reportData.value.filter(item => 
        item.supplier?.id === selectedSupplier.value
      )
    }
    
  } catch (error) {
    console.error('Error generating report:', error)
  }
}

// Print report
const printReport = () => {
  const printContent = document.getElementById('report-content').innerHTML
  const originalContent = document.body.innerHTML
  
  document.body.innerHTML = printContent
  window.print()
  document.body.innerHTML = originalContent
  location.reload()
}

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(amount)
}

onMounted(() => {
  fetchSuppliers()
})
</script>

<style scoped>
@media print {
  body * {
    visibility: hidden;
  }
  #report-content, #report-content * {
    visibility: visible;
  }
  #report-content {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
  }
}

.border-top {
  border-top: 2px solid #333;
  padding-top: 16px;
}

table {
  border-collapse: collapse;
  width: 100%;
}

th, td {
  border: 1px solid #ddd;
  padding: 4px 8px;
}

th {
  background-color: #f5f5f5;
  font-weight: bold;
}
</style>