export default defineNuxtRouteMiddleware((to) => {
  const token = useState("token").value

  if (!token && to.path !== "/auth/login") {
    return navigateTo("auth/login")
  }
})
