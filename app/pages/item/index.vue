<template>
    <div>
        <h1>Items</h1>

        <div class="mb-5">
            <v-btn color="blue-grey-darken-3" @click="createItemDialog = true" prepend-icon="mdi-plus">
                Add Item
            </v-btn>
        </div>

        <v-card>
            <v-data-table :items="items" :headers="headers">

                <!-- Format Purchase Date -->
                <template v-slot:item.purchase_date="{ item }">
                    {{ formatDate(item.purchase_date) }}
                </template>

                <!-- Format Quantity -->
                <template v-slot:item.quantity="{ item }">
                    {{ item.quantity }} {{ item.unit }}
                </template>

                <!-- Action Buttons -->
                <template v-slot:['item.actions']="{ item }">

                    <!-- EDIT BUTTON -->
                    <v-btn
                        icon="mdi-pencil"
                        color="blue"
                        size="small"
                        class="mr-2"
                        @click="openEdit(item)"
                    ></v-btn>

                    <!-- DELETE BUTTON -->
                    <v-btn
                        icon="mdi-delete"
                        color="red"
                        size="small"
                        @click="deleteItem(item)"
                    ></v-btn>

                </template>

            </v-data-table>
        </v-card>

        <!-- CREATE ITEM DIALOG -->
        <v-dialog v-model="createItemDialog" width="500">
            <v-card>
                <v-toolbar color="blue-grey-darken-3">
                    <v-toolbar-title>Create Item</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-form v-model="createItemForm">
                        <v-text-field
                            class="mb-3"
                            label="Item Name"
                            v-model="newItem.name"
                            required
                        ></v-text-field>

                        <v-textarea
                            class="mb-3"
                            label="Description"
                            v-model="newItem.description"
                            rows="2"
                        ></v-textarea>

                        <v-text-field
                            class="mb-3"
                            label="Serial Number"
                            v-model="newItem.serial_number"
                        ></v-text-field>

                        <v-row>
                            <v-col cols="6">
                                <v-text-field
                                    label="Quantity"
                                    type="number"
                                    v-model.number="newItem.quantity"
                                ></v-text-field>
                            </v-col>
                            <v-col cols="6">
                                <v-text-field
                                    label="Unit"
                                    v-model="newItem.unit"
                                    placeholder="e.g., pcs, boxes, liters"
                                ></v-text-field>
                            </v-col>
                        </v-row>

                        <v-text-field
                            class="mb-3"
                            label="Purchase Date"
                            type="date"
                            v-model="newItem.purchase_date"
                        ></v-text-field>

                        <v-select
                            class="mb-3"
                            label="Supplier"
                            :items="suppliers"
                            item-title="name"
                            item-value="id"
                            v-model="newItem.supplier"
                        ></v-select>

                        <v-select
                            class="mb-3"
                            label="Category"
                            :items="categories"
                            item-title="name"
                            item-value="id"
                            v-model="newItem.category"
                        ></v-select>

                        <v-btn color="primary" @click="createItem" :loading="loading">
                            Create Item
                        </v-btn>

                    </v-form>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!-- EDIT ITEM DIALOG -->
        <v-dialog v-model="editDialog" width="500">
            <v-card>
                <v-toolbar color="blue">
                    <v-toolbar-title>Edit Item</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-text-field
                        class="mb-3"
                        label="Item Name"
                        v-model="editItem.name"
                    ></v-text-field>

                    <v-textarea
                        class="mb-3"
                        label="Description"
                        v-model="editItem.description"
                        rows="2"
                    ></v-textarea>

                    <v-text-field
                        class="mb-3"
                        label="Serial Number"
                        v-model="editItem.serial_number"
                    ></v-text-field>

                    <v-row>
                        <v-col cols="6">
                            <v-text-field
                                label="Quantity"
                                type="number"
                                v-model.number="editItem.quantity"
                            ></v-text-field>
                        </v-col>
                        <v-col cols="6">
                            <v-text-field
                                label="Unit"
                                v-model="editItem.unit"
                            ></v-text-field>
                        </v-col>
                    </v-row>

                    <v-text-field
                        class="mb-3"
                        label="Purchase Date"
                        type="date"
                        v-model="editItem.purchase_date"
                    ></v-text-field>

                    <v-select
                        class="mb-3"
                        label="Supplier"
                        :items="suppliers"
                        item-title="name"
                        item-value="id"
                        v-model="editItem.supplier"
                    ></v-select>

                    <v-select
                        class="mb-3"
                        label="Category"
                        :items="categories"
                        item-title="name"
                        item-value="id"
                        v-model="editItem.category"
                    ></v-select>

                    <v-btn color="blue" @click="updateItem" :loading="loading">
                        Update Item
                    </v-btn>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!-- SNACKBAR -->
        <v-snackbar v-model="snackbar" :color="snackbarColor">
            {{ snackbarText }}
        </v-snackbar>
    </div>
</template>

<script setup>
const items = ref([])
const suppliers = ref([])
const categories = ref([])
const loading = ref(false)

// Remove item_status from headers
const headers = [
    { title: 'Name', key: 'name' },
    { title: 'Description', key: 'description' },
    { title: 'Serial Number', key: 'serial_number' },
    { title: 'Quantity', key: 'quantity' },
    { title: 'Purchase Date', key: 'purchase_date' },
    { title: 'Supplier', key: 'supplier.name' },
    { title: 'Category', key: 'category.name' },
    { title: "", key: "actions" },
]

const createItemDialog = ref(false)
const createItemForm = ref(null)
const editDialog = ref(false)

// Remove item_status from newItem
const newItem = ref({
    name: '',
    description: '',
    serial_number: '',
    quantity: 0,
    unit: '',
    purchase_date: '',
    supplier: null,
    category: null
})

// Remove item_status from editItem
const editItem = ref({
    id: null,
    name: '',
    description: '',
    serial_number: '',
    quantity: 0,
    unit: '',
    purchase_date: '',
    supplier: null,
    category: null
})

const snackbar = ref(false)
const snackbarColor = ref('')
const snackbarText = ref('')

// GET Items with relations
const getItems = async () => {
    try {
        const res = await $fetch('http://localhost:1337/api/items', {
            params: {
                populate: ['supplier', 'category']
            }
        })
        items.value = res.data
    } catch (err) {
        console.error('Error fetching items:', err)
    }
}

// GET Suppliers
const getSuppliers = async () => {
    try {
        const res = await $fetch('http://localhost:1337/api/suppliers')
        suppliers.value = res.data
    } catch (err) {
        console.error('Error fetching suppliers:', err)
    }
}

// GET Categories
const getCategories = async () => {
    try {
        const res = await $fetch('http://localhost:1337/api/categories')
        categories.value = res.data
    } catch (err) {
        console.error('Error fetching categories:', err)
    }
}

// CREATE Item - without item_status
const createItem = async () => {
    loading.value = true
    try {
        // Format the data correctly for Strapi v4
        const payload = {
            data: {
                name: newItem.value.name,
                description: newItem.value.description,
                serial_number: newItem.value.serial_number,
                quantity: Number(newItem.value.quantity),
                unit: newItem.value.unit,
                purchase_date: newItem.value.purchase_date,
                // For relations, try different formats
                supplier: newItem.value.supplier,
                category: newItem.value.category
            }
        }

        console.log('Sending payload:', JSON.stringify(payload, null, 2))

        const response = await $fetch("http://localhost:1337/api/items", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: payload,
        });

        snackbarColor.value = "green"
        snackbarText.value = "Item created successfully!"
        snackbar.value = true

        // Reset form
        newItem.value = {
            name: '',
            description: '',
            serial_number: '',
            quantity: 0,
            unit: '',
            purchase_date: '',
            supplier: null,
            category: null
        }
        
        createItemDialog.value = false
        getItems()
        
    } catch (err) {
        snackbarColor.value = "error"
        snackbarText.value = "Failed to create item!"
        snackbar.value = true
        console.error('Error creating item:', err)
        
        // Log the error details
        if (err.data) {
            console.error('Error details:', err.data)
            snackbarText.value = `Failed: ${err.data?.error?.message || err.message}`
        }
    } finally {
        loading.value = false
    }
}

// DELETE Item
const deleteItem = async (item) => {
    try {
        await $fetch(`http://localhost:1337/api/items/${item.documentId}`, {
            method: "DELETE",
        });

        snackbarColor.value = "green"
        snackbarText.value = "Item deleted successfully!"
        snackbar.value = true

        getItems()
    } catch (err) {
        snackbarColor.value = "error"
        snackbarText.value = "Failed to delete item!"
        snackbar.value = true
        console.error('Error deleting item:', err)
    }
}

// OPEN Edit Dialog
const openEdit = (item) => {
    editItem.value = {
        id: item.documentId,
        name: item.name,
        description: item.description,
        serial_number: item.serial_number,
        quantity: item.quantity,
        unit: item.unit,
        purchase_date: item.purchase_date,
        supplier: item.supplier?.id,
        category: item.category?.id
    }
    editDialog.value = true
}

// UPDATE Item - without item_status
const updateItem = async () => {
    loading.value = true
    try {
        const payload = {
            data: {
                name: editItem.value.name,
                description: editItem.value.description,
                serial_number: editItem.value.serial_number,
                quantity: Number(editItem.value.quantity),
                unit: editItem.value.unit,
                purchase_date: editItem.value.purchase_date,
                // Send relation IDs directly
                supplier: editItem.value.supplier,
                category: editItem.value.category
            }
        }

        console.log('Sending update payload:', JSON.stringify(payload, null, 2))

        await $fetch(`http://localhost:1337/api/items/${editItem.value.id}`, {
            method: "PUT",
            headers: {
                'Content-Type': 'application/json',
            },
            body: payload,
        })

        snackbarColor.value = "green"
        snackbarText.value = "Item updated successfully!"
        snackbar.value = true

        editDialog.value = false
        getItems()

    } catch (err) {
        snackbarColor.value = "error"
        snackbarText.value = "Failed to update item!"
        snackbar.value = true
        console.error('Error updating item:', err)
        if (err.data) {
            console.error('Error details:', err.data)
            snackbarText.value = `Failed: ${err.data?.error?.message || err.message}`
        }
    } finally {
        loading.value = false
    }
}

// Helper function for date formatting
const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString()
}

onMounted(() => {
    getItems()
    getSuppliers()
    getCategories()
})
</script>

<style scoped>

</style>