<template>
    <div>
        <h1>Employees</h1>

        <div class="mb-5">
            <v-btn color="blue-grey-darken-3" @click="createEmployeeDialog = true" prepend-icon="mdi-plus">
                Add Employee
            </v-btn>
        </div>

        <v-card>
            <v-data-table :items="employees" :headers="headers">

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
                        @click="deleteEmployee(item)"
                    ></v-btn>

                </template>

            </v-data-table>
        </v-card>

        <!-- CREATE EMPLOYEE DIALOG -->
        <v-dialog v-model="createEmployeeDialog" width="400">
            <v-card>
                <v-toolbar color="blue-grey-darken-3">
                    <v-toolbar-title>Create Employee</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-form v-model="createEmployeeForm">
                        <v-text-field
                            class="mb-3"
                            label="First Name"
                            v-model="newEmployee.firstName"
                            required
                        ></v-text-field>

                        <v-text-field
                            class="mb-3"
                            label="Last Name"
                            v-model="newEmployee.lastName"
                            required
                        ></v-text-field>

                        <v-text-field
                            class="mb-3"
                            label="Department"
                            v-model="newEmployee.department"
                            required
                        ></v-text-field>

                        <v-btn color="primary" @click="createEmployee" :loading="loading">
                            Create Employee
                        </v-btn>

                    </v-form>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!-- EDIT EMPLOYEE DIALOG -->
        <v-dialog v-model="editDialog" width="400">
            <v-card>
                <v-toolbar color="blue">
                    <v-toolbar-title>Edit Employee</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                    <v-text-field
                        class="mb-3"
                        label="First Name"
                        v-model="editEmployee.firstName"
                    ></v-text-field>

                    <v-text-field
                        class="mb-3"
                        label="Last Name"
                        v-model="editEmployee.lastName"
                    ></v-text-field>

                    <v-text-field
                        class="mb-3"
                        label="Department"
                        v-model="editEmployee.department"
                    ></v-text-field>

                    <v-btn color="blue" @click="updateEmployee" :loading="loading">
                        Update Employee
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
const employees = ref([])
const loading = ref(false)

const headers = [
    { title: 'First Name', key: 'firstName' },
    { title: 'Last Name', key: 'lastName' },
    { title: 'Department', key: 'department' },
    { title: 'Date Created', key: 'createdAt' },
    { title: "", key: "actions" },
]

const createEmployeeDialog = ref(false)
const createEmployeeForm = ref(null)
const editDialog = ref(false)

const newEmployee = ref({
    firstName: '',
    lastName: '',
    department: ''
})

const editEmployee = ref({
    id: null,
    firstName: '',
    lastName: '',
    department: ''
})

const snackbar = ref(false)
const snackbarColor = ref('')
const snackbarText = ref('')

// GET Employees
const getEmployees = async () => {
    try {
        const res = await $fetch('http://localhost:1337/api/employees')
        employees.value = res.data
        console.log('Employees loaded:', employees.value)
    } catch (err) {
        console.error('Error fetching employees:', err)
        showSnackbar('error', 'Failed to load employees')
    }
}

// CREATE Employee
const createEmployee = async () => {
    loading.value = true
    try {
        const payload = {
            data: {
                firstName: newEmployee.value.firstName,
                lastName: newEmployee.value.lastName,
                department: newEmployee.value.department
            }
        }

        console.log('Creating employee:', payload)

        await $fetch("http://localhost:1337/api/employees", {
            method: "POST",
            body: payload,
        });

        showSnackbar('success', 'Employee created successfully!')

        // Reset form
        newEmployee.value = {
            firstName: '',
            lastName: '',
            department: ''
        }
        
        createEmployeeDialog.value = false
        getEmployees()
        
    } catch (err) {
        console.error('Error creating employee:', err)
        showSnackbar('error', 'Failed to create employee')
    } finally {
        loading.value = false
    }
}

// DELETE Employee
const deleteEmployee = async (item) => {
    if (!confirm('Are you sure you want to delete this employee?')) return
    
    try {
        await $fetch(`http://localhost:1337/api/employees/${item.documentId}`, {
            method: "DELETE",
        });

        showSnackbar('success', 'Employee deleted successfully!')
        getEmployees()
    } catch (err) {
        console.error('Error deleting employee:', err)
        showSnackbar('error', 'Failed to delete employee')
    }
}

// OPEN Edit Dialog
const openEdit = (item) => {
    editEmployee.value = {
        id: item.documentId,
        firstName: item.firstName,
        lastName: item.lastName,
        department: item.department
    }
    editDialog.value = true
}

// UPDATE Employee
const updateEmployee = async () => {
    loading.value = true
    try {
        const payload = {
            data: {
                firstName: editEmployee.value.firstName,
                lastName: editEmployee.value.lastName,
                department: editEmployee.value.department
            }
        }

        await $fetch(`http://localhost:1337/api/employees/${editEmployee.value.id}`, {
            method: "PUT",
            body: payload,
        })

        showSnackbar('success', 'Employee updated successfully!')

        editDialog.value = false
        getEmployees()

    } catch (err) {
        console.error('Error updating employee:', err)
        showSnackbar('error', 'Failed to update employee')
    } finally {
        loading.value = false
    }
}

// Helper function for snackbar
const showSnackbar = (color, text) => {
    snackbarColor.value = color
    snackbarText.value = text
    snackbar.value = true
}

onMounted(() => {
    getEmployees()
})
</script>

<style scoped>
h1 {
    font-weight: bold;
    margin-bottom: 20px;
}
</style>