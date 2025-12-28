<template>
  <div>
    <h1>Transactions</h1>

    <div class="mb-5">
      <v-btn color="blue-grey-darken-3" @click="dialog = true" prepend-icon="mdi-plus">
        New Transaction
      </v-btn>
      
      <v-btn color="green" class="ml-3" prepend-icon="mdi-chart-box" @click="viewReports">
        View Reports
      </v-btn>
      
      <v-btn color="blue" class="ml-3" prepend-icon="mdi-package-variant" to="/item">
        Manage Items
      </v-btn>
      
      <v-btn color="orange" class="ml-3" prepend-icon="mdi-printer" @click="openMultiIssuanceDialog">
        Bulk Issuance
      </v-btn>
      
      <v-btn color="purple" class="ml-3" prepend-icon="mdi-file-document-multiple" @click="openDailyRequisitionDialog">
        Daily Requisition
      </v-btn>
      
      <v-btn color="teal" class="ml-3" prepend-icon="mdi-card-account-details" @click="openLedgerCardDialog">
        Ledger Card
      </v-btn>
    </div>

    <!-- SEARCH BAR -->
    <v-card class="mb-4">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="searchText"
              label="Search Transactions"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              clearable
            ></v-text-field>
          </v-col>
          
          <v-col cols="12" md="3">
            <v-select
              v-model="filterType"
              label="Filter by Type"
              :items="['All', 'Issued', 'Delivered']"
              variant="outlined"
              density="compact"
              clearable
            ></v-select>
          </v-col>
          
          <v-col cols="12" md="3">
            <v-select
              v-model="filterItem"
              label="Filter by Item"
              :items="items"
              item-title="name"
              item-value="documentId"
              variant="outlined"
              density="compact"
              clearable
            ></v-select>
          </v-col>
          
          <v-col cols="12" md="2" class="d-flex align-center">
            <v-btn 
              color="primary" 
              variant="tonal" 
              @click="resetFilters"
              prepend-icon="mdi-refresh"
            >
              Reset
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- SINGLE TRANSACTION DIALOG -->
    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-toolbar color="blue-grey-darken-3">
          <v-toolbar-title>New Transaction</v-toolbar-title>
          <v-btn icon @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text class="pt-4">
          <v-form ref="singleForm">
            <!-- Item Selection -->
            <v-select
              label="Select Item"
              :items="items"
              item-title="name"
              item-value="documentId"
              v-model="singleTransaction.item"
              required
              :loading="loadingItems"
              :disabled="loadingItems"
              class="mb-3"
              @update:modelValue="onItemSelect"
              variant="outlined"
            ></v-select>

            <!-- Item Details Card -->
            <v-card v-if="selectedItem" class="mb-4" variant="outlined">
              <v-card-text class="pa-3">
                <div class="d-flex align-center justify-space-between">
                  <div>
                    <div class="text-subtitle-2 font-weight-bold">{{ selectedItem.name }}</div>
                    <div class="text-caption text-medium-emphasis">
                      <v-icon size="small" class="mr-1">mdi-warehouse</v-icon>
                      Current Stock: 
                      <span :class="{'text-red': selectedItem.quantity <= 5}">
                        {{ selectedItem.quantity }} {{ selectedItem.unit || 'pcs' }}
                      </span>
                    </div>
                    <div class="text-caption text-medium-emphasis mt-1" v-if="selectedItem.supplier">
                      <v-icon size="small" class="mr-1">mdi-account-group</v-icon>
                      Supplier: {{ selectedItem.supplier.name }}
                    </div>
                    <div class="text-caption text-medium-emphasis mt-1" v-if="selectedItem.unit_price">
                      <v-icon size="small" class="mr-1">mdi-cash</v-icon>
                      Unit Price: {{ formatCurrency(selectedItem.unit_price) }}
                    </div>
                  </div>
                </div>
              </v-card-text>
            </v-card>

            <!-- Transaction Type -->
            <v-select
              label="Transaction Type"
              :items="['Issued', 'Delivered']"
              v-model="singleTransaction.type"
              required
              class="mb-3"
              @update:modelValue="clearRecipient"
              variant="outlined"
            ></v-select>

            <!-- Employee - Only show for Issued -->
            <v-select
              v-if="singleTransaction.type === 'Issued'"
              label="Issued To (Employee)"
              :items="employees"
              item-title="fullName"
              item-value="documentId"
              v-model="singleTransaction.employee"
              required
              :loading="loadingEmployees"
              :disabled="loadingEmployees"
              class="mb-3"
              variant="outlined"
            ></v-select>

            <!-- Supplier - Only show for Delivered -->
            <v-select
              v-if="singleTransaction.type === 'Delivered'"
              label="Delivered By (Supplier)"
              :items="suppliers"
              item-title="name"
              item-value="documentId"
              v-model="singleTransaction.supplier"
              required
              :loading="loadingSuppliers"
              :disabled="loadingSuppliers"
              class="mb-3"
              variant="outlined"
            ></v-select>

            <!-- Quantity with Stock Info -->
            <div class="mb-3">
              <div class="d-flex justify-space-between align-center mb-1">
                <label class="text-caption font-weight-medium">Quantity</label>
                <div v-if="selectedItem" class="text-caption">
                  <span :class="{'text-red font-weight-bold': selectedItem.quantity <= 5}">
                    Available: {{ selectedItem.quantity }} {{ selectedItem.unit || 'pcs' }}
                  </span>
                </div>
              </div>
              <v-text-field
                type="number"
                v-model.number="singleTransaction.quantity"
                required
                :rules="quantityRulesArray"
                density="compact"
                variant="outlined"
                :min="1"
                :max="singleTransaction.type === 'Issued' ? selectedItem?.quantity || 0 : undefined"
                :suffix="selectedItem?.unit || 'pcs'"
                @input="validateQuantity"
                hide-details="auto"
              ></v-text-field>
              
              <!-- Quantity Helper Text -->
              <div v-if="quantityError" class="text-caption text-red mt-1">
                <v-icon size="small" class="mr-1">mdi-alert</v-icon>
                {{ quantityError }}
              </div>
              
              <!-- Price Calculation -->
              <div v-if="selectedItem && selectedItem.unit_price && singleTransaction.quantity > 0" class="mt-2">
                <v-chip color="green" size="small" label>
                  <v-icon size="small" class="mr-1">mdi-calculator</v-icon>
                  Total: {{ formatCurrency(selectedItem.unit_price * singleTransaction.quantity) }}
                </v-chip>
              </div>
            </div>

            <div class="d-flex justify-end">
              <v-btn @click="dialog = false" class="mr-2" variant="outlined">Cancel</v-btn>
              <v-btn 
                color="primary" 
                @click="submitSingleTransaction" 
                :loading="submitting" 
                :disabled="!isSingleFormValid"
                prepend-icon="mdi-check"
              >
                Submit Transaction
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- BULK ISSUANCE DIALOG -->
    <v-dialog v-model="bulkDialog" max-width="900">
      <v-card>
        <v-toolbar color="orange">
          <v-toolbar-title>Bulk Issuance Form</v-toolbar-title>
          <v-btn icon @click="bulkDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text class="pt-4">
          <v-form ref="bulkForm">
            <!-- Employee Selection -->
            <v-select
              label="Issued To (Employee)"
              :items="employees"
              item-title="fullName"
              item-value="documentId"
              v-model="bulkIssuance.employee"
              required
              :loading="loadingEmployees"
              :disabled="loadingEmployees"
              class="mb-4"
              variant="outlined"
            ></v-select>

            <!-- Items Table -->
            <v-card class="mb-4" variant="outlined">
              <v-card-title class="d-flex justify-space-between align-center">
                <span>Items to Issue</span>
                <v-btn color="primary" size="small" @click="addBulkItem" prepend-icon="mdi-plus">
                  Add Item
                </v-btn>
              </v-card-title>
              
              <v-table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Unit</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in bulkIssuance.items" :key="index">
                    <td>
                      <v-select
                        v-model="item.itemId"
                        :items="items"
                        item-title="name"
                        item-value="documentId"
                        density="compact"
                        variant="underlined"
                        hide-details
                        @update:modelValue="(val) => onBulkItemSelect(val, index)"
                      >
                        <template v-slot:item="{ props, item }">
                          <v-list-item v-bind="props">
                            <template v-slot:prepend>
                              <v-icon color="blue" size="small">mdi-package-variant</v-icon>
                            </template>
                            <v-list-item-title>{{ item.raw.name }}</v-list-item-title>
                            <v-list-item-subtitle>
                              Supplier: {{ item.raw.supplier?.name || 'N/A' }}
                            </v-list-item-subtitle>
                          </v-list-item>
                        </template>
                      </v-select>
                    </td>
                    <td>
                      <v-text-field
                        v-model.number="item.quantity"
                        type="number"
                        density="compact"
                        variant="underlined"
                        hide-details
                        :min="1"
                        :max="item.stock || 999"
                        @input="updateBulkItemTotal(index)"
                      ></v-text-field>
                    </td>
                    <td>{{ item.unit || 'pcs' }}</td>
                    <td>{{ item.unit_price ? formatCurrency(item.unit_price) : 'N/A' }}</td>
                    <td>{{ item.total ? formatCurrency(item.total) : 'N/A' }}</td>
                    <td>
                      <v-btn 
                        icon="mdi-delete" 
                        size="small" 
                        color="red" 
                        variant="text"
                        @click="removeBulkItem(index)"
                      ></v-btn>
                    </td>
                  </tr>
                  <tr v-if="bulkIssuance.items.length === 0">
                    <td colspan="6" class="text-center py-4 text-medium-emphasis">
                      No items added. Click "Add Item" to start.
                    </td>
                  </tr>
                </tbody>
                <tfoot v-if="bulkIssuance.items.length > 0">
                  <tr>
                    <td colspan="3"></td>
                    <td class="text-right font-weight-bold">GRAND TOTAL:</td>
                    <td class="font-weight-bold">{{ formatCurrency(bulkIssuance.total) }}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </v-table>
            </v-card>

            <div class="d-flex justify-space-between align-center">
              <div>
                <v-chip color="blue" size="small" label class="mr-2">
                  Items: {{ bulkIssuance.items.length }}
                </v-chip>
                <v-chip color="green" size="small" label>
                  Total: {{ formatCurrency(bulkIssuance.total) }}
                </v-chip>
              </div>
              
              <div class="d-flex">
                <v-btn @click="bulkDialog = false" class="mr-2" variant="outlined">Cancel</v-btn>
                <v-btn 
                  color="orange" 
                  @click="submitBulkIssuance" 
                  :loading="submittingBulk"
                  :disabled="!isBulkFormValid"
                  prepend-icon="mdi-check"
                >
                  Submit Bulk Issuance
                </v-btn>
                <v-btn 
                  color="green" 
                  @click="printBulkIssuanceForm" 
                  :loading="printingBulk"
                  :disabled="!isBulkFormValid"
                  prepend-icon="mdi-printer"
                  class="ml-2"
                >
                  Print Form
                </v-btn>
              </div>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- DAILY REQUISITION DIALOG - FIXED -->
    <v-dialog v-model="dailyRequisitionDialog" max-width="800">
      <v-card>
        <v-toolbar color="purple">
          <v-toolbar-title>Generate Daily Requisition</v-toolbar-title>
          <v-btn icon @click="dailyRequisitionDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text class="pt-4">
          <v-form>
            <v-row>
              <v-col cols="12" md="6">
                <v-select
                  v-model="requisitionFilters.employee"
                  label="Employee"
                  :items="employees"
                  item-title="fullName"
                  item-value="id"
                  clearable
                  variant="outlined"
                  class="mb-3"
                ></v-select>
              </v-col>
              
              <v-col cols="12" md="6">
                <v-select
                  v-model="requisitionFilters.supplier"
                  label="Supplier"
                  :items="suppliers"
                  item-title="name"
                  item-value="id"
                  clearable
                  variant="outlined"
                  class="mb-3"
                ></v-select>
              </v-col>
              
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="requisitionFilters.date"
                  label="Date"
                  type="date"
                  variant="outlined"
                  class="mb-3"
                  :max="new Date().toISOString().split('T')[0]"
                ></v-text-field>
              </v-col>
              
              <v-col cols="12" md="6" class="d-flex align-end">
                <v-btn 
                  color="purple" 
                  @click="searchRequisitions" 
                  :loading="searchingRequisitions"
                  block
                  prepend-icon="mdi-magnify"
                >
                  Search Issuances
                </v-btn>
              </v-col>
            </v-row>

            <!-- Search Results -->
            <div v-if="requisitionResults.length > 0">
              <v-alert type="info" class="mb-4">
                Found {{ requisitionResults.length }} issuances matching your criteria.
                Total Amount: {{ formatCurrency(requisitionTotal) }}
              </v-alert>
              
              <v-table class="mb-4">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Unit</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                    <th>Supplier</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in requisitionResults" :key="index">
                    <td>{{ item.item?.name }}</td>
                    <td>{{ item.quantity }}</td>
                    <td>{{ item.item?.unit || 'pcs' }}</td>
                    <td>{{ formatCurrency(item.item?.unit_price) }}</td>
                    <td>{{ formatCurrency(item.quantity * (item.item?.unit_price || 0)) }}</td>
                    <td>{{ item.item?.supplier?.name || 'N/A' }}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="4" class="text-right font-weight-bold">TOTAL:</td>
                    <td class="font-weight-bold">{{ formatCurrency(requisitionTotal) }}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </v-table>
              
              <div class="d-flex justify-end">
                <v-btn 
                  color="green" 
                  @click="printDailyRequisition" 
                  prepend-icon="mdi-printer"
                  :disabled="requisitionResults.length === 0"
                >
                  Print Requisition Form
                </v-btn>
              </div>
            </div>
            
            <div v-else-if="searched">
              <v-alert type="warning">
                No issuances found matching your criteria. Try different filters.
              </v-alert>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- SUPPLIER LEDGER CARD DIALOG -->
    <v-dialog v-model="ledgerCardDialog" max-width="1000">
      <v-card>
        <v-toolbar color="teal">
          <v-toolbar-title>Supplies Ledger Card</v-toolbar-title>
          <v-btn icon @click="ledgerCardDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text class="pt-4">
          <v-form>
            <v-row>
              <v-col cols="12" md="6">
                <v-select
                  v-model="ledgerFilters.item"
                  label="Select Item"
                  :items="items"
                  item-title="name"
                  item-value="documentId"
                  required
                  variant="outlined"
                  class="mb-3"
                  @update:modelValue="onLedgerItemSelect"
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
                  :disabled="!ledgerFilters.item"
                  block
                  prepend-icon="mdi-file-chart"
                >
                  Generate Ledger Card
                </v-btn>
              </v-col>
            </v-row>

            <!-- Ledger Results -->
            <div v-if="ledgerData.length > 0 && selectedLedgerItem">
              <v-alert type="info" class="mb-4">
                <div class="d-flex justify-space-between">
                  <div>
                    <strong>Item:</strong> {{ selectedLedgerItem.name }}<br>
                    <strong>Description:</strong> {{ selectedLedgerItem.description || 'N/A' }}<br>
                    <strong>Unit:</strong> {{ selectedLedgerItem.unit || 'pcs' }}
                  </div>
                  <div>
                    <strong>Current Stock:</strong> {{ selectedLedgerItem.quantity }} {{ selectedLedgerItem.unit || 'pcs' }}<br>
                    <strong>Unit Price:</strong> {{ formatCurrency(selectedLedgerItem.unit_price) }}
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
            
            <div v-else-if="generatingLedger && !selectedLedgerItem">
              <v-alert type="info">
                Select an item and click "Generate Ledger Card" to view ledger history.
              </v-alert>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- TRANSACTION TABLE -->
    <v-card>
      <v-toolbar color="blue-grey-lighten-5">
        <v-toolbar-title>
          Transaction History
          <span class="text-caption text-medium-emphasis ml-2">
            ({{ filteredTransactions.length }} records)
          </span>
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn 
          icon 
          @click="fetchData" 
          :loading="loadingTransactions"
          color="primary"
        >
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-toolbar>

      <v-data-table 
        :items="filteredTransactions" 
        :headers="headers" 
        :loading="loadingTransactions"
      >
        <template v-slot:item.type="{ item }">
          <v-chip :color="item.type === 'Issued' ? 'red' : 'green'" dark size="small">
            {{ item.type }}
          </v-chip>
        </template>
        
        <template v-slot:item.item="{ item }">
          <div class="d-flex align-center">
            <v-icon color="blue" size="small" class="mr-2">mdi-package-variant</v-icon>
            <div>
              <div class="font-weight-medium">{{ item.item?.name || 'N/A' }}</div>
              <div class="text-caption text-medium-emphasis" v-if="item.item?.supplier">
                Supplier: {{ item.item.supplier.name }}
              </div>
            </div>
          </div>
        </template>
        
        <template v-slot:item.recipient="{ item }">
          <span v-if="item.type === 'Issued' && item.employee">
            <v-icon color="blue" size="small" class="mr-1">mdi-account-tie</v-icon>
            {{ item.employee.firstName }} {{ item.employee.lastName }}
          </span>
          <span v-else-if="item.type === 'Delivered' && item.supplier">
            <v-icon color="orange" size="small" class="mr-1">mdi-truck-delivery</v-icon>
            {{ item.supplier.name }}
          </span>
          <span v-else class="text-medium-emphasis">N/A</span>
        </template>
        
        <template v-slot:item.quantity="{ item }">
          <div class="d-flex align-center">
            <v-icon 
              :color="item.type === 'Issued' ? 'red' : 'green'" 
              size="small" 
              class="mr-2"
            >
              {{ item.type === 'Issued' ? 'mdi-arrow-up' : 'mdi-arrow-down' }}
            </v-icon>
            <div>
              <div class="font-weight-medium">
                {{ item.quantity }} {{ item.item?.unit || '' }}
              </div>
            </div>
          </div>
        </template>
        
        <template v-slot:item.createdAt="{ item }">
          <div>
            <div>{{ formatDate(item.createdAt) }}</div>
            <div class="text-caption text-medium-emphasis">
              {{ formatTime(item.createdAt) }}
            </div>
          </div>
        </template>
        
        <template v-slot:item.actions="{ item }">
          <v-btn 
            icon="mdi-eye" 
            size="small" 
            color="primary" 
            variant="text"
            @click="viewTransactionDetails(item)"
            class="mr-1"
          ></v-btn>
          
          <v-btn 
            v-if="item.type === 'Issued'"
            icon="mdi-printer" 
            size="small" 
            color="green" 
            variant="text"
            @click="printSingleIssuanceForm(item)"
            class="mr-1"
            title="Print Issuance Form"
          ></v-btn>
          
          <v-btn 
            icon="mdi-delete" 
            size="small" 
            color="red" 
            variant="text"
            @click="deleteTransaction(item)"
            title="Delete Transaction"
          ></v-btn>
        </template>
      </v-data-table>
    </v-card>

    <!-- SNACKBAR -->
    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="3000">
      <div class="d-flex align-center">
        <v-icon class="mr-2">{{ snackbarIcon }}</v-icon>
        {{ snackbarText }}
      </div>
      <template v-slot:actions>
        <v-btn icon @click="snackbar = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup>
const transactions = ref([])
const items = ref([])
const employees = ref([])
const suppliers = ref([])
const selectedItem = ref(null)
const dialog = ref(false)
const bulkDialog = ref(false)
const dailyRequisitionDialog = ref(false)
const ledgerCardDialog = ref(false)
const loadingItems = ref(false)
const loadingEmployees = ref(false)
const loadingSuppliers = ref(false)
const loadingTransactions = ref(false)
const submitting = ref(false)
const submittingBulk = ref(false)
const printingBulk = ref(false)
const searchingRequisitions = ref(false)
const generatingLedger = ref(false)
const snackbar = ref(false)
const snackbarColor = ref('')
const snackbarText = ref('')
const quantityError = ref('')
const searchText = ref('')
const filterType = ref('All')
const filterItem = ref(null)
const searched = ref(false)

// Single transaction
const singleTransaction = ref({ 
  item: null, 
  type: 'Issued', 
  employee: null,
  supplier: null,
  quantity: 1
})

// Bulk issuance
const bulkIssuance = ref({
  employee: null,
  items: [],
  total: 0
})

// Daily requisition filters - FIXED
const requisitionFilters = ref({
  employee: null,
  supplier: null,
  date: new Date().toISOString().split('T')[0]
})

const requisitionResults = ref([])

// Ledger card filters
const ledgerFilters = ref({
  item: null
})

const selectedLedgerItem = ref(null)
const ledgerData = ref([])

const headers = [
  { title: 'Item', key: 'item', width: '250px' },
  { title: 'Type', key: 'type', width: '100px' },
  { title: 'Recipient/Supplier', key: 'recipient', width: '200px' },
  { title: 'Quantity', key: 'quantity', width: '120px' },
  { title: 'Date & Time', key: 'createdAt', width: '150px' },
  { title: 'Actions', key: 'actions', width: '120px', sortable: false },
]

// Form validation rules
const quantityRulesArray = [
  (value) => {
    if (!value || value <= 0) return 'Quantity must be greater than 0'
    return true
  },
  (value) => {
    if (!selectedItem.value) return 'Please select an item'
    
    if (singleTransaction.value.type === 'Issued') {
      if (value > selectedItem.value.quantity) {
        return `Cannot issue more than available stock (${selectedItem.value.quantity})`
      }
    }
    return true
  }
]

// Form validation computed
const isSingleFormValid = computed(() => {
  if (!singleTransaction.value.item || !singleTransaction.value.quantity) return false
  if (singleTransaction.value.quantity <= 0) return false
  
  if (singleTransaction.value.type === 'Issued' && !singleTransaction.value.employee) return false
  if (singleTransaction.value.type === 'Delivered' && !singleTransaction.value.supplier) return false
  
  if (singleTransaction.value.type === 'Issued' && selectedItem.value) {
    if (singleTransaction.value.quantity > selectedItem.value.quantity) return false
  }
  
  return true
})

const isBulkFormValid = computed(() => {
  if (!bulkIssuance.value.employee) return false
  if (bulkIssuance.value.items.length === 0) return false
  
  for (const item of bulkIssuance.value.items) {
    if (!item.itemId || !item.quantity || item.quantity <= 0) return false
    if (item.quantity > item.stock) return false
  }
  
  return true
})

// Filtered transactions
const filteredTransactions = computed(() => {
  let filtered = [...transactions.value]
  
  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    filtered = filtered.filter(t => 
      t.item?.name?.toLowerCase().includes(search) ||
      t.employee?.firstName?.toLowerCase().includes(search) ||
      t.employee?.lastName?.toLowerCase().includes(search) ||
      t.supplier?.name?.toLowerCase().includes(search) ||
      t.type?.toLowerCase().includes(search)
    )
  }
  
  if (filterType.value && filterType.value !== 'All') {
    filtered = filtered.filter(t => t.type === filterType.value)
  }
  
  if (filterItem.value) {
    filtered = filtered.filter(t => t.item?.id === filterItem.value)
  }
  
  return filtered
})

// Requisition total
const requisitionTotal = computed(() => {
  return requisitionResults.value.reduce((sum, item) => {
    return sum + (item.quantity * (item.item?.unit_price || 0))
  }, 0)
})

// Snackbar icon based on color
const snackbarIcon = computed(() => {
  if (snackbarColor.value === 'success') return 'mdi-check-circle'
  if (snackbarColor.value === 'error') return 'mdi-alert-circle'
  if (snackbarColor.value === 'warning') return 'mdi-alert'
  return 'mdi-information'
})

// Navigation
const viewReports = () => {
  navigateTo('/reports')
}

const openMultiIssuanceDialog = () => {
  bulkDialog.value = true
  bulkIssuance.value = {
    employee: null,
    items: [],
    total: 0
  }
}

const openDailyRequisitionDialog = () => {
  dailyRequisitionDialog.value = true
  requisitionResults.value = []
  searched.value = false
  requisitionFilters.value = {
    employee: null,
    supplier: null,
    date: new Date().toISOString().split('T')[0]
  }
}

const openLedgerCardDialog = () => {
  ledgerCardDialog.value = true
  ledgerData.value = []
  selectedLedgerItem.value = null
  ledgerFilters.value = { item: null }
}

// When item is selected (single)
const onItemSelect = (itemId) => {
  selectedItem.value = items.value.find(item => item.documentId === itemId)
  validateQuantity()
}

// When ledger item is selected
const onLedgerItemSelect = (itemId) => {
  selectedLedgerItem.value = items.value.find(item => item.documentId === itemId)
}

// When bulk item is selected
const onBulkItemSelect = (itemId, index) => {
  const item = items.value.find(item => item.documentId === itemId)
  if (item) {
    bulkIssuance.value.items[index] = {
      ...bulkIssuance.value.items[index],
      itemId: item.documentId,
      name: item.name,
      unit: item.unit || 'pcs',
      unit_price: item.unit_price || 0,
      stock: item.quantity || 0,
      supplier: item.supplier,
      total: 0
    }
    updateBulkItemTotal(index)
  }
}

// Update bulk item total
const updateBulkItemTotal = (index) => {
  const item = bulkIssuance.value.items[index]
  if (item && item.quantity && item.unit_price) {
    item.total = item.quantity * item.unit_price
    bulkIssuance.value.total = bulkIssuance.value.items.reduce((sum, item) => sum + (item.total || 0), 0)
  }
}

// Add bulk item
const addBulkItem = () => {
  bulkIssuance.value.items.push({
    itemId: null,
    name: '',
    quantity: 1,
    unit: '',
    unit_price: 0,
    stock: 0,
    supplier: null,
    total: 0
  })
}

// Remove bulk item
const removeBulkItem = (index) => {
  bulkIssuance.value.items.splice(index, 1)
  bulkIssuance.value.total = bulkIssuance.value.items.reduce((sum, item) => sum + (item.total || 0), 0)
}

// Clear recipient when type changes
const clearRecipient = () => {
  singleTransaction.value.employee = null
  singleTransaction.value.supplier = null
  validateQuantity()
}

// Validate quantity input
const validateQuantity = () => {
  for (const rule of quantityRulesArray) {
    const result = rule(singleTransaction.value.quantity)
    if (typeof result === 'string') {
      quantityError.value = result
      return
    }
  }
  quantityError.value = ''
}

// View transaction details
const viewTransactionDetails = (transaction) => {
  alert(`Transaction Details:\n\n` +
        `Item: ${transaction.item?.name}\n` +
        `Type: ${transaction.type}\n` +
        `Quantity: ${transaction.quantity} ${transaction.item?.unit || 'pcs'}\n` +
        `Date: ${formatDate(transaction.createdAt)} ${formatTime(transaction.createdAt)}`
  )
}

// Print single issuance form
const printSingleIssuanceForm = async (transaction) => {
  try {
    const employee = employees.value.find(e => e.documentId === transaction.employee?.id)
    const item = items.value.find(i => i.documentId === transaction.item?.id)
    
    const issuanceData = {
      items: [{
        name: item?.name || transaction.item?.name,
        quantity: transaction.quantity,
        unit: item?.unit || transaction.item?.unit || 'pcs',
        unit_price: item?.unit_price || 0,
        total: transaction.quantity * (item?.unit_price || 0),
        supplier: item?.supplier
      }],
      supplier: item?.supplier?.name || transaction.item?.supplier?.name || 'N/A',
      total: transaction.quantity * (item?.unit_price || 0),
      requested_by: employee ? `${employee.firstName} ${employee.lastName}` : 'N/A',
      requester_position: employee?.department || 'Employee',
      request_date: new Date(transaction.createdAt).toISOString().split('T')[0],
      approved_by: 'JINGLE M. MARAY, MD, MHM, MBA, FPCHA',
      approver_position: 'Chief of Hospital II',
      approve_date: new Date().toISOString().split('T')[0],
      issued_by: 'PHILIP NERI D. MALIG JR.',
      issuer_position: 'Administrative Assistant II',
      issue_date: new Date(transaction.createdAt).toISOString().split('T')[0],
      received_by: employee ? `${employee.firstName} ${employee.lastName}` : 'N/A',
      receiver_position: 'End-User',
      receive_date: new Date(transaction.createdAt).toISOString().split('T')[0]
    }
    
    printIssuanceForm(issuanceData, false)
    
  } catch (error) {
    console.error('Error generating issuance form:', error)
    showSnackbar('error', 'Failed to generate issuance form')
  }
}

// Print bulk issuance form
const printBulkIssuanceForm = async () => {
  if (!isBulkFormValid.value) {
    showSnackbar('error', 'Please fill all required fields correctly')
    return
  }
  
  printingBulk.value = true
  
  try {
    const employee = employees.value.find(e => e.documentId === bulkIssuance.value.employee)
    if (!employee) throw new Error('Employee not found')
    
    const today = new Date().toISOString().split('T')[0]
    
    const issuanceData = {
      items: bulkIssuance.value.items.map(item => {
        const itemObj = items.value.find(i => i.documentId === item.itemId)
        return {
          name: itemObj?.name || item.name,
          quantity: item.quantity,
          unit: item.unit || 'pcs',
          unit_price: item.unit_price || 0,
          total: item.total || 0,
          supplier: itemObj?.supplier
        }
      }),
      supplier: 'Multiple Suppliers',
      total: bulkIssuance.value.total,
      requested_by: `${employee.firstName} ${employee.lastName}`,
      requester_position: employee.department || 'Employee',
      request_date: today,
      approved_by: 'JINGLE M. MARAY, MD, MHM, MBA, FPCHA',
      approver_position: 'Chief of Hospital II',
      approve_date: today,
      issued_by: 'PHILIP NERI D. MALIG JR.',
      issuer_position: 'Administrative Assistant II',
      issue_date: today,
      received_by: `${employee.firstName} ${employee.lastName}`,
      receiver_position: 'End-User',
      receive_date: today
    }
    
    printIssuanceForm(issuanceData, false)
    
  } catch (error) {
    console.error('Error printing bulk issuance form:', error)
    showSnackbar('error', 'Failed to print issuance form')
  } finally {
    printingBulk.value = false
  }
}

// Print issuance form (with prices and totals)
const printIssuanceForm = (issuanceData, autoPrint = false) => {
  // Group items by supplier
  const itemsBySupplier = {}
  issuanceData.items.forEach(item => {
    const supplierName = item.supplier?.name || 'General Supplies'
    if (!itemsBySupplier[supplierName]) {
      itemsBySupplier[supplierName] = []
    }
    itemsBySupplier[supplierName].push(item)
  })
  
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Requisition Form</title>
      <style>
        body { 
          font-family: 'Arial', sans-serif; 
          margin: 20px; 
          line-height: 1.4;
          font-size: 12px;
        }
        .header { 
          text-align: center; 
          margin-bottom: 30px; 
          border-bottom: 2px solid #000;
          padding-bottom: 20px;
        }
        .hospital-name { 
          font-size: 22px; 
          font-weight: bold; 
          margin-bottom: 5px;
        }
        .hospital-address { 
          font-size: 13px; 
          margin: 5px 0; 
        }
        .form-title { 
          font-size: 16px; 
          font-weight: bold; 
          margin: 20px 0 10px 0;
          text-align: center;
        }
        .to-section { 
          margin: 20px 0; 
        }
        .consignment-title {
          font-size: 14px;
          font-weight: bold;
          margin: 15px 0 5px 0;
          border-bottom: 1px solid #000;
          padding-bottom: 5px;
        }
        .item-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 10px 0 20px 0;
          font-size: 11px;
        }
        .item-table th, .item-table td { 
          border: 1px solid #000; 
          padding: 5px; 
          text-align: left; 
        }
        .item-table th { 
          background-color: #f0f0f0; 
          font-weight: bold;
        }
        .signature-section { 
          margin-top: 40px; 
        }
        .signature-row { 
          display: flex; 
          justify-content: space-between; 
          margin-top: 20px; 
        }
        .signature-box { 
          width: 48%; 
        }
        .signature-line { 
          border-top: 1px solid #000; 
          margin-top: 50px; 
          width: 200px;
        }
        .total-row { 
          font-weight: bold; 
          background-color: #f5f5f5;
        }
        .supplier-section { 
          margin: 20px 0 5px 0; 
          font-weight: bold;
          font-size: 13px;
        }
        .grand-total {
          font-weight: bold;
          font-size: 13px;
          text-align: right;
          margin-top: 15px;
          padding-top: 10px;
          border-top: 2px solid #000;
        }
        .note-section {
          margin-top: 20px;
          font-style: italic;
          border-top: 1px dashed #666;
          padding-top: 10px;
          font-size: 10px;
        }
        @media print {
          body { margin: 10mm; }
          .no-print { display: none; }
          .item-table { font-size: 10px; }
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="hospital-name">RICARDO P. RODRIGUEZ MEMORIAL HOSPITAL</div>
        <div class="hospital-address">Bulaon Resettlement Site, CSFP</div>
      </div>
      
      <div class="to-section">
        <div><strong>Sir/Madam:</strong></div>
        <div>Please furnish the following supplies/equipment</div>
      </div>
      
      <div class="form-title">REQUISITION AS I NEED</div>
      
      <div class="form-title">CONSIGNMENT</div>
      
      ${Object.entries(itemsBySupplier).map(([supplierName, supplierItems]) => `
        <div class="supplier-section">SUPPLIER: ${supplierName}</div>
        <table class="item-table">
          <thead>
            <tr>
              <th width="15%">QUANTITY</th>
              <th width="10%">UNIT</th>
              <th width="40%">ARTICLES</th>
              <th width="15%">UNIT COST</th>
              <th width="20%">TOTAL COST</th>
            </tr>
          </thead>
          <tbody>
            ${supplierItems.map(item => `
              <tr>
                <td>${item.quantity}</td>
                <td>${item.unit}</td>
                <td>${item.name}</td>
                <td class="text-right">${formatCurrency(item.unit_price)}</td>
                <td class="text-right">${formatCurrency(item.total)}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="4" class="text-right">SUPPLIER TOTAL:</td>
              <td class="text-right">${formatCurrency(supplierItems.reduce((sum, item) => sum + item.total, 0))}</td>
            </tr>
          </tbody>
        </table>
      `).join('')}
      
      <div class="grand-total">
        GRAND TOTAL: ${formatCurrency(issuanceData.total)}
      </div>
      
      <div class="note-section">
        NOTE: I hereby certify that the supplies requisition above are necessary and will be used solely for the purpose stated.
      </div>
      
      <div class="signature-section">
        <div class="signature-row">
          <div class="signature-box">
            <div><strong>Requested by:</strong></div>
            <div style="margin-top: 15px; height: 60px;">${issuanceData.requested_by}</div>
            <div>${issuanceData.requester_position}</div>
            <div class="signature-line"></div>
            <div style="margin-top: 5px;">Date: ${issuanceData.request_date}</div>
          </div>
          
          <div class="signature-box">
            <div><strong>Approved by:</strong></div>
            <div style="margin-top: 15px; height: 60px;">${issuanceData.approved_by}</div>
            <div>${issuanceData.approver_position}</div>
            <div class="signature-line"></div>
            <div style="margin-top: 5px;">Date: ${issuanceData.approve_date}</div>
          </div>
        </div>
        
        <div class="signature-row" style="margin-top: 40px;">
          <div class="signature-box">
            <div><strong>Issued by:</strong></div>
            <div style="margin-top: 15px; height: 60px;">${issuanceData.issued_by}</div>
            <div>${issuanceData.issuer_position}</div>
            <div class="signature-line"></div>
            <div style="margin-top: 5px;">Date: ${issuanceData.issue_date}</div>
          </div>
          
          <div class="signature-box">
            <div><strong>Received by:</strong></div>
            <div style="margin-top: 15px; height: 60px;">${issuanceData.received_by}</div>
            <div>${issuanceData.receiver_position}</div>
            <div class="signature-line"></div>
            <div style="margin-top: 5px;">Date: ${issuanceData.receive_date}</div>
          </div>
        </div>
      </div>
      
      <div style="text-align: center; margin-top: 30px;" class="no-print">
        <button onclick="window.print()" style="padding: 10px 20px; margin: 5px; font-size: 14px;">Print Form</button>
        <button onclick="window.close()" style="padding: 10px 20px; margin: 5px; font-size: 14px;">Close</button>
      </div>
      
      <script>
        window.onload = function() {
          ${autoPrint ? 'setTimeout(() => { window.print(); }, 500);' : ''}
        }
      <\/script>
    </body>
    </html>
  `)
  printWindow.document.close()
}

// Search requisitions by date, employee, and supplier - FIXED
const searchRequisitions = async () => {
  searchingRequisitions.value = true
  requisitionResults.value = []
  searched.value = true
  
  try {
    // Fetch all issued transactions first
    const params = {
      populate: ['item.supplier', 'employee', 'supplier'],
      filters: {
        type: 'Issued'
      }
    }
    
    const response = await $fetch('http://localhost:1337/api/transactions', { params })
    
    let results = response.data || []
    
    // Filter by date
    if (requisitionFilters.value.date) {
      const filterDate = new Date(requisitionFilters.value.date)
      const filterDateStr = filterDate.toISOString().split('T')[0]
      
      results = results.filter(t => {
        const transDate = new Date(t.createdAt)
        const transDateStr = transDate.toISOString().split('T')[0]
        return transDateStr === filterDateStr
      })
    }
    
    // Filter by employee
    if (requisitionFilters.value.employee) {
      results = results.filter(t => t.employee?.id === requisitionFilters.value.employee)
    }
    
    // Filter by supplier
    if (requisitionFilters.value.supplier) {
      results = results.filter(t => t.item?.supplier?.id === requisitionFilters.value.supplier)
    }
    
    requisitionResults.value = results
    
  } catch (error) {
    console.error('Error searching requisitions:', error)
    showSnackbar('error', 'Failed to search requisitions')
  } finally {
    searchingRequisitions.value = false
  }
}

// Print daily requisition
const printDailyRequisition = () => {
  if (requisitionResults.value.length === 0) {
    showSnackbar('warning', 'No items to print')
    return
  }
  
  const employee = employees.value.find(e => e.id === requisitionFilters.value.employee)
  const supplier = suppliers.value.find(s => s.id === requisitionFilters.value.supplier)
  
  const issuanceData = {
    items: requisitionResults.value.map(t => ({
      name: t.item?.name,
      quantity: t.quantity,
      unit: t.item?.unit || 'pcs',
      unit_price: t.item?.unit_price || 0,
      total: t.quantity * (t.item?.unit_price || 0),
      supplier: t.item?.supplier
    })),
    supplier: supplier?.name || 'Multiple Suppliers',
    total: requisitionTotal.value,
    requested_by: employee ? `${employee.firstName} ${employee.lastName}` : 'Various Employees',
    requester_position: employee?.department || 'Employee',
    request_date: requisitionFilters.value.date,
    approved_by: 'JINGLE M. MARAY, MD, MHM, MBA, FPCHA',
    approver_position: 'Chief of Hospital II',
    approve_date: new Date().toISOString().split('T')[0],
    issued_by: 'PHILIP NERI D. MALIG JR.',
    issuer_position: 'Administrative Assistant II',
    issue_date: requisitionFilters.value.date,
    received_by: employee ? `${employee.firstName} ${employee.lastName}` : 'End-Users',
    receiver_position: 'End-User',
    receive_date: requisitionFilters.value.date
  }
  
  printIssuanceForm(issuanceData, false)
}

// Generate ledger card
const generateLedgerCard = async () => {
  if (!ledgerFilters.value.item) {
    showSnackbar('error', 'Please select an item')
    return
  }
  
  generatingLedger.value = true
  ledgerData.value = []
  
  try {
    // Get all transactions for this item
    const params = {
      populate: ['item.supplier', 'employee', 'supplier'],
      filters: {
        item: ledgerFilters.value.item
      },
      sort: 'createdAt:asc'
    }
    
    const response = await $fetch('http://localhost:1337/api/transactions', { params })
    const itemTransactions = response.data || []
    
    let runningBalance = 0
    let runningQuantity = 0
    let runningUnitCost = selectedLedgerItem.value?.unit_price || 0
    
    // Process transactions into ledger entries
    for (const trans of itemTransactions) {
      const transDate = new Date(trans.createdAt)
      const dateStr = formatDateShort(trans.createdAt)
      
      if (trans.type === 'Delivered') {
        // Receipt
        const receiptQty = trans.quantity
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
        
        runningUnitCost = runningBalance / runningQuantity
      } 
      else if (trans.type === 'Issued') {
        // Issue
        const issueQty = trans.quantity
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
    
  } catch (error) {
    console.error('Error generating ledger card:', error)
    showSnackbar('error', 'Failed to generate ledger card')
  } finally {
    generatingLedger.value = false
  }
}

// Print ledger card
const printLedgerCard = () => {
  if (!selectedLedgerItem.value || ledgerData.value.length === 0) {
    showSnackbar('warning', 'No ledger data to print')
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
          <div><strong>Item:</strong> ${selectedLedgerItem.value.name}</div>
          <div><strong>Stock No.:</strong> ${selectedLedgerItem.value.serial_number || 'N/A'}</div>
        </div>
        <div class="item-info-row">
          <div><strong>Description:</strong> ${selectedLedgerItem.value.description || 'N/A'}</div>
          <div><strong>Re-order Point:</strong> 10 ${selectedLedgerItem.value.unit || 'pcs'}</div>
        </div>
        <div class="item-info-row">
          <div><strong>Unit:</strong> ${selectedLedgerItem.value.unit || 'pcs'}</div>
          <div><strong>Current Stock:</strong> ${selectedLedgerItem.value.quantity} ${selectedLedgerItem.value.unit || 'pcs'}</div>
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

// Reset filters
const resetFilters = () => {
  searchText.value = ''
  filterType.value = 'All'
  filterItem.value = null
}

// GET initial data
const fetchData = async () => {
  loadingItems.value = true
  loadingEmployees.value = true
  loadingSuppliers.value = true
  loadingTransactions.value = true
  
  try {
    const [itemsRes, employeesRes, suppliersRes, transactionsRes] = await Promise.all([
      $fetch('http://localhost:1337/api/items', {
        params: { populate: ['supplier', 'category'] }
      }).catch(err => ({ data: [] })),
      
      $fetch('http://localhost:1337/api/employees').catch(err => ({ data: [] })),
      
      $fetch('http://localhost:1337/api/suppliers').catch(err => ({ data: [] })),
      
      $fetch('http://localhost:1337/api/transactions', {
        params: { populate: ['item.supplier', 'employee', 'supplier'] }
      }).catch(err => ({ data: [] }))
    ])
    
    items.value = itemsRes.data || []
    employees.value = (employeesRes.data || []).map(e => ({
      ...e,
      fullName: `${e.firstName} ${e.lastName}`,
      id: e.documentId // Add id field for compatibility
    }))
    suppliers.value = (suppliersRes.data || []).map(s => ({
      ...s,
      id: s.documentId // Add id field for compatibility
    }))
    transactions.value = transactionsRes.data || []
    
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

// SUBMIT SINGLE TRANSACTION
const submitSingleTransaction = async () => {
  if (!isSingleFormValid.value) {
    showSnackbar('error', 'Please fill all required fields correctly')
    return
  }
  
  submitting.value = true
  
  try {
    const selectedItemObj = items.value.find(i => i.documentId === singleTransaction.value.item)
    if (!selectedItemObj) throw new Error('Item not found')
    
    const payload = {
      data: {
        item: singleTransaction.value.item,
        type: singleTransaction.value.type,
        quantity: parseInt(singleTransaction.value.quantity),
        employee: singleTransaction.value.type === 'Issued' ? singleTransaction.value.employee : null,
        supplier: singleTransaction.value.type === 'Delivered' ? singleTransaction.value.supplier : null
      }
    }
    
    await $fetch('http://localhost:1337/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    
    // Update item quantity
    const updateQuantity = async () => {
      const currentItemRes = await $fetch(`http://localhost:1337/api/items/${singleTransaction.value.item}`)
      const currentQuantity = currentItemRes.data.quantity
      
      let newQuantity = currentQuantity
      if (singleTransaction.value.type === 'Issued') {
        newQuantity = currentQuantity - parseInt(singleTransaction.value.quantity)
      } else {
        newQuantity = currentQuantity + parseInt(singleTransaction.value.quantity)
      }
      
      await $fetch(`http://localhost:1337/api/items/${singleTransaction.value.item}`, {
        method: "PUT",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: { quantity: newQuantity } })
      })
    }
    
    await updateQuantity()
    
    // Create ActivityLog
    let recipientName = ''
    if (singleTransaction.value.type === 'Issued') {
      const selectedEmployee = employees.value.find(e => e.documentId === singleTransaction.value.employee)
      recipientName = selectedEmployee ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}` : 'employee'
    } else {
      const selectedSupplier = suppliers.value.find(s => s.documentId === singleTransaction.value.supplier)
      recipientName = selectedSupplier ? selectedSupplier.name : 'supplier'
    }
    
    const activityPayload = {
      data: {
        action: `${singleTransaction.value.type} ${singleTransaction.value.quantity} ${selectedItemObj.unit || 'pcs'} of ${selectedItemObj.name} to ${recipientName}`,
        quantity: parseInt(singleTransaction.value.quantity),
        item: singleTransaction.value.item,
        date: new Date().toISOString()
      }
    }
    
    await $fetch('http://localhost:1337/api/activity-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(activityPayload)
    })
    
    // Reset form
    singleTransaction.value = { 
      item: null, 
      type: 'Issued', 
      employee: null,
      supplier: null,
      quantity: 1
    }
    selectedItem.value = null
    quantityError.value = ''
    dialog.value = false
    
    await fetchData()
    showSnackbar('success', 'Transaction created successfully!')
    
  } catch (error) {
    console.error('Error creating transaction:', error)
    showSnackbar('error', error?.data?.error?.message || error?.message || 'Failed to create transaction')
  } finally {
    submitting.value = false
  }
}

// SUBMIT BULK ISSUANCE
const submitBulkIssuance = async () => {
  if (!isBulkFormValid.value) {
    showSnackbar('error', 'Please fill all required fields correctly')
    return
  }
  
  submittingBulk.value = true
  
  try {
    const employee = employees.value.find(e => e.documentId === bulkIssuance.value.employee)
    if (!employee) throw new Error('Employee not found')
    
    const today = new Date().toISOString().split('T')[0]
    
    // Create all transactions
    for (const item of bulkIssuance.value.items) {
      const itemObj = items.value.find(i => i.documentId === item.itemId)
      if (!itemObj) continue
      
      const payload = {
        data: {
          item: item.itemId,
          type: 'Issued',
          quantity: parseInt(item.quantity),
          employee: bulkIssuance.value.employee
        }
      }
      
      await $fetch('http://localhost:1337/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      // Update item quantity
      const currentItemRes = await $fetch(`http://localhost:1337/api/items/${item.itemId}`)
      const currentQuantity = currentItemRes.data.quantity
      const newQuantity = currentQuantity - parseInt(item.quantity)
      
      await $fetch(`http://localhost:1337/api/items/${item.itemId}`, {
        method: "PUT",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: { quantity: newQuantity } })
      })
      
      // Create ActivityLog
      const activityPayload = {
        data: {
          action: `Issued ${item.quantity} ${item.unit || 'pcs'} of ${itemObj.name} to ${employee.firstName} ${employee.lastName}`,
          quantity: parseInt(item.quantity),
          item: item.itemId,
          date: new Date().toISOString()
        }
      }
      
      await $fetch('http://localhost:1337/api/activity-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activityPayload)
      })
    }
    
    // Reset form
    bulkIssuance.value = {
      employee: null,
      items: [],
      total: 0
    }
    bulkDialog.value = false
    
    // Refresh data
    await fetchData()
    
    showSnackbar('success', `Successfully issued ${bulkIssuance.value.items.length} items!`)
    
  } catch (error) {
    console.error('Error creating bulk issuance:', error)
    showSnackbar('error', error?.data?.error?.message || error?.message || 'Failed to create bulk issuance')
  } finally {
    submittingBulk.value = false
  }
}

// DELETE Transaction
const deleteTransaction = async (item) => {
  if (!confirm('Are you sure you want to delete this transaction?')) return
  
  try {
    const transactionRes = await $fetch(`http://localhost:1337/api/transactions/${item.documentId}?populate=*`)
    const transactionData = transactionRes.data
    
    await $fetch(`http://localhost:1337/api/transactions/${item.documentId}`, { 
      method: 'DELETE' 
    })
    
    // Update item quantity back
    if (transactionData.item) {
      const currentItemRes = await $fetch(`http://localhost:1337/api/items/${transactionData.item.id}`)
      let currentQuantity = currentItemRes.data.quantity
      let newQuantity = currentQuantity
      
      if (transactionData.type === 'Issued') {
        newQuantity = currentQuantity + transactionData.quantity
      } else {
        newQuantity = currentQuantity - transactionData.quantity
      }
      
      await $fetch(`http://localhost:1337/api/items/${transactionData.item.id}`, {
        method: "PUT",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: { quantity: newQuantity } })
      })
    }
    
    await fetchData()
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
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatDateShort = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'numeric',
    day: 'numeric'
  })
}

const formatTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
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

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.text-red {
  color: #f44336;
}

.text-green {
  color: #4caf50;
}

.text-blue {
  color: #2196f3;
}

.text-medium-emphasis {
  color: rgba(0, 0, 0, 0.6);
}

.v-data-table {
  max-height: 600px;
  overflow-y: auto;
}

.v-data-table::-webkit-scrollbar {
  width: 8px;
}

.v-data-table::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.v-data-table::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}
</style>