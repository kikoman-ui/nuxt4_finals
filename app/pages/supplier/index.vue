<template>
    <div>
        <h1>Supplier</h1>

        <div class="mb-5">
            <v-btn color="blue-grey-darken-3" @click="createSupplierDialog = true" prepend-icon="mdi-plus">
                Add Supplier
            </v-btn>
        </div>

        <v-card>
            <v-data-table
                :items="suppliers"
                :headers="headers"
            >
                <!-- Action Button -->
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
                        @click="deleteSupplier(item)"
                    ></v-btn>

                </template>
            </v-data-table>
        </v-card>

        <!-- CREATE SUPPLIER DIALOG -->
        <v-dialog v-model="createSupplierDialog" width="400" height="250">
            <v-card>
                <v-toolbar color="blue-grey-darken-3">
                    <v-toolbar-title>Create Supplier</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-form v-model="createSupplierForm">
                        <v-text-field
                            class="mb-8"
                            label="Supplier Name"
                            v-model="supplierName"
                        ></v-text-field>

                        <v-btn @click="createSupplier">Create</v-btn>

                    </v-form>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!--EDIT SUPPLIER DIALOG -->
        <v-dialog v-model="editDialog" width="400" height="250">
            <v-card>
                <v-toolbar color="blue">
                    <v-toolbar-title>Edit Supplier</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-text-field
                        label="Supplier Name"
                        v-model="editName"
                        class="mb-5"
                    ></v-text-field>

                    <v-btn color="blue" @click="updateSupplier">Update</v-btn>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!-- snackbar -->
        <v-snackbar v-model="snackbar" :color="snackbarColor">
            {{ snackbarText }}
        </v-snackbar>
    </div>
</template>

<script setup>

const suppliers = ref([])
const headers = [
    { title: 'Name', key: 'name' },
    { title: 'Date Created', key: 'createdAt' },
    { title: "", key: "actions" },
]

const createSupplierDialog = ref(false)
const createSupplierForm = ref(null)
const supplierName = ref('')

const snackbar = ref(false)
const snackbarColor = ref('')
const snackbarText = ref('')

// GET Supplier
const getSuppliers = async () => {
    const res = await $fetch('http://localhost:1337/api/suppliers')
    suppliers.value = res.data
}

// DELETE Supplier
const deleteSupplier = async (item) => {
    try {
        await $fetch(`http://localhost:1337/api/suppliers/${item.documentId}`, {
            method: "DELETE",
        });

        snackbarColor.value = "green"
        snackbarText.value = "Successfully Deleted!"
        snackbar.value = true

        getSuppliers()
    } catch (err) {
        console.log(err)
    }
}

// CREATE Supplier
const createSupplier = async () => {
    try {
        const payload = {
            data: { name: supplierName.value },
        }

        await $fetch("http://localhost:1337/api/suppliers", {
            method: "POST",
            body: payload,
        });

        snackbarColor.value = "green"
        snackbarText.value = "Successfully Created!"
        snackbar.value = true

        supplierName.value = ""
        createSupplierDialog.value = false
        getSuppliers()
    } catch (err) {
        snackbarColor.value = "error"
        snackbarText.value = "Supplier name already exists!"
        snackbar.value = true
    }
}

// EDIT Supplier
const editDialog = ref(false)
const editId = ref(null)
const editName = ref('')

const openEdit = (item) => {
    editId.value = item.documentId
    editName.value = item.name
    editDialog.value = true
}

// UPDATE Supplier
const updateSupplier = async () => {
    try {
        const payload = {
            data: { name: editName.value },
        }

        await $fetch(`http://localhost:1337/api/suppliers/${editId.value}`, {
            method: "PUT",
            body: payload,
        })

        snackbarColor.value = "green"
        snackbarText.value = "Updated Successfully!"
        snackbar.value = true

        editDialog.value = false
        getSuppliers()

    } catch (err) {
        snackbarColor.value = "error"
        snackbarText.value = "Update Failed!"
        snackbar.value = true
    }
}

onMounted(() => {
    getSuppliers()
})

</script>

<style></style>