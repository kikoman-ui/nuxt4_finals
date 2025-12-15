<template>
  <v-app>
    <v-main>
      <v-container class="fill-height" fluid>
        <v-row
          align="center"
          justify="center"
          class="login-row"
        >
          <v-col cols="12" sm="6" md="4">
            <v-card class="pa-8 rounded-lg elevation-12 login-card">
              <div class="text-center mb-6">
                <v-avatar size="72">
                  <v-img src="/hospital_logo.webp"
                  ></v-img>
                </v-avatar>
                <h2 class="text-h5 mt-3 font-weight-bold">Welcome Back</h2>
                <p class="text-subtitle-1 grey--text">Sign in to your account</p>
              </div>

              <v-form>
                <v-text-field
                  v-model="identifier"
                  label="Username or Email"
                  prepend-inner-icon="mdi-account-circle-outline"
                  dense
                  outlined
                  hide-details
                  class="mb-4"
                />

                <v-text-field
                  v-model="password"
                  type="password"
                  label="Password"
                  prepend-inner-icon="mdi-lock-outline"
                  dense
                  outlined
                  hide-details
                  class="mb-6"
                />

                <v-btn
                  :loading="loading"
                  color="deep-purple accent-4"
                  block
                  large
                  class="mb-3 white--text"
                  @click="login"
                >
                  Login
                </v-btn>

                <div class="text-center">
                  <a href="#" class="grey--text text--darken-1 text-caption">Forgot password?</a>
                </div>

                <p class="text-red mt-2 text-center">{{ errorMessage }}</p>
              </v-form>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
definePageMeta({
  layout: false
})

const identifier = ref("")
const password = ref("")
const errorMessage = ref("")
const loading = ref(false)

const token = useState("token", () => null)

const login = async () => {
  loading.value = true
  errorMessage.value = ""

  try {
    const res = await $fetch("http://localhost:1337/api/auth/local", {
      method: "POST",
      body: {
        identifier: identifier.value,
        password: password.value
      }
    })
    token.value = res.jwt
    navigateTo("/")
  } catch (err) {
    errorMessage.value = "Invalid username or password"
  }

  loading.value = false
}
</script>

<style scoped>
.login-row {
  background: linear-gradient(135deg, #4a148c, #7b1fa2);
  min-height: 100vh;
  animation: fadeIn 0.7s ease;
  padding: 20px 0;
}

.login-card {
  border-radius: 16px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 40px rgba(0,0,0,0.3);
}

a {
  text-decoration: none;
}

@keyframes fadeIn {
  0% { opacity: 0; transform: translateY(-20px);}
  100% { opacity: 1; transform: translateY(0);}
}
</style>
