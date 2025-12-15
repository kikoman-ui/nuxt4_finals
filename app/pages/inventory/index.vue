<template>
  <div>
    <h1>Inventory Page</h1>
    <v-card>
      <v-data-table
      :items="items"
      :headers="headers">
        
        <!-- Format Purchase Date -->
        <template v-slot:item.purchase_date="{ item }">
          {{ formatDate(item.purchase_date) }}
        </template>

        <!-- Format Quantity with Unit -->
        <template v-slot:item.quantity="{ item }">
          {{ item.quantity }} {{ item.unit }}
        </template>

        <!-- Display Category Name -->
        <template v-slot:item.category="{ item }">
          {{ item.category?.name || 'N/A' }}
        </template>

        <!-- Display Supplier Name -->
        <template v-slot:item.supplier="{ item }">
          {{ item.supplier?.name || 'N/A' }}
        </template>

      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>

const items = ref([])
const headers = [
  { title: 'Name', key: 'name' },
  { title: 'Quantity', key: 'quantity' },
  { title: 'Unit', key: 'unit' },
  { title: 'Category', key: 'category' },
  { title: 'Supplier', key: 'supplier' },
  { title: 'Purchase Date', key: 'purchase_date' }
]

const getItems = async () => {
  try {
    console.log('Fetching items...')
    // Add populate to get related category and supplier data
    const res = await $fetch('http://localhost:1337/api/items', {
      params: {
        populate: ['category', 'supplier']
      }
    })

    if (res) {
      console.log('Successful fetch:', res.data)
      items.value = res.data
    } else {
      console.log('No response data')
    }
  } catch (err) {
    console.error('Error fetching items:', err)
  }
}

// Helper function for date formatting (same as in your item page)
const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

onMounted(() => {
  getItems()
})
</script>

<style>
</style>