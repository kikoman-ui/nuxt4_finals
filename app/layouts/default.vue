<template>
  <v-app>

    <v-navigation-drawer v-model="drawer">
      <v-list>
        <v-list-item prepend-avatar="/male_user.jpg" subtitle="user@gmail.com"
          title="User">
        </v-list-item>
      </v-list>

      <v-divider></v-divider>

      <v-list density="compact" nav>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Dashboard" to="/"></v-list-item>
  <v-list-item prepend-icon="mdi-package-variant" title="Inventory" to="/inventory"></v-list-item>
  <v-list-item prepend-icon="mdi-shape" title="Categories" to="/category"></v-list-item>
  <v-list-item prepend-icon="mdi-account-group" title="Suppliers" to="/supplier"></v-list-item>
  <v-list-item prepend-icon="mdi-cube" title="Items" to="/item"></v-list-item>
  <v-list-item prepend-icon="mdi-account-tie" title="Employees" to="/employee"></v-list-item>
  <v-list-item prepend-icon="mdi-cash-register" title="Transactions" to="/transactions"></v-list-item>
  <v-list-item prepend-icon="mdi-cash-register" title="Ledger" to="/ledger"></v-list-item>
      </v-list>
    </v-navigation-drawer>


    <v-app-bar :elevation="2" color="teal-darken-4" image="https://picsum.photos/1920/1080?random">

      <template v-slot:image>
        <v-img gradient="to top right, rgba(19,84,122,.8), rgba(128,208,199,.8)"></v-img>
      </template>

      <template v-slot:prepend>
        <v-app-bar-nav-icon @click.stop="drawer = !drawer"></v-app-bar-nav-icon>
      </template>

      <v-app-bar-title>RICARDO P. RODRIGUEZ MEMORIAL HOSPITAL - INVENTORY SYSTEM</v-app-bar-title>
      
      <v-spacer></v-spacer>

      <v-btn icon="mdi-logout" @click="logout" color="white"></v-btn>


    </v-app-bar>

    <v-main>
      <v-container>
        <slot />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
  const token = useState("token");

const logout = () => {
  token.value = null;
  navigateTo("/login");
};

const drawer = ref(true)
</script>
