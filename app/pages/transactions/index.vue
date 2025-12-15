<template>
  <div>
    <h1>Transactions</h1>

    <div class="mb-5">
      <v-btn color="blue-grey-darken-3" @click="dialog = true" prepend-icon="mdi-plus">
        New Transaction
      </v-btn>
      
      <v-btn color="green" class="ml-3" prepend-icon="mdi-chart-box" to="/reports">
        View Reports
      </v-btn>
    </div>

    <!-- TRANSACTION DIALOG -->
    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-toolbar color="blue-grey-darken-3">
          <v-toolbar-title>New Transaction</v-toolbar-title>
        </v-toolbar>

        <v-card-text>
          <v-form ref="form">
            <!-- Item Selection -->
            <v-select
              label="Item"
              :items="items"
              item-title="name"
              item-value="documentId"
              v-model="transaction.item"
              required
              :loading="loadingItems"
              :disabled="loadingItems"
              class="mb-3"
            ></v-select>

            <!-- Transaction Type -->
            <v-select
              label="Type"
              :items="['Issued', 'Delivered']"
              v-model="transaction.type"
              required
              class="mb-3"
              @update:modelValue="clearRecipient"
            ></v-select>

            <!-- Employee - Only show for Issued -->
            <v-select
              v-if="transaction.type === 'Issued'"
              label="Issued To (Employee)"
              :items="employees"
              item-title="fullName"
              item-value="documentId"
              v-model="transaction.employee"
              required
              :loading="loadingEmployees"
              :disabled="loadingEmployees"
              class="mb-3"
            ></v-select>

            <!-- Supplier - Only show for Delivered -->
            <v-select
              v-if="transaction.type === 'Delivered'"
              label="Supplier"
              :items="suppliers"
              item-title="name"
              item-value="documentId"
              v-model="transaction.supplier"
              required
              :loading="loadingSuppliers"
              :disabled="loadingSuppliers"
              class="mb-3"
            ></v-select>

            <!-- Quantity -->
            <v-text-field
              label="Quantity"
              type="number"
              v-model="transaction.quantity"
              required
              :rules="[quantityRules]"
              class="mb-3"
            ></v-text-field>

            <div class="d-flex justify-end">
              <v-btn color="blue" @click="submitTransaction" :loading="submitting">
                Submit
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- TABLE OF TRANSACTIONS -->
    <v-card>
      <v-data-table :items="transactions" :headers="headers" :loading="loadingTransactions">
        <template v-slot:item.type="{ item }">
          <v-chip :color="item.type === 'Issued' ? 'red' : 'green'" dark>
            {{ item.type }}
          </v-chip>
        </template>
        
        <template v-slot:item.recipient="{ item }">
          <span v-if="item.type === 'Issued' && item.employee">
            {{ item.employee.firstName }} {{ item.employee.lastName }}
          </span>
          <span v-else-if="item.type === 'Delivered' && item.supplier">
            {{ item.supplier.name }}
          </span>
          <span v-else>N/A</span>
        </template>
        
        <template v-slot:item.quantity="{ item }">
          {{ item.quantity }} {{ item.item?.unit || '' }}
        </template>
        
        <template v-slot:item.createdAt="{ item }">
          {{ formatDate(item.createdAt) }}
        </template>
        
        <template v-slot:item.actions="{ item }">
          <v-btn icon="mdi-delete" color="red" size="small" @click="deleteTransaction(item)"></v-btn>
        </template>
      </v-data-table>
    </v-card>

    <!-- SNACKBAR -->
    <v-snackbar v-model="snackbar" :color="snackbarColor">
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>

<script setup>
const transactions = ref([])
const items = ref([])
const employees = ref([])
const suppliers = ref([])
const dialog = ref(false)
const loadingItems = ref(false)
const loadingEmployees = ref(false)
const loadingSuppliers = ref(false)
const loadingTransactions = ref(false)
const submitting = ref(false)
const snackbar = ref(false)
const snackbarColor = ref('')
const snackbarText = ref('')

const transaction = ref({ 
  item: null, 
  type: 'Issued', 
  employee: null, // For "Issued" transactions
  supplier: null, // For "Delivered" transactions
  quantity: 0
  // Removed notes field since it doesn't exist in Strapi
})

const headers = [
  { title: 'Item', key: 'item.name' },
  { title: 'Type', key: 'type' },
  { title: 'Recipient', key: 'recipient' },
  { title: 'Quantity', key: 'quantity' },
  { title: 'Date', key: 'createdAt' },
  // Removed notes column
  { title: '', key: 'actions' },
]

// Clear recipient when type changes
const clearRecipient = () => {
  if (transaction.value.type === 'Issued') {
    transaction.value.supplier = null
  } else {
    transaction.value.employee = null
  }
}

// Quantity validation rule
const quantityRules = (value) => {
  if (!value || value <= 0) return 'Quantity must be greater than 0'
  if (!transaction.value.item) return 'Please select an item first'
  
  const selectedItem = items.value.find(item => item.documentId === transaction.value.item)
  if (!selectedItem) return true
  
  if (transaction.value.type === 'Issued' && value > selectedItem.quantity) {
    return `Only ${selectedItem.quantity} available in stock`
  }
  return true
}

// GET initial data
const fetchData = async () => {
  loadingItems.value = true
  loadingEmployees.value = true
  loadingSuppliers.value = true
  loadingTransactions.value = true
  
  try {
    // Fetch items with quantity
    const itemsRes = await $fetch('http://localhost:1337/api/items')
    items.value = itemsRes.data.map(item => ({
      ...item,
      name: `${item.name} (${item.quantity} ${item.unit || 'pcs'} available)`
    }))
    
    // Fetch employees
    const employeesRes = await $fetch('http://localhost:1337/api/employees')
    employees.value = employeesRes.data.map(e => ({
      ...e,
      fullName: `${e.firstName} ${e.lastName}`
    }))
    
    // Fetch suppliers
    const suppliersRes = await $fetch('http://localhost:1337/api/suppliers')
    suppliers.value = suppliersRes.data
    
    // Fetch transactions with relations
    const transactionsRes = await $fetch('http://localhost:1337/api/transactions', {
      params: {
        populate: ['item', 'employee', 'supplier']
      }
    })
    transactions.value = transactionsRes.data
    console.log('Transactions loaded:', transactions.value)
    
  } catch (error) {
    console.error('Error fetching data:', error)
    showSnackbar('error', 'Failed to load data')
  } finally {
    loadingItems.value = false
    loadingEmployees.value = false
    loadingSuppliers.value = false
    loadingTransactions.value = false
  }
}

// SUBMIT TRANSACTION - REMOVED NOTES FIELD
const submitTransaction = async () => {
  submitting.value = true
  
  try {
    // Get the selected item details
    const selectedItem = items.value.find(i => i.documentId === transaction.value.item)
    if (!selectedItem) {
      throw new Error('Item not found')
    }
    
    // Validate required fields based on type
    if (transaction.value.type === 'Issued' && !transaction.value.employee) {
      throw new Error('Please select an employee')
    }
    
    if (transaction.value.type === 'Delivered' && !transaction.value.supplier) {
      throw new Error('Please select a supplier')
    }
    
    // Prepare transaction payload for Strapi v4 - NO NOTES FIELD
    const payload = {
      data: {
        item: transaction.value.item,
        type: transaction.value.type,
        quantity: Number(transaction.value.quantity)
        // Removed notes field
      }
    }
    
    // Add relation based on transaction type
    if (transaction.value.type === 'Issued') {
      payload.data.employee = transaction.value.employee
    } else if (transaction.value.type === 'Delivered') {
      payload.data.supplier = transaction.value.supplier
    }
    
    console.log('Sending payload to Strapi:', JSON.stringify(payload, null, 2))
    
    // Create transaction
    const response = await $fetch('http://localhost:1337/api/transactions', {
      method: 'POST',
      body: payload
    })
    
    console.log('Transaction created successfully:', response)
    
    // Update item quantity
    let newQuantity = selectedItem.quantity
    if (transaction.value.type === 'Issued') {
      newQuantity -= Number(transaction.value.quantity)
    } else {
      newQuantity += Number(transaction.value.quantity)
    }
    
    // Update the item quantity in Strapi
    await $fetch(`http://localhost:1337/api/items/${transaction.value.item}`, {
      method: "PUT",
      body: {
        data: { 
          quantity: newQuantity 
        }
      }
    })
    
    console.log('Item quantity updated')
    
    // Create ActivityLog
    let recipientName = ''
    if (transaction.value.type === 'Issued') {
      const selectedEmployee = employees.value.find(e => e.documentId === transaction.value.employee)
      recipientName = selectedEmployee ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}` : 'employee'
    } else {
      const selectedSupplier = suppliers.value.find(s => s.documentId === transaction.value.supplier)
      recipientName = selectedSupplier ? selectedSupplier.name : 'supplier'
    }
    
    const actionText = `${transaction.value.type} ${transaction.value.quantity} ${selectedItem.unit || 'pcs'} of ${selectedItem.name} to ${recipientName}`
    
    const activityPayload = {
      data: {
        action: actionText,
        quantity: Number(transaction.value.quantity),
        item: transaction.value.item,
        date: new Date().toISOString()
      }
    }
    
    await $fetch('http://localhost:1337/api/activity-logs', {
      method: 'POST',
      body: activityPayload
    })
    
    console.log('Activity log created')
    
    // Reset form and refresh data
    transaction.value = { 
      item: null, 
      type: 'Issued', 
      employee: null,
      supplier: null,
      quantity: 0
    }
    dialog.value = false
    fetchData()
    
    showSnackbar('success', 'Transaction created successfully!')
    
  } catch (error) {
    console.error('Error creating transaction:', error)
    
    // Show more detailed error message
    let errorMessage = 'Failed to create transaction'
    if (error.data?.error?.message) {
      errorMessage = error.data.error.message
    } else if (error.message) {
      errorMessage = error.message
    } else if (error.statusMessage) {
      errorMessage = error.statusMessage
    }
    
    // Log full error for debugging
    console.log('Full error object:', error)
    
    showSnackbar('error', errorMessage)
  } finally {
    submitting.value = false
  }
}

// DELETE Transaction
const deleteTransaction = async (item) => {
  if (!confirm('Are you sure you want to delete this transaction?')) return
  
  try {
    await $fetch(`http://localhost:1337/api/transactions/${item.documentId}`, { 
      method: 'DELETE' 
    })
    
    // Also update item quantity back
    if (item.item) {
      const currentItem = await $fetch(`http://localhost:1337/api/items/${item.item.id}`)
      let newQuantity = currentItem.data.quantity
      
      if (item.type === 'Issued') {
        newQuantity += item.quantity
      } else {
        newQuantity -= item.quantity
      }
      
      await $fetch(`http://localhost:1337/api/items/${item.item.id}`, {
        method: "PUT",
        body: {
          data: { quantity: newQuantity }
        }
      })
    }
    
    fetchData()
    showSnackbar('success', 'Transaction deleted successfully!')
    
  } catch (error) {
    console.error('Error deleting transaction:', error)
    showSnackbar('error', 'Failed to delete transaction')
  }
}

// Helper functions
const showSnackbar = (color, text) => {
  snackbarColor.value = color
  snackbarText.value = text
  snackbar.value = true
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  fetchData()
})
</script>