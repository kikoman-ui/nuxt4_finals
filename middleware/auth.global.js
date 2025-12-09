export default defineNuxtRouteMiddleware((to, from) => {
  // pages that do NOT require login
  const publicPages = ['/', '/login'];

  // allow access to login page
  if (publicPages.includes(to.path)) {
    return;
  }

  // read token
  const token = localStorage.getItem('token');

  // if NOT logged in → redirect to login
  if (!token) {
    return navigateTo('/login');
  }
});
