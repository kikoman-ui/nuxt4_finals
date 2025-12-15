<template>
  <div>
    <!-- PAGE TITLE -->
    <h1 class="mb-6">Dashboard</h1>

    <!-- QUICK ACTIONS -->
    <v-row class="mb-6">
      <v-col cols="12" md="3">
        <v-btn block color="primary" prepend-icon="mdi-car-multiple" to="/supplier">
          Manage Suppliers
        </v-btn>
      </v-col>

      <v-col cols="12" md="3">
        <v-btn block color="green" prepend-icon="mdi-package-variant" to="/item">
          Manage Items
        </v-btn>
      </v-col>

      <v-col cols="12" md="3">
        <v-btn block color="orange" prepend-icon="mdi-shape" to="/category">
          Manage Categories
        </v-btn>
      </v-col>

      <v-col cols="12" md="3">
        <v-btn block color="purple" prepend-icon="mdi-cash-register" to="/transactions">
          Transactions
        </v-btn>
      </v-col>
    </v-row>

    <!-- METRICS -->
    <v-row class="mb-6">
      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="blue" class="mb-2">mdi-account-group</v-icon>
          <h3>Total Suppliers</h3>
          <h1>{{ metrics.supplierCount }}</h1>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="green" class="mb-2">mdi-package-variant</v-icon>
          <h3>Total Items</h3>
          <h1>{{ metrics.itemCount }}</h1>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="orange" class="mb-2">mdi-shape</v-icon>
          <h3>Total Categories</h3>
          <h1>{{ metrics.categoryCount }}</h1>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="red" class="mb-2">mdi-alert</v-icon>
          <h3>Low Stock Items</h3>
          <h1>{{ metrics.lowStockCount }}</h1>
        </v-card>
      </v-col>
    </v-row>

    <!-- SECOND ROW METRICS -->
    <v-row class="mb-6">
      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="purple" class="mb-2">mdi-cash-register</v-icon>
          <h3>Today's Transactions</h3>
          <h1>{{ metrics.todayTransactions }}</h1>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="teal" class="mb-2">mdi-account-tie</v-icon>
          <h3>Active Employees</h3>
          <h1>{{ metrics.employeeCount }}</h1>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="deep-orange" class="mb-2">mdi-cube-send</v-icon>
          <h3>Issued This Month</h3>
          <h1>{{ metrics.monthlyIssued }}</h1>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card class="pa-4 text-center">
          <v-icon size="48" color="cyan" class="mb-2">mdi-chart-line</v-icon>
          <h3>Total Quantity</h3>
          <h1>{{ metrics.totalQuantity }}</h1>
        </v-card>
      </v-col>
    </v-row>

    <!-- RECENT ACTIVITY & QUICK CHARTS -->
    <v-row class="mb-6">
      <v-col cols="12" md="8">
        <v-card class="h-100">
          <v-toolbar color="blue-grey-darken-3">
            <v-toolbar-title>Recent Activity</v-toolbar-title>
            <v-spacer></v-spacer>
            <v-btn icon @click="loadDashboardData">
              <v-icon>mdi-refresh</v-icon>
            </v-btn>
          </v-toolbar>

          <v-list>
            <v-list-item v-for="(log, index) in recentActivity" :key="index">
              <template v-slot:prepend>
                <v-icon :color="getActivityColor(log.action)" class="mr-3">
                  {{ getActivityIcon(log.action) }}
                </v-icon>
              </template>
              <v-list-item-title>{{ log.action }}</v-list-item-title>
              <v-list-item-subtitle>{{ formatDate(log.date) }}</v-list-item-subtitle>
            </v-list-item>
            
            <v-list-item v-if="recentActivity.length === 0">
              <v-list-item-title>No recent activity</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="h-100">
          <v-toolbar color="blue-grey-darken-3">
            <v-toolbar-title>Quick Stats</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <div class="mb-4">
              <div class="d-flex justify-space-between mb-1">
                <span>Items by Category</span>
                <span>{{ metrics.categoryDistribution }}%</span>
              </div>
              <v-progress-linear
                color="green"
                height="10"
                :model-value="metrics.categoryDistribution"
              ></v-progress-linear>
            </div>
            
            <div class="mb-4">
              <div class="d-flex justify-space-between mb-1">
                <span>Stock Coverage</span>
                <span>{{ metrics.stockCoverage }}%</span>
              </div>
              <v-progress-linear
                color="blue"
                height="10"
                :model-value="metrics.stockCoverage"
              ></v-progress-linear>
            </div>
            
            <div>
              <div class="d-flex justify-space-between mb-1">
                <span>Transaction Rate</span>
                <span>{{ metrics.transactionRate }}/day</span>
              </div>
              <v-progress-linear
                color="orange"
                height="10"
                :model-value="Math.min(metrics.transactionRate * 10, 100)"
              ></v-progress-linear>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

  </div>
</template>

<script setup>
const metrics = ref({
  supplierCount: 0,
  itemCount: 0,
  categoryCount: 0,
  lowStockCount: 0,
  todayTransactions: 0,
  employeeCount: 0,
  monthlyIssued: 0,
  totalQuantity: 0,
  categoryDistribution: 0,
  stockCoverage: 0,
  transactionRate: 0
})

const recentActivity = ref([])

/* LOAD DASHBOARD DATA */
const loadDashboardData = async () => {
  try {
    // Fetch all data in parallel
    const [suppliersRes, itemsRes, categoriesRes, employeesRes, transactionsRes, activityLogsRes] = await Promise.all([
      $fetch('http://localhost:1337/api/suppliers'),
      $fetch('http://localhost:1337/api/items'),
      $fetch('http://localhost:1337/api/categories'),
      $fetch('http://localhost:1337/api/employees'),
      $fetch('http://localhost:1337/api/transactions?populate=*'),
      $fetch('http://localhost:1337/api/activity-logs?sort=date:desc&populate=*')
    ])

    const suppliers = suppliersRes.data
    const items = itemsRes.data
    const categories = categoriesRes.data
    const employees = employeesRes.data
    const transactions = transactionsRes.data
    const activityLogs = activityLogsRes.data

    // Calculate metrics
    const today = new Date().toISOString().split('T')[0]
    const thisMonth = new Date().getMonth()
    
    const todayTransactions = transactions.filter(t => 
      new Date(t.createdAt).toISOString().split('T')[0] === today
    )
    
    const monthlyIssued = transactions
      .filter(t => t.type === 'Issued' && new Date(t.createdAt).getMonth() === thisMonth)
      .reduce((sum, t) => sum + t.quantity, 0)
    
    const lowStockItems = items.filter(item => item.quantity < 10) // Assuming < 10 is low stock

    metrics.value = {
      supplierCount: suppliers.length,
      itemCount: items.length,
      categoryCount: categories.length,
      lowStockCount: lowStockItems.length,
      todayTransactions: todayTransactions.length,
      employeeCount: employees.length,
      monthlyIssued: monthlyIssued,
      totalQuantity: items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      categoryDistribution: Math.round((categories.length / Math.max(items.length, 1)) * 100),
      stockCoverage: Math.round((items.filter(item => item.quantity > 0).length / Math.max(items.length, 1)) * 100),
      transactionRate: Math.round((transactions.length / 30) * 10) / 10 // Average per day (30 days)
    }

    // Recent activity from activity logs
    recentActivity.value = activityLogs.slice(0, 10).map(log => ({
      action: log.action,
      date: log.date || log.createdAt
    }))

  } catch (error) {
    console.error('Error loading dashboard data:', error)
  }
}

// Helper functions
const getActivityColor = (action) => {
  if (action.includes('Issued')) return 'red'
  if (action.includes('Delivered')) return 'green'
  if (action.includes('added') || action.includes('created')) return 'blue'
  if (action.includes('updated') || action.includes('edited')) return 'orange'
  return 'grey'
}

const getActivityIcon = (action) => {
  if (action.includes('Issued')) return 'mdi-cube-send'
  if (action.includes('Delivered')) return 'mdi-cube-receive'
  if (action.includes('added') || action.includes('created')) return 'mdi-plus-circle'
  if (action.includes('updated') || action.includes('edited')) return 'mdi-pencil'
  return 'mdi-information'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

onMounted(() => {
  loadDashboardData()
  
  // Refresh data every 60 seconds
  setInterval(() => {
    loadDashboardData()
  }, 60000)
})
</script>

<style scoped>
.h-100 {
  height: 100%;
}

h1 {
  font-weight: bold;
}

h3 {
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

h2 {
  font-size: 2.5rem;
  color: #1976d2;
}

h4 {
  font-weight: 500;
  color: #333;
  margin: 8px 0;
}
</style>