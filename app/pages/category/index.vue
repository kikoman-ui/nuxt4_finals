<template>
    <div>
        <h1>Category</h1>

        <div class="mb-5">
            <v-btn color="blue-grey-darken-3" @click="createCategoryDialog = true" prepend-icon="mdi-plus">
                Add Category
            </v-btn>
        </div>

        <v-card>
            <v-data-table :items="categories" :headers="headers">

                <!-- ACTION BUTTONS -->
                <template v-slot:['item.actions']="{ item }">

                    <!-- ⭐ EDIT BUTTON -->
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
                        @click="deleteCategories(item)"
                    ></v-btn>

                </template>

            </v-data-table>
        </v-card>

        <!-- CREATE CATEGORY DIALOG -->
        <v-dialog v-model="createCategoryDialog" width="400" height="250">
            <v-card>
                <v-toolbar color="blue-grey-darken-3">
                    <v-toolbar-title>Create Category</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-form v-model="createCategoryForm">
                        <v-text-field
                            class="mb-8"
                            label="Category Name"
                            v-model="categoryName"
                        ></v-text-field>

                        <v-btn @click="createCategories">Create</v-btn>

                    </v-form>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!-- ⭐ EDIT CATEGORY DIALOG -->
        <v-dialog v-model="editDialog" width="400" height="250">
            <v-card>
                <v-toolbar color="blue">
                    <v-toolbar-title>Edit Category</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-text-field
                        label="Category Name"
                        v-model="editName"
                        class="mb-5"
                    ></v-text-field>

                    <v-btn color="blue" @click="updateCategory">Update</v-btn>
                </v-card-text>
            </v-card>
        </v-dialog>

        <v-snackbar v-model="snackbar" :color="snackbarColor">
            {{ snackbarText }}
        </v-snackbar>
    </div>
</template>

<script setup>

const categories = ref([])
const headers = [
    { title: 'Name', key: 'name' },
    { title: 'Date Created', key: 'createdAt' },
    { title: "", key: "actions" },
]

const createCategoryDialog = ref(false)
const createCategoryForm = ref(null)
const categoryName = ref('')

const snackbar = ref(false)
const snackbarColor = ref('')
const snackbarText = ref('')

/* ---------------------------------------------------
                    GET CATEGORIES
--------------------------------------------------- */
const getCategories = async () => {
    const res = await $fetch('http://localhost:1337/api/categories')
    categories.value = res.data
}

/* ---------------------------------------------------
                    DELETE CATEGORY
--------------------------------------------------- */
const deleteCategories = async (item) => {
    try {
        await $fetch(`http://localhost:1337/api/categories/${item.documentId}`, {
            method: "DELETE",
        });

        snackbarColor.value = "green"
        snackbarText.value = "Successfully Deleted!"
        snackbar.value = true

        getCategories()
    } catch (err) {
        console.log(err)
    }
}

/* ---------------------------------------------------
                    CREATE CATEGORY
--------------------------------------------------- */
const createCategories = async () => {
    try {
        const payload = {
            data: { name: categoryName.value },
        }

        await $fetch("http://localhost:1337/api/categories", {
            method: "POST",
            body: payload,
        });

        snackbarColor.value = "green"
        snackbarText.value = "Successfully Created!"
        snackbar.value = true

        categoryName.value = ""
        createCategoryDialog.value = false
        getCategories()
    } catch (err) {
        snackbarColor.value = "error"
        snackbarText.value = "Category name already exists!"
        snackbar.value = true
    }
}

/* ---------------------------------------------------
                    EDIT CATEGORY (OPEN)
--------------------------------------------------- */
const editDialog = ref(false)
const editId = ref(null)
const editName = ref('')

const openEdit = (item) => {
    editId.value = item.documentId
    editName.value = item.name
    editDialog.value = true
}

/* ---------------------------------------------------
                    UPDATE CATEGORY
--------------------------------------------------- */
const updateCategory = async () => {
    try {
        const payload = {
            data: { name: editName.value },
        }

        await $fetch(`http://localhost:1337/api/categories/${editId.value}`, {
            method: "PUT",
            body: payload,
        })

        snackbarColor.value = "green"
        snackbarText.value = "Updated Successfully!"
        snackbar.value = true

        editDialog.value = false
        getCategories()

    } catch (err) {
        snackbarColor.value = "error"
        snackbarText.value = "Update Failed!"
        snackbar.value = true
    }
}

onMounted(() => {
    getCategories()
})

</script>

<style></style>
