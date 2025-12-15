export default defineNuxtRouteMiddleware(() => {
  const token = useState("token")
  token.value = null
})