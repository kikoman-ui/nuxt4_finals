<template>
  <div>
    <h1>Supplies Ledger Card</h1>

    <v-card class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-select
              v-model="selectedItem"
              label="Select Item"
              :items="items"
              item-title="name"
              item-value="documentId"
              required
              variant="outlined"
              class="mb-3"
              @update:modelValue="onItemSelect"
            >
              <template v-slot:item="{ props, item }">
                <v-list-item v-bind="props">
                  <template v-slot:prepend>
                    <v-icon color="blue">mdi-package-variant</v-icon>
                  </template>
                  <v-list-item-title>{{ item.raw.name }}</v-list-item-title>
                  <v-list-item-subtitle>
                    Supplier: {{ item.raw.supplier?.name || 'N/A' }}
                  </v-list-item-subtitle>
                </v-list-item>
              </template>
            </v-select>
          </v-col>
          
          <v-col cols="12" md="6" class="d-flex align-end">
            <v-btn 
              color="teal" 
              @click="generateLedgerCard" 
              :loading="generatingLedger"
              :disabled="!selectedItem"
              block
              prepend-icon="mdi-file-chart"
            >
              Generate Ledger Card
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Ledger Results -->
    <div v-if="ledgerData.length > 0 && currentItem">
      <v-alert type="info" class="mb-4">
        <div class="d-flex justify-space-between">
          <div>
            <strong>Item:</strong> {{ currentItem.name }}<br>
            <strong>Description:</strong> {{ currentItem.description || 'N/A' }}<br>
            <strong>Unit:</strong> {{ currentItem.unit || 'pcs' }}
          </div>
          <div>
            <strong>Current Stock:</strong> {{ currentItem.quantity }} {{ currentItem.unit || 'pcs' }}<br>
            <strong>Unit Price:</strong> {{ formatCurrency(currentItem.unit_price) }}
          </div>
        </div>
      </v-alert>
      
      <div class="text-center mb-4">
        <div class="text-h6 font-weight-bold">Accounting Form No. 3</div>
        <div class="text-caption">Revised Sept. '02</div>
        <div class="text-h5 font-weight-bold mt-2">SUPPLIES LEDGER CARD</div>
        <div class="text-subtitle-1">RICARDO P. RODRIGUEZ MEMORIAL HOSPITAL</div>
      </div>
      
      <div id="ledger-card-content">
        <v-table density="compact">
          <thead>
            <tr>
              <th rowspan="2" class="text-center">Date</th>
              <th rowspan="2" class="text-center">Reference</th>
              <th colspan="3" class="text-center">Receipts</th>
              <th colspan="3" class="text-center">Issues</th>
              <th colspan="3" class="text-center">Balance</th>
            </tr>
            <tr>
              <th class="text-center">Qty.</th>
              <th class="text-center">Unit Cost</th>
              <th class="text-center">Total Cost</th>
              <th class="text-center">Qty.</th>
              <th class="text-center">Unit Cost</th>
              <th class="text-center">Total Cost</th>
              <th class="text-center">Qty.</th>
              <th class="text-center">Unit Cost</th>
              <th class="text-center">Total Cost</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(entry, index) in ledgerData" :key="index">
              <td class="text-center">{{ entry.date }}</td>
              <td class="text-center">{{ entry.reference }}</td>
              
              <!-- Receipts -->
              <td class="text-center">{{ entry.receipts?.quantity || '' }}</td>
              <td class="text-right">{{ entry.receipts?.unit_cost ? formatCurrency(entry.receipts.unit_cost) : '' }}</td>
              <td class="text-right">{{ entry.receipts?.total_cost ? formatCurrency(entry.receipts.total_cost) : '' }}</td>
              
              <!-- Issues -->
              <td class="text-center">{{ entry.issues?.quantity || '' }}</td>
              <td class="text-right">{{ entry.issues?.unit_cost ? formatCurrency(entry.issues.unit_cost) : '' }}</td>
              <td class="text-right">{{ entry.issues?.total_cost ? formatCurrency(entry.issues.total_cost) : '' }}</td>
              
              <!-- Balance -->
              <td class="text-center">{{ entry.balance?.quantity || 0 }}</td>
              <td class="text-right">{{ entry.balance?.unit_cost ? formatCurrency(entry.balance.unit_cost) : '' }}</td>
              <td class="text-right">{{ entry.balance?.total_cost ? formatCurrency(entry.balance.total_cost) : '' }}</td>
            </tr>
          </tbody>
        </v-table>
      </div>
      
      <div class="d-flex justify-end mt-4">
        <v-btn 
          color="green" 
          @click="printLedgerCard" 
          prepend-icon="mdi-printer"
        >
          Print Ledger Card
        </v-btn>
      </div>
    </div>
    
    <div v-else-if="generatingLedger">
      <v-alert type="info" class="mt-6">
        Generating ledger card...
      </v-alert>
    </div>
    
    <div v-else>
      <v-alert type="info" class="mt-6">
        Select an item and click "Generate Ledger Card" to view ledger history.
      </v-alert>
    </div>
  </div>
</template>

<script setup>
const items = ref([])
const selectedItem = ref(null)
const currentItem = ref(null)
const ledgerData = ref([])
const generatingLedger = ref(false)

// When item is selected
const onItemSelect = (itemId) => {
  currentItem.value = items.value.find(item => item.documentId === itemId)
}

// Generate ledger card
const generateLedgerCard = async () => {
  if (!selectedItem.value) {
    alert('Please select an item')
    return
  }
  
  generatingLedger.value = true
  ledgerData.value = []
  
  try {
    // Get all transactions for this item
    const params = {
      populate: ['item.supplier', 'employee', 'supplier'],
      filters: {
        item: selectedItem.value
      },
      sort: 'createdAt:asc'
    }
    
    const response = await $fetch('http://localhost:1337/api/transactions', { params })
    const itemTransactions = response.data || []
    
    console.log('Transactions for ledger:', itemTransactions)
    
    let runningBalance = 0
    let runningQuantity = 0
    let runningUnitCost = currentItem.value?.unit_price || 0
    
    // Process transactions into ledger entries
    for (const trans of itemTransactions) {
      const transDate = new Date(trans.createdAt)
      const dateStr = formatDateShort(trans.createdAt)
      
      if (trans.type === 'Delivered') {
        // Receipt (Delivery)
        const receiptQty = trans.quantity || 0
        const unitCost = trans.item?.unit_price || runningUnitCost
        const totalCost = receiptQty * unitCost
        
        runningQuantity += receiptQty
        runningBalance += totalCost
        
        ledgerData.value.push({
          date: dateStr,
          reference: trans.supplier?.name || 'Supplier',
          receipts: {
            quantity: receiptQty,
            unit_cost: unitCost,
            total_cost: totalCost
          },
          issues: null,
          balance: {
            quantity: runningQuantity,
            unit_cost: unitCost,
            total_cost: runningBalance
          }
        })
        
        runningUnitCost = runningQuantity > 0 ? runningBalance / runningQuantity : 0
      } 
      else if (trans.type === 'Issued') {
        // Issue
        const issueQty = trans.quantity || 0
        const unitCost = runningUnitCost
        const totalCost = issueQty * unitCost
        
        runningQuantity -= issueQty
        runningBalance -= totalCost
        
        ledgerData.value.push({
          date: dateStr,
          reference: trans.employee ? `${trans.employee.firstName} ${trans.employee.lastName}` : 'Employee',
          receipts: null,
          issues: {
            quantity: issueQty,
            unit_cost: unitCost,
            total_cost: totalCost
          },
          balance: {
            quantity: runningQuantity,
            unit_cost: runningUnitCost,
            total_cost: runningBalance
          }
        })
      }
    }
    
    console.log('Generated ledger data:', ledgerData.value)
    
  } catch (error) {
    console.error('Error generating ledger card:', error)
    alert('Failed to generate ledger card. Please check console for details.')
  } finally {
    generatingLedger.value = false
  }
}

// Print ledger card
const printLedgerCard = () => {
  if (!currentItem.value || ledgerData.value.length === 0) {
    alert('No ledger data to print')
    return
  }
  
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Supplies Ledger Card</title>
      <style>
        body { 
          font-family: 'Arial', sans-serif; 
          margin: 15mm; 
          line-height: 1.4;
          font-size: 10px;
        }
        .header { 
          text-align: center; 
          margin-bottom: 20px; 
        }
        .form-number { 
          font-size: 11px; 
          margin-bottom: 5px;
        }
        .form-title { 
          font-size: 18px; 
          font-weight: bold; 
          margin: 10px 0;
          text-align: center;
        }
        .hospital-name { 
          font-size: 14px; 
          margin: 5px 0; 
        }
        .item-info {
          margin: 15px 0;
          padding: 10px;
          border: 1px solid #000;
        }
        .item-info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
        }
        .ledger-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 10px 0 20px 0;
          font-size: 9px;
        }
        .ledger-table th, .ledger-table td { 
          border: 1px solid #000; 
          padding: 4px; 
          text-align: center; 
        }
        .ledger-table th { 
          background-color: #f0f0f0; 
          font-weight: bold;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .text-left { text-align: left; }
        @media print {
          body { margin: 10mm; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="form-number">Accounting Form No. 3</div>
        <div class="form-number" style="font-size: 9px;">Revised Sept. '02</div>
        <div class="form-number" style="font-size: 9px;">Annex 7</div>
        <div class="form-title">SUPPLIES LEDGER CARD</div>
        <div class="hospital-name">RICARDO P. RODRIGUEZ MEMORIAL HOSPITAL</div>
        <div class="hospital-name">Bulaon Resettlement Site, CSFP</div>
      </div>
      
      <div class="item-info">
        <div class="item-info-row">
          <div><strong>Item:</strong> ${currentItem.value.name}</div>
          <div><strong>Stock No.:</strong> ${currentItem.value.serial_number || 'N/A'}</div>
        </div>
        <div class="item-info-row">
          <div><strong>Description:</strong> ${currentItem.value.description || 'N/A'}</div>
          <div><strong>Re-order Point:</strong> 10 ${currentItem.value.unit || 'pcs'}</div>
        </div>
        <div class="item-info-row">
          <div><strong>Unit:</strong> ${currentItem.value.unit || 'pcs'}</div>
          <div><strong>Current Stock:</strong> ${currentItem.value.quantity} ${currentItem.value.unit || 'pcs'}</div>
        </div>
      </div>
      
      <table class="ledger-table">
        <thead>
          <tr>
            <th rowspan="2" width="10%">Date</th>
            <th rowspan="2" width="15%">Reference</th>
            <th colspan="3" width="25%">Receipts</th>
            <th colspan="3" width="25%">Issues</th>
            <th colspan="3" width="25%">Balance</th>
          </tr>
          <tr>
            <th width="8%">Qty.</th>
            <th width="8%">Unit Cost</th>
            <th width="9%">Total Cost</th>
            <th width="8%">Qty.</th>
            <th width="8%">Unit Cost</th>
            <th width="9%">Total Cost</th>
            <th width="8%">Qty.</th>
            <th width="8%">Unit Cost</th>
            <th width="9%">Total Cost</th>
          </tr>
        </thead>
        <tbody>
          ${ledgerData.value.map(entry => `
            <tr>
              <td class="text-center">${entry.date}</td>
              <td class="text-left">${entry.reference}</td>
              
              <!-- Receipts -->
              <td class="text-center">${entry.receipts?.quantity || ''}</td>
              <td class="text-right">${entry.receipts?.unit_cost ? formatCurrency(entry.receipts.unit_cost) : ''}</td>
              <td class="text-right">${entry.receipts?.total_cost ? formatCurrency(entry.receipts.total_cost) : ''}</td>
              
              <!-- Issues -->
              <td class="text-center">${entry.issues?.quantity || ''}</td>
              <td class="text-right">${entry.issues?.unit_cost ? formatCurrency(entry.issues.unit_cost) : ''}</td>
              <td class="text-right">${entry.issues?.total_cost ? formatCurrency(entry.issues.total_cost) : ''}</td>
              
              <!-- Balance -->
              <td class="text-center">${entry.balance?.quantity || 0}</td>
              <td class="text-right">${entry.balance?.unit_cost ? formatCurrency(entry.balance.unit_cost) : ''}</td>
              <td class="text-right">${entry.balance?.total_cost ? formatCurrency(entry.balance.total_cost) : ''}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div style="text-align: center; margin-top: 30px;" class="no-print">
        <button onclick="window.print()" style="padding: 8px 16px; margin: 5px; font-size: 12px;">Print Ledger Card</button>
        <button onclick="window.close()" style="padding: 8px 16px; margin: 5px; font-size: 12px;">Close</button>
      </div>
    </body>
    </html>
  `)
  printWindow.document.close()
}

// Helper functions
const formatDateShort = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'numeric',
    day: 'numeric'
  })
}

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return ''
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0)
}

// Fetch items on mount
onMounted(async () => {
  try {
    const res = await $fetch('http://localhost:1337/api/items', {
      params: { populate: ['supplier', 'category'] }
    })
    items.value = res.data || []
  } catch (error) {
    console.error('Error fetching items:', error)
  }
})
</script>