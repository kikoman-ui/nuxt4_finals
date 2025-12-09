<template>
  <div>
    <h1>Inventory Page</h1>
    <v-card>
      <v-data-table
      :items="items"
      :headers="headers">
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>

const items = ref([])
const headers = [
  {title: 'Name', key:'name'},
  {title: 'Description', key: 'description'},
  {title: 'Serial No', key: 'serial_number'},
  {title: 'Quantity', key: 'quantity'},
  {title: 'Unit', key: 'unit'},
  {title: 'Purchase date', key: 'purchase_date'}
]

const getItems = async () =>{
  console.log('successful')
  const res = await $fetch('http://localhost:1337/api/items')

  if(res){
    console.log('successful', res.data)
    items.value = res.data
  }else{
    console.log('error')
  }
}

onMounted(() =>{
  getItems();
})
</script>

<style>
</style>