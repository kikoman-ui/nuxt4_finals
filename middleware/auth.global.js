export default defineNuxtRouteMiddleware((to, from) => {
  const token = useState("token");

  // if no token → redirect to login
  if (!token.value && to.path !== "/login") {
    return navigateTo("/login");
  }

  // if has token AND user goes to /login → redirect to dashboard
  if (token.value && to.path === "/login") {
    return navigateTo("/");
  }
});
