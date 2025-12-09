<template>
    <div>
        <h1>Supplier</h1>
        <v-card>
            <v-data-table
            :items="suppliers"
            :headers="headers"
            >
            </v-data-table>
        </v-card>
    </div>
</template>

<script setup>

const suppliers =ref([])
const headers = [
    {title: 'Name', key:'name'},
    {title: 'Date Created', key:'createdAt'}
]

const getSuppliers = async () =>{
    console.log('Succesfully Fetched')
    const res = await $fetch('http://localhost:1337/api/suppliers');

    if(res){
        console.log('succesfully fetched', res.data)
        suppliers.value = res.data
        
    }else{
        console.log('error')
    }
}

onMounted(() =>{
    getSuppliers();
}
)
</script>
<style>
</style>