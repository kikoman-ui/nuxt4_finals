<template>
  <v-app>
    <v-main>
      <v-container fluid class="fill-height">
        <v-row align="center" justify="center" class="fill-height">
          <v-col cols="12" sm="8" md="4">
            <v-card class="elevation-12">
              <v-toolbar color="teal-darken-4" dark flat>
                <v-toolbar-title>Login to Hospital Inventory System</v-toolbar-title>
              </v-toolbar>
              
              <v-card-text>
                <v-form @submit.prevent="login" ref="loginForm">
                  <v-text-field
                    v-model="email"
                    label="Email"
                    name="email"
                    prepend-icon="mdi-email"
                    type="email"
                    :rules="emailRules"
                    required
                    class="mb-4"
                  ></v-text-field>
                  
                  <v-text-field
                    v-model="password"
                    label="Password"
                    name="password"
                    prepend-icon="mdi-lock"
                    type="password"
                    :rules="passwordRules"
                    required
                    class="mb-6"
                  ></v-text-field>
                  
                  <v-btn 
                    type="submit" 
                    color="teal-darken-4" 
                    block 
                    :loading="loading"
                  >
                    Login
                  </v-btn>
                </v-form>
                
                <v-alert
                  v-if="error"
                  type="error"
                  class="mt-4"
                  dense
                >
                  {{ error }}
                </v-alert>
              </v-card-text>
              
              <v-card-actions class="justify-center">
                <v-card-text class="text-center text-caption">
                  For demo: admin@hospital.com / password123
                </v-card-text>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from '#app'

const router = useRouter()
const loginForm = ref(null)

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const emailRules = [
  v => !!v || 'Email is required',
  v => /.+@.+\..+/.test(v) || 'Email must be valid'
]

const passwordRules = [
  v => !!v || 'Password is required'
]

const login = async () => {
  if (!loginForm.value) return
  
  const { valid } = await loginForm.value.validate()
  
  if (!valid) return
  
  loading.value = true
  error.value = ''
  
  try {
    // For demo purposes - hardcoded login
    // In production, replace with API call to Strapi
    if (email.value === 'admin@hospital.com' && password.value === 'password123') {
      // Store auth state
      localStorage.setItem('isAuthenticated', 'true')
      localStorage.setItem('userEmail', email.value)
      localStorage.setItem('userName', 'Philip Neri D. Malig Jr.')
      
      // Redirect to dashboard
      router.push('/')
    } else {
      error.value = 'Invalid email or password'
    }
  } catch (err) {
    error.value = 'Login failed. Please try again.'
    console.error(err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.fill-height {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>