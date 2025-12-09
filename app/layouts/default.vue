<template>
  <v-app>

    <v-navigation-drawer v-model="drawer"
    >
      <v-list>
        <v-list-item 
        prepend-avatar="/avatar_kiko.jpg" 
        subtitle="philipmalig@gmail.com"
        title="Philip Neri D. Malig Jr.">
        </v-list-item>
      </v-list>

      <v-divider></v-divider>

      <v-list density="compact" nav>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Dashboard" to="/"></v-list-item>
        <v-list-item prepend-icon="mdi-application-edit" title="Inventory" to="/inventory"></v-list-item>
        <v-list-item prepend-icon="mdi-animation-play" title="Categories" to="/category"></v-list-item>
        <v-list-item prepend-icon="mdi-car-multiple" title="Suppliers" to="/supplier"></v-list-item>
        <v-list-item prepend-icon="mdi-car-multiple" title="Item" to="/item"></v-list-item>
      </v-list>
    </v-navigation-drawer>


    <v-app-bar 
    :elevation="2" 
    color="teal-darken-4"
    image="https://picsum.photos/1920/1080?random">

      <template v-slot:image>
          <v-img
            gradient="to top right, rgba(19,84,122,.8), rgba(128,208,199,.8)"
          ></v-img>
        </template>

      <template v-slot:prepend>
        <v-app-bar-nav-icon @click.stop="drawer=!drawer"></v-app-bar-nav-icon>
      </template>

      <v-app-bar-title>HOSPITAL INVENTORY SYSTEM</v-app-bar-title>
    </v-app-bar>

    <v-main>
      <v-container>
        <slot />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
const drawer = ref(true)
</script>

