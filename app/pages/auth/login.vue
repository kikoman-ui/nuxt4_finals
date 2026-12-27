
<template>
  <v-app>
    <v-main>
      <v-container class="fill-height" fluid>
        <v-row align="center" justify="center" class="login-row">
          <v-col cols="12" sm="6" md="4">
            <v-card class="pa-8 rounded-lg elevation-12 login-card">
              <div class="text-center mb-6">
                <v-avatar size="72">
                  <v-img src="/rprmh_logo.png"></v-img>
                </v-avatar>

                <h2 class="text-h5 mt-3 font-weight-bold">
                  Welcome Back
                </h2>

                <p class="text-subtitle-1 grey--text">
                  Welcome to RPRMH System
                </p>
              </div>

              <v-btn
                color="deep-purple accent-4"
                block
                large
                class="mb-3 white--text"
                @click="login"
              >
                Login
              </v-btn>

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

const login = async () => {
  await navigateTo("/Dashboard")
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

@keyframes fadeIn {
  0% { opacity: 0; transform: translateY(-20px); }
  100% { opacity: 1; transform: translateY(0); }
}
</style>
