<template>
  <div>
    <h1 class="mb-6 text-h4 font-weight-bold">Dashboard</h1>
    
    <v-row class="mb-6">

      <!-- TOTAL INVENTORY -->
      <v-col cols="12" sm="6" md="3">
        <v-card color="teal-darken-4" class="pa-4" height="140" elevation="4">
          <v-card-title class="text-h6 text-white d-flex align-center">
            <v-icon icon="mdi-package-variant" size="large" class="mr-2"></v-icon>
            Total Inventory
          </v-card-title>
          <v-card-text class="text-h2 text-white font-weight-bold">
            {{ totalInventory }}
          </v-card-text>
          <v-card-actions>
            <v-btn to="/inventory" variant="text" color="white">
              View Details
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <!-- TOTAL CATEGORIES -->
      <v-col cols="12" sm="6" md="3">
        <v-card color="blue-darken-3" class="pa-4" height="140" elevation="4">
          <v-card-title class="text-h6 text-white d-flex align-center">
            <v-icon icon="mdi-animation-play" size="large" class="mr-2"></v-icon>
            Categories
          </v-card-title>
          <v-card-text class="text-h2 text-white font-weight-bold">
            {{ categoryCount }}
          </v-card-text>
          <v-card-actions>
            <v-btn to="/category" variant="text" color="white">
              View Details
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <!-- TOTAL ITEMS -->
      <v-col cols="12" sm="6" md="3">
        <v-card color="orange-darken-3" class="pa-4" height="140" elevation="4">
          <v-card-title class="text-h6 text-white d-flex align-center">
            <v-icon icon="mdi-tag" size="large" class="mr-2"></v-icon>
            Items
          </v-card-title>
          <v-card-text class="text-h2 text-white font-weight-bold">
            {{ itemCount }}
          </v-card-text>
          <v-card-actions>
            <v-btn to="/item" variant="text" color="white">
              View Details
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <!-- TOTAL SUPPLIERS -->
      <v-col cols="12" sm="6" md="3">
        <v-card color="purple-darken-3" class="pa-4" height="140" elevation="4">
          <v-card-title class="text-h6 text-white d-flex align-center">
            <v-icon icon="mdi-account-group" size="large" class="mr-2"></v-icon>
            Suppliers
          </v-card-title>
          <v-card-text class="text-h2 text-white font-weight-bold">
            {{ supplierCount }}
          </v-card-text>
          <v-card-actions>
            <v-btn to="/supplier" variant="text" color="white">
              View Details
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

    </v-row>

    <v-row>
      <v-col cols="12">
        <v-card elevation="2">
          <v-card-title class="text-h5">
            <v-icon icon="mdi-chart-line" class="mr-2"></v-icon>
            System Overview
          </v-card-title>
          <v-card-text>
            <p class="text-body-1 mb-2">Welcome to the Hospital Inventory Management System.</p>
            <p class="text-body-1 mb-2">This system helps you manage medical supplies, equipment, and inventory efficiently.</p>
            <p class="text-body-1">Use the navigation menu to access different modules:</p>

            <v-list class="mt-4">
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="teal-darken-4" icon="mdi-application-edit"></v-icon>
                </template>
                <v-list-item-title><strong>Inventory</strong> - Track and manage all hospital items</v-list-item-title>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="blue-darken-3" icon="mdi-animation-play"></v-icon>
                </template>
                <v-list-item-title><strong>Categories</strong> - Organize items into categories</v-list-item-title>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="orange-darken-3" icon="mdi-tag"></v-icon>
                </template>
                <v-list-item-title><strong>Items</strong> - Manage individual items</v-list-item-title>
              </v-list-item>
              <v-list-item>
                <template v-slot:prepend>
                  <v-icon color="purple-darken-3" icon="mdi-account-group"></v-icon>
                </template>
                <v-list-item-title><strong>Suppliers</strong> - Manage vendor information</v-list-item-title>
              </v-list-item>
            </v-list>

          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"

// counts
const categoryCount = ref(0)
const itemCount = ref(0)
const supplierCount = ref(0)
const totalInventory = ref(0)

// API BASE
const BASE_URL = "http://localhost:1337/api"

// LOAD COUNTS
const loadDashboard = async () => {
  try {
    // Categories
    const categories = await $fetch(`${BASE_URL}/categories`)
    categoryCount.value = categories.data.length

    // Items
    const items = await $fetch(`${BASE_URL}/items?populate=*`)
    itemCount.value = items.data.length

    // Total quantity of all items
    totalInventory.value = items.data.reduce((sum, item) => {
      return sum + (item.quantity || item.attributes?.quantity || 0)
    }, 0)

    // Suppliers
    const suppliers = await $fetch(`${BASE_URL}/suppliers`)
    supplierCount.value = suppliers.data.length

  } catch (err) {
    console.error("Dashboard Load Error:", err)
  }
}

onMounted(() => {
  loadDashboard()
})
</script>
