<template>
  <div>
    <h1>Monthly Reports</h1>
    
    <!-- DEBUG INFO -->
    <v-alert type="info" class="mb-4">
      <strong>Debug Info:</strong> Current Year: {{ new Date().getFullYear() }} | 
      Your Transactions Date: December 15, 2025 | 
      Selected Year: {{ filters.year }}
    </v-alert>
    
    <!-- FILTERS -->
    <v-card class="mb-6">
      <v-toolbar color="blue-grey-darken-3">
        <v-toolbar-title>Report Filters</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn color="green" @click="testAPI" small>
          Test API
        </v-btn>
      </v-toolbar>
      <v-card-text>
        <v-row>
          <v-col cols="12" md="3">
            <v-select
              label="Month"
              :items="months"
              v-model="filters.month"
              item-title="name"
              item-value="value"
              density="compact"
            ></v-select>
          </v-col>
          <v-col cols="12" md="3">
            <v-select
              label="Year"
              :items="years"
              v-model="filters.year"
              density="compact"
            ></v-select>
          </v-col>
          <v-col cols="12" md="3">
            <v-select
              label="Supplier"
              :items="[{id: null, name: 'All Suppliers'}, ...suppliers]"
              item-title="name"
              item-value="id"
              v-model="filters.supplier"
              density="compact"
            ></v-select>
          </v-col>
          <v-col cols="12" md="3">
            <v-select
              label="Category"
              :items="[{id: null, name: 'All Categories'}, ...categories]"
              item-title="name"
              item-value="id"
              v-model="filters.category"
              density="compact"
            ></v-select>
          </v-col>
          <v-col cols="12" md="3">
            <v-select
              label="Transaction Type"
              :items="['All', 'Issued', 'Delivered']"
              v-model="filters.type"
              density="compact"
            ></v-select>
          </v-col>
          <v-col cols="12" md="3">
            <v-btn color="blue" @click="loadReports" class="mt-3" block :loading="loading">
              <v-icon>mdi-filter</v-icon> Generate Report
            </v-btn>
          </v-col>
          <v-col cols="12" md="3">
            <v-btn color="green" @click="exportToCSV" class="mt-3" block :disabled="filteredTransactions.length === 0">
              <v-icon>mdi-download</v-icon> Export CSV
            </v-btn>
          </v-col>
          <v-col cols="12" md="3">
            <v-btn color="orange" @click="showAllTransactions" class="mt-3" block>
              <v-icon>mdi-eye</v-icon> Show All Transactions
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    
    <!-- TRANSACTION COUNT -->
    <v-alert :type="filteredTransactions.length > 0 ? 'success' : 'warning'" class="mb-4">
      Found {{ filteredTransactions.length }} transactions for {{ selectedMonthName }} {{ filters.year }}
      <template v-if="filters.supplier">
        | Supplier: {{ selectedSupplierName }}
      </template>
      <template v-if="filters.category">
        | Category: {{ selectedCategoryName }}
      </template>
    </v-alert>
    
    <!-- SUMMARY CARDS -->
    <v-row class="mb-6" v-if="filteredTransactions.length > 0">
      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="red" class="mb-2">mdi-cube-send</v-icon>
          <h3>Total Issued</h3>
          <h1>{{ reportSummary.totalIssued }}</h1>
          <div class="text-caption">Quantity: {{ reportSummary.totalIssuedQuantity }}</div>
        </v-card>
      </v-col>
      
      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="green" class="mb-2">mdi-cube-receive</v-icon>
          <h3>Total Delivered</h3>
          <h1>{{ reportSummary.totalDelivered }}</h1>
          <div class="text-caption">Quantity: {{ reportSummary.totalDeliveredQuantity }}</div>
        </v-card>
      </v-col>
      
      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="blue" class="mb-2">mdi-cube</v-icon>
          <h3>Total Transactions</h3>
          <h1>{{ reportSummary.totalTransactions }}</h1>
          <div class="text-caption">Net Quantity: {{ reportSummary.netQuantity }}</div>
        </v-card>
      </v-col>
      
      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="orange" class="mb-2">mdi-currency-usd</v-icon>
          <h3>Items Involved</h3>
          <h1>{{ reportSummary.uniqueItems }}</h1>
          <div class="text-caption">{{ reportSummary.uniqueSuppliers }} suppliers</div>
        </v-card>
      </v-col>
    </v-row>
    
    <!-- TRANSACTION REPORT TABLE -->
    <v-card class="mb-6" v-if="filteredTransactions.length > 0">
      <v-toolbar color="blue-grey-darken-3">
        <v-toolbar-title>
          Monthly Report: {{ selectedMonthName }} {{ filters.year }}
          <span v-if="filters.supplier"> - {{ selectedSupplierName }}</span>
          <span v-if="filters.category"> - {{ selectedCategoryName }}</span>
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn icon @click="printReport">
          <v-icon>mdi-printer</v-icon>
        </v-btn>
      </v-toolbar>
      
      <v-data-table 
        :items="filteredTransactions" 
        :headers="reportHeaders" 
        :loading="loading"
        class="elevation-1"
      >
        <template v-slot:item.date="{ item }">
          {{ formatDate(item.createdAt) }}
        </template>
        
        <template v-slot:item.type="{ item }">
          <v-chip :color="item.type === 'Issued' ? 'red' : 'green'" dark small>
            {{ item.type }}
          </v-chip>
        </template>
        
        <template v-slot:item.item="{ item }">
          <div>
            <strong>{{ item.item?.name }}</strong>
            <div class="text-caption">{{ item.item?.category?.name || 'No Category' }}</div>
          </div>
        </template>
        
        <template v-slot:item.recipient="{ item }">
          <span v-if="item.type === 'Issued' && item.employee">
            {{ item.employee.firstName }} {{ item.employee.lastName }}
            <div class="text-caption">{{ item.employee.department }}</div>
          </span>
          <span v-else-if="item.type === 'Delivered' && item.supplier">
            {{ item.supplier.name }}
            <div class="text-caption">{{ item.supplier.contact_info || 'No contact info' }}</div>
          </span>
          <span v-else class="text-grey">N/A</span>
        </template>
        
        <template v-slot:item.quantity="{ item }">
          {{ item.quantity }} {{ item.item?.unit || 'pcs' }}
        </template>
        
        <template v-slot:bottom>
          <v-divider></v-divider>
          <v-container fluid class="pa-4">
            <v-row>
              <v-col cols="12" md="6">
                <div class="text-h6">Summary</div>
                <v-list density="compact">
                  <v-list-item>
                    <v-list-item-title>Total Issued Transactions:</v-list-item-title>
                    <v-list-item-subtitle class="text-right">{{ reportSummary.totalIssued }}</v-list-item-subtitle>
                  </v-list-item>
                  <v-list-item>
                    <v-list-item-title>Total Delivered Transactions:</v-list-item-title>
                    <v-list-item-subtitle class="text-right">{{ reportSummary.totalDelivered }}</v-list-item-subtitle>
                  </v-list-item>
                  <v-list-item>
                    <v-list-item-title>Total Quantity Issued:</v-list-item-title>
                    <v-list-item-subtitle class="text-right">{{ reportSummary.totalIssuedQuantity }}</v-list-item-subtitle>
                  </v-list-item>
                  <v-list-item>
                    <v-list-item-title>Total Quantity Delivered:</v-list-item-title>
                    <v-list-item-subtitle class="text-right">{{ reportSummary.totalDeliveredQuantity }}</v-list-item-subtitle>
                  </v-list-item>
                </v-list>
              </v-col>
              <v-col cols="12" md="6">
                <v-card color="blue-grey-lighten-5" class="pa-4">
                  <div class="text-h6">Grand Totals</div>
                  <div class="text-h4 text-center my-4">
                    {{ reportSummary.totalTransactions }} Transactions
                  </div>
                  <div class="text-h5 text-center">
                    Net Quantity: {{ reportSummary.netQuantity }}
                  </div>
                  <div class="text-caption text-center mt-2">
                    (Delivered: +{{ reportSummary.totalDeliveredQuantity }} | Issued: -{{ reportSummary.totalIssuedQuantity }})
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </v-container>
        </template>
      </v-data-table>
    </v-card>
    
    <!-- SHOW ALL TRANSACTIONS (DEBUG VIEW) -->
    <v-card class="mb-6" v-if="showAllMode">
      <v-toolbar color="orange">
        <v-toolbar-title>All Transactions (Debug View)</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn icon @click="showAllMode = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <v-card-text>
        <v-list>
          <v-list-item v-for="(transaction, index) in allTransactions" :key="index">
            <template v-slot:prepend>
              <v-chip :color="transaction.type === 'Issued' ? 'red' : 'green'" dark small>
                {{ transaction.type }}
              </v-chip>
            </template>
            <v-list-item-title>
              {{ transaction.item?.name }} - {{ transaction.quantity }} {{ transaction.item?.unit || 'pcs' }}
            </v-list-item-title>
            <v-list-item-subtitle>
              Date: {{ formatDate(transaction.createdAt) }} | 
              Year: {{ new Date(transaction.createdAt).getFullYear() }} | 
              Month: {{ new Date(transaction.createdAt).getMonth() + 1 }}
            </v-list-item-subtitle>
            <template v-slot:append>
              <div class="text-right">
                <div v-if="transaction.type === 'Issued' && transaction.employee">
                  To: {{ transaction.employee.firstName }} {{ transaction.employee.lastName }}
                </div>
                <div v-if="transaction.type === 'Delivered' && transaction.supplier">
                  From: {{ transaction.supplier.name }}
                </div>
              </div>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>
    </v-card>
    
    <!-- DAILY SUMMARY CHART -->
    <v-row v-if="filteredTransactions.length > 0">
      <v-col cols="12" md="6">
        <v-card>
          <v-toolbar color="blue-grey-darken-3">
            <v-toolbar-title>Daily Transaction Summary</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-list>
              <v-list-item 
                v-for="(day, index) in dailySummary" 
                :key="index"
                :title="day.date"
              >
                <template v-slot:prepend>
                  <v-icon :color="day.issued > day.delivered ? 'red' : 'green'">
                    mdi-chart-bar
                  </v-icon>
                </template>
                <template v-slot:append>
                  <v-chip size="small" color="red" class="mr-2">
                    Issued: {{ day.issued }}
                  </v-chip>
                  <v-chip size="small" color="green">
                    Delivered: {{ day.delivered }}
                  </v-chip>
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
      
      <v-col cols="12" md="6">
        <v-card>
          <v-toolbar color="blue-grey-darken-3">
            <v-toolbar-title>Top Items This Month</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-list>
              <v-list-item 
                v-for="(item, index) in topItems" 
                :key="index"
                :title="item.name"
                :subtitle="`${item.transactionCount} transactions`"
              >
                <template v-slot:prepend>
                  <v-avatar color="blue" size="40" class="mr-3">
                    <span class="text-white">{{ index + 1 }}</span>
                  </v-avatar>
                </template>
                <template v-slot:append>
                  <div class="text-right">
                    <div class="text-subtitle-1">{{ item.totalQuantity }} {{ item.unit || 'pcs' }}</div>
                    <div class="text-caption">
                      <v-chip size="x-small" color="red" class="mr-1">{{ item.issued }} issued</v-chip>
                      <v-chip size="x-small" color="green">{{ item.delivered }} delivered</v-chip>
                    </div>
                  </div>
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
const transactions = ref([])
const allTransactions = ref([])
const filteredTransactions = ref([])
const suppliers = ref([])
const categories = ref([])
const loading = ref(false)
const showAllMode = ref(false)

const filters = ref({
  month: new Date().getMonth() + 1, // Current month (1-12)
  year: 2025, // CHANGED TO 2025 TO MATCH YOUR TRANSACTIONS
  supplier: null,
  category: null,
  type: 'All'
})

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

const years = ref([2025, 2024, 2023, 2022, 2021]) // Added 2025 as first option
const dailySummary = ref([])
const topItems = ref([])

const reportSummary = ref({
  totalIssued: 0,
  totalDelivered: 0,
  totalTransactions: 0,
  totalIssuedQuantity: 0,
  totalDeliveredQuantity: 0,
  netQuantity: 0,
  uniqueItems: 0,
  uniqueSuppliers: 0
})

const reportHeaders = [
  { title: 'Date', key: 'date', width: '120px' },
  { title: 'Type', key: 'type', width: '100px' },
  { title: 'Item', key: 'item', width: '200px' },
  { title: 'Recipient/Supplier', key: 'recipient', width: '200px' },
  { title: 'Quantity', key: 'quantity', width: '100px' },
  { title: 'Unit', key: 'item.unit', width: '80px' }
]

// Computed properties
const selectedMonthName = computed(() => {
  const month = months.find(m => m.value === filters.value.month)
  return month ? month.name : ''
})

const selectedSupplierName = computed(() => {
  if (!filters.value.supplier) return ''
  const supplier = suppliers.value.find(s => s.id === filters.value.supplier)
  return supplier ? supplier.name : ''
})

const selectedCategoryName = computed(() => {
  if (!filters.value.category) return ''
  const category = categories.value.find(c => c.id === filters.value.category)
  return category ? category.name : ''
})

// Fetch initial data
const fetchInitialData = async () => {
  try {
    const [suppliersRes, categoriesRes] = await Promise.all([
      $fetch('http://localhost:1337/api/suppliers'),
      $fetch('http://localhost:1337/api/categories')
    ])
    
    suppliers.value = suppliersRes.data
    categories.value = categoriesRes.data
    
    loadReports() // Load initial report
    
  } catch (error) {
    console.error('Error fetching initial data:', error)
  }
}

// Test API function
const testAPI = async () => {
  try {
    console.log('Testing API connection...')
    const response = await $fetch('http://localhost:1337/api/transactions', {
      params: {
        populate: '*',
        'pagination[pageSize]': 5
      }
    })
    console.log('API Response:', response)
    alert(`API Connected! Found ${response.data.length} transactions`)
  } catch (error) {
    console.error('API Test Failed:', error)
    alert('API Connection Failed: ' + error.message)
  }
}

// Show all transactions (for debugging)
const showAllTransactions = async () => {
  try {
    showAllMode.value = true
    const response = await $fetch('http://localhost:1337/api/transactions', {
      params: {
        populate: ['item', 'item.category', 'employee', 'supplier'],
        sort: 'createdAt:desc'
      }
    })
    allTransactions.value = response.data
    console.log('All transactions:', allTransactions.value)
  } catch (error) {
    console.error('Error fetching all transactions:', error)
  }
}

// Load reports
const loadReports = async () => {
  loading.value = true
  
  try {
    console.log('Loading report with filters:', filters.value)
    
    // Build query params for transactions
    const params = {
      populate: ['item', 'item.category', 'employee', 'supplier'],
      sort: 'createdAt:desc'
    }
    
    // Filter by month and year
    const startDate = new Date(filters.value.year, filters.value.month - 1, 1)
    const endDate = new Date(filters.value.year, filters.value.month, 0) // Last day of month
    
    console.log('Date range:', {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      startMonth: startDate.getMonth() + 1,
      endMonth: endDate.getMonth() + 1
    })
    
    params.filters = {
      createdAt: {
        $gte: startDate.toISOString(),
        $lte: endDate.toISOString()
      }
    }
    
    // Filter by supplier if selected
    if (filters.value.supplier) {
      params.filters.supplier = filters.value.supplier
    }
    
    // Filter by category if selected
    if (filters.value.category) {
      if (!params.filters.item) params.filters.item = {}
      params.filters.item.category = filters.value.category
    }
    
    // Filter by type if selected
    if (filters.value.type !== 'All') {
      params.filters.type = filters.value.type
    }
    
    console.log('API Params:', JSON.stringify(params, null, 2))
    
    // Fetch transactions
    const response = await $fetch('http://localhost:1337/api/transactions', { params })
    transactions.value = response.data
    filteredTransactions.value = response.data
    
    console.log('Fetched transactions:', transactions.value)
    
    // Calculate summary
    calculateSummary(transactions.value)
    
    // Calculate daily summary
    calculateDailySummary(transactions.value)
    
    // Calculate top items
    calculateTopItems(transactions.value)
    
  } catch (error) {
    console.error('Error loading reports:', error)
    alert('Error loading reports: ' + error.message)
  } finally {
    loading.value = false
  }
}

// Calculate summary statistics
const calculateSummary = (transactions) => {
  const issued = transactions.filter(t => t.type === 'Issued')
  const delivered = transactions.filter(t => t.type === 'Delivered')
  
  const totalIssuedQuantity = issued.reduce((sum, t) => sum + t.quantity, 0)
  const totalDeliveredQuantity = delivered.reduce((sum, t) => sum + t.quantity, 0)
  
  // Get unique items
  const uniqueItems = [...new Set(transactions.map(t => t.item?.id).filter(id => id))]
  
  // Get unique suppliers from delivered transactions
  const uniqueSuppliers = [...new Set(delivered.map(t => t.supplier?.id).filter(id => id))]
  
  reportSummary.value = {
    totalIssued: issued.length,
    totalDelivered: delivered.length,
    totalTransactions: transactions.length,
    totalIssuedQuantity: totalIssuedQuantity,
    totalDeliveredQuantity: totalDeliveredQuantity,
    netQuantity: totalDeliveredQuantity - totalIssuedQuantity,
    uniqueItems: uniqueItems.length,
    uniqueSuppliers: uniqueSuppliers.length
  }
}

// Calculate daily summary
const calculateDailySummary = (transactions) => {
  const dailyMap = {}
  
  transactions.forEach(transaction => {
    const date = new Date(transaction.createdAt).toISOString().split('T')[0]
    const formattedDate = new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      weekday: 'short'
    })
    
    if (!dailyMap[date]) {
      dailyMap[date] = {
        date: formattedDate,
        issued: 0,
        delivered: 0
      }
    }
    
    if (transaction.type === 'Issued') {
      dailyMap[date].issued += 1
    } else {
      dailyMap[date].delivered += 1
    }
  })
  
  // Convert to array and sort by date
  dailySummary.value = Object.values(dailyMap)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
}

// Calculate top items
const calculateTopItems = (transactions) => {
  const itemMap = {}
  
  transactions.forEach(transaction => {
    if (transaction.item) {
      const itemId = transaction.item.id
      if (!itemMap[itemId]) {
        itemMap[itemId] = {
          id: itemId,
          name: transaction.item.name,
          unit: transaction.item.unit,
          transactionCount: 0,
          totalQuantity: 0,
          issued: 0,
          delivered: 0
        }
      }
      
      itemMap[itemId].transactionCount++
      itemMap[itemId].totalQuantity += transaction.quantity
      
      if (transaction.type === 'Issued') {
        itemMap[itemId].issued += transaction.quantity
      } else {
        itemMap[itemId].delivered += transaction.quantity
      }
    }
  })
  
  topItems.value = Object.values(itemMap)
    .sort((a, b) => b.transactionCount - a.transactionCount)
    .slice(0, 10)
}

// Export to CSV
const exportToCSV = () => {
  const headers = ['Date', 'Type', 'Item', 'Category', 'Recipient/Supplier', 'Quantity', 'Unit']
  const csvData = filteredTransactions.value.map(t => [
    formatDate(t.createdAt),
    t.type,
    t.item?.name || 'N/A',
    t.item?.category?.name || 'N/A',
    t.type === 'Issued' 
      ? (t.employee ? `${t.employee.firstName} ${t.employee.lastName}` : 'N/A')
      : (t.supplier?.name || 'N/A'),
    t.quantity,
    t.item?.unit || 'pcs'
  ])
  
  // Add summary row
  csvData.push(['', '', '', '', '', '', ''])
  csvData.push(['SUMMARY', '', '', '', '', '', ''])
  csvData.push(['Total Issued', reportSummary.value.totalIssued, '', '', 'Total Quantity', reportSummary.value.totalIssuedQuantity, ''])
  csvData.push(['Total Delivered', reportSummary.value.totalDelivered, '', '', 'Total Quantity', reportSummary.value.totalDeliveredQuantity, ''])
  csvData.push(['Total Transactions', reportSummary.value.totalTransactions, '', '', 'Net Quantity', reportSummary.value.netQuantity, ''])
  
  const csvContent = [
    `Monthly Report: ${selectedMonthName.value} ${filters.value.year}`,
    filters.value.supplier ? `Supplier: ${selectedSupplierName.value}` : '',
    filters.value.category ? `Category: ${selectedCategoryName.value}` : '',
    '',
    headers.join(','),
    ...csvData.map(row => row.join(','))
  ].filter(line => line !== '').join('\n')
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `monthly_report_${selectedMonthName.value}_${filters.value.year}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Print report
const printReport = () => {
  window.print()
}

// Format date
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchInitialData()
})
</script>

<style scoped>
h1 {
  font-weight: bold;
  margin-bottom: 20px;
}

h3 {
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

h1 {
  font-size: 2.5rem;
  color: #1976d2;
}

.text-h4, .text-h5, .text-h6 {
  color: #333;
}

.v-list-item {
  border-bottom: 1px solid #eee;
}

.v-list-item:last-child {
  border-bottom: none;
}
</style>