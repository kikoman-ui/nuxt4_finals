export default defineNuxtPlugin((nuxtApp) => {
  const token = useState("token");

  nuxtApp.$fetch = $fetch.create({
    onRequest({ options }) {
      if (token.value) {
        options.headers = {
          ...options.headers,
          Authorization: `Bearer ${token.value}`
        };
      }
    }
  });
});
