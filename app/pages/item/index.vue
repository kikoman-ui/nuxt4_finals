<template>
  <div>
    <h1>Items</h1>

    <!-- ADD BUTTON -->
    <div class="mb-5">
      <v-btn
        color="blue-grey-darken-3"
        prepend-icon="mdi-plus"
        @click="addDialog = true"
      >
        Add Item
      </v-btn>
    </div>

    <!-- TABLE -->
    <v-card>
      <v-data-table :items="items" :headers="headers">
        <template v-slot:item.actions="{ item }">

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

    <!-- ADD ITEM DIALOG -->
    <v-dialog v-model="addDialog" width="600">
      <v-card>
        <v-toolbar color="blue-grey-darken-3">
          <v-toolbar-title>Add Item</v-toolbar-title>
        </v-toolbar>

        <v-card-text>
          <v-form v-model="addForm">
            <v-text-field
              class="mb-4"
              label="Name"
              v-model="newItem.name"
              required
            ></v-text-field>

            <v-text-field
              class="mb-4"
              label="Description"
              v-model="newItem.description"
            ></v-text-field>

            <v-text-field
              class="mb-4"
              label="Serial Number"
              v-model="newItem.serial_number"
            ></v-text-field>

            <v-text-field
              class="mb-4"
              label="Quantity"
              type="number"
              v-model="newItem.quantity"
            ></v-text-field>

            <v-text-field
              class="mb-4"
              label="Unit"
              v-model="newItem.unit"
            ></v-text-field>

            <v-text-field
              class="mb-4"
              label="Purchase Date"
              type="date"
              v-model="newItem.purchase_date"
            ></v-text-field>

            <v-btn color="blue-grey-darken-3" @click="createItem">
              Create
            </v-btn>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- EDIT ITEM DIALOG -->
    <v-dialog v-model="editDialog" width="600">
      <v-card>
        <v-toolbar color="blue">
          <v-toolbar-title>Edit Item</v-toolbar-title>
        </v-toolbar>

        <v-card-text>
          <v-text-field
            class="mb-4"
            label="Name"
            v-model="editItemData.name"
          ></v-text-field>

          <v-text-field
            class="mb-4"
            label="Description"
            v-model="editItemData.description"
          ></v-text-field>

          <v-text-field
            class="mb-4"
            label="Serial Number"
            v-model="editItemData.serial_number"
          ></v-text-field>

          <v-text-field
            class="mb-4"
            type="number"
            label="Quantity"
            v-model="editItemData.quantity"
          ></v-text-field>

          <v-text-field
            class="mb-4"
            label="Unit"
            v-model="editItemData.unit"
          ></v-text-field>

          <v-text-field
            class="mb-4"
            type="date"
            label="Purchase Date"
            v-model="editItemData.purchase_date"
          ></v-text-field>

          <v-btn color="blue" @click="updateItem">Update</v-btn>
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
const addDialog = ref(false)
const editDialog = ref(false)
const addForm = ref(null)

const snackbar = ref(false)
const snackbarColor = ref('')
const snackbarText = ref('')

const headers = [
  { title: 'Name', key: 'name' },
  { title: 'Description', key: 'description' },
  { title: 'Serial No', key: 'serial_number' },
  { title: 'Quantity', key: 'quantity' },
  { title: 'Unit', key: 'unit' },
  { title: 'Purchase Date', key: 'purchase_date' },
  { title: '', key: 'actions' },
]

/* NEW ITEM MODEL */
const newItem = ref({
  name: '',
  description: '',
  serial_number: '',
  quantity: 0,
  unit: '',
  purchase_date: '',
})

/* EDIT ITEM MODEL */
const editItemId = ref(null)
const editItemData = ref({
  name: '',
  description: '',
  serial_number: '',
  quantity: 0,
  unit: '',
  purchase_date: '',
})

/* ===================================
              GET ITEMS
=================================== */
const getItems = async () => {
  const res = await $fetch('http://localhost:1337/api/items')
  items.value = res.data
}

/* ===================================
              CREATE ITEM
=================================== */
const createItem = async () => {
  try {
    const payload = {
      data: {
        ...newItem.value,
        quantity: Number(newItem.value.quantity)
      }
    }

    await $fetch("http://localhost:1337/api/items", {
      method: "POST",
      body: payload,
    })

    snackbarColor.value = "green"
    snackbarText.value = "Item Created!"
    snackbar.value = true

    addDialog.value = false

    newItem.value = {
      name: '',
      description: '',
      serial_number: '',
      quantity: 0,
      unit: '',
      purchase_date: '',
    }

    getItems()

  } catch (err) {
    snackbarColor.value = "error"
    snackbarText.value = "Failed to create item!"
    snackbar.value = true
  }
}

/* ===================================
              OPEN EDIT
=================================== */
const openEdit = (item) => {
  editItemId.value = item.documentId
  editItemData.value = { ...item }
  editDialog.value = true
}

/* ===================================
              UPDATE ITEM
=================================== */
const updateItem = async () => {
  try {
    const payload = {
      data: {
        ...editItemData.value,
        quantity: Number(editItemData.value.quantity)
      }
    }

    await $fetch(`http://localhost:1337/api/items/${editItemId.value}`, {
      method: "PUT",
      body: payload,
    })

    snackbarColor.value = "green"
    snackbarText.value = "Item updated!"
    snackbar.value = true

    editDialog.value = false
    getItems()

  } catch (err) {
    snackbarColor.value = "error"
    snackbarText.value = "Update failed!"
    snackbar.value = true
  }
}

/* ===================================
              DELETE ITEM
=================================== */
const deleteItem = async (item) => {
  try {
    await $fetch(`http://localhost:1337/api/items/${item.documentId}`, {
      method: "DELETE",
    })

    snackbarColor.value = "green"
    snackbarText.value = "Item deleted!"
    snackbar.value = true

    getItems()

  } catch (err) {
    snackbarColor.value = "error"
    snackbarText.value = "Delete failed!"
    snackbar.value = true
  }
}

onMounted(() => {
  getItems()
})
</script>
